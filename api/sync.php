<?php
/**
 * Full Database Sync API
 * GET /api/sync.php (Export all database data in a single payload)
 * POST /api/sync.php (Import / populate all tables in 1 transaction)
 */

require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    sendResponse(500, null, 'Database connection failed');
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // 1. Company Settings
    $settingsStmt = $db->query("SELECT * FROM company_settings LIMIT 1");
    $sRow = $settingsStmt->fetch();
    $companySettings = $sRow ? [
        'namaPerusahaan' => $sRow['nama_perusahaan'],
        'namaSingkat' => $sRow['nama_singkat'],
        'tagline' => $sRow['tagline'],
        'alamat' => $sRow['alamat'],
        'kota' => $sRow['kota'],
        'kodePos' => $sRow['kode_pos'],
        'telepon' => $sRow['telepon'],
        'email' => $sRow['email'],
        'website' => $sRow['website'],
        'npwp' => $sRow['npwp'],
        'salesman' => $sRow['salesman'],
        'penandatanganInvoice' => $sRow['penandatangan_invoice'],
        'direktur' => $sRow['direktur'],
        'manajerOperasional' => $sRow['manajer_operasional'],
        'bagianGudang' => $sRow['bagian_gudang'],
        'ppnPersenDefault' => (float)$sRow['ppn_persen_default'],
        'logoUrl' => $sRow['logo_url'],
        'logoScale' => (int)$sRow['logo_scale'],
        'rekeningBank' => json_decode($sRow['rekening_bank_json'] ?: '[]', true)
    ] : null;

    // 2. Customers
    $custStmt = $db->query("SELECT id, kode_customer as kodeCustomer, nama_customer as namaCustomer, alamat, kota, telepon, email, kontak_person as kontakPerson, npwp, termin_default as terminDefault FROM customers");
    $customers = $custStmt->fetchAll();

    // 3. Vendors
    $vendStmt = $db->query("SELECT id, kode_vendor as kodeVendor, nama_vendor as namaVendor, alamat, kota, telepon, email, kontak_person as kontakPerson, rekening_bank as rekeningBank FROM vendors");
    $vendors = $vendStmt->fetchAll();

    // 4. Products
    $prodStmt = $db->query("SELECT id, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, stok_awal as stokAwal, stok_saat_ini as stokSaatIni, stok_minimum as stokMinimum, harga_beli_default as hargaBeliDefault, harga_jual_default as hargaJualDefault, kategori FROM products");
    $products = $prodStmt->fetchAll();
    foreach ($products as &$p) {
        $p['stokAwal'] = (int)$p['stokAwal'];
        $p['stokSaatIni'] = (int)$p['stokSaatIni'];
        $p['stokMinimum'] = (int)$p['stokMinimum'];
        $p['hargaBeliDefault'] = (float)$p['hargaBeliDefault'];
        $p['hargaJualDefault'] = (float)$p['hargaJualDefault'];
    }

    // 5. Units
    $unitStmt = $db->query("SELECT id, kode_satuan as kodeSatuan, nama_satuan as namaSatuan FROM units");
    $units = $unitStmt->fetchAll();

    // 6. Drivers
    $drvStmt = $db->query("SELECT id, nama_driver as namaDriver, telepon, no_sim as noSIM, status FROM drivers");
    $drivers = $drvStmt->fetchAll();

    // 7. Vehicles
    $vehStmt = $db->query("SELECT id, tipe_kendaraan as tipeKendaraan, no_polisi as noPolisi, kapasitas_kg as kapasitasKg, status FROM vehicles");
    $vehicles = $vehStmt->fetchAll();
    foreach ($vehicles as &$v) {
        $v['kapasitasKg'] = (int)$v['kapasitasKg'];
    }

    // 8. Users
    $userStmt = $db->query("SELECT id, username, nama, email, role, role_label as roleLabel, jabatan, departemen, initials FROM users");
    $users = $userStmt->fetchAll();

    // 9. PO Customers + Items
    $pocStmt = $db->query("SELECT * FROM po_customers ORDER BY tanggal_po DESC, created_at DESC");
    $poCustomers = [];
    foreach ($pocStmt->fetchAll() as $row) {
        $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga, diskon_persen as diskonPersen, jumlah, keterangan FROM po_customer_items WHERE po_customer_id = :poid");
        $itemStmt->execute([':poid' => $row['id']]);
        $items = $itemStmt->fetchAll();
        foreach ($items as &$it) {
            $it['qty'] = (int)$it['qty'];
            $it['harga'] = (float)$it['harga'];
            $it['diskonPersen'] = (float)$it['diskonPersen'];
            $it['jumlah'] = (float)$it['jumlah'];
        }

        $poCustomers[] = [
            'id' => $row['id'],
            'nomorPO' => $row['nomor_po'],
            'nomorReferensi' => $row['nomor_referensi'],
            'customerId' => $row['customer_id'],
            'customerName' => $row['customer_name'],
            'customerAddress' => $row['customer_address'],
            'tanggalPO' => $row['tanggal_po'],
            'terminPembayaran' => $row['termin_pembayaran'],
            'rencanaPengiriman' => $row['rencana_pengiriman'],
            'items' => $items,
            'subtotal' => (float)$row['subtotal'],
            'diskonTotal' => (float)$row['diskon_total'],
            'ppnPersen' => (float)$row['ppn_persen'],
            'ppnNominal' => (float)$row['ppn_nominal'],
            'ongkosKirim' => (float)$row['ongkos_kirim'],
            'grandTotal' => (float)$row['grand_total'],
            'catatan' => $row['catatan'],
            'status' => $row['status'],
            'createdAt' => $row['created_at']
        ];
    }

    // 10. PO Vendors + Items
    $povStmt = $db->query("SELECT * FROM po_vendors ORDER BY tanggal_po DESC, created_at DESC");
    $poVendors = [];
    foreach ($povStmt->fetchAll() as $row) {
        $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga_beli as hargaBeli, jumlah, keterangan FROM po_vendor_items WHERE po_vendor_id = :poid");
        $itemStmt->execute([':poid' => $row['id']]);
        $items = $itemStmt->fetchAll();
        foreach ($items as &$it) {
            $it['qty'] = (int)$it['qty'];
            $it['hargaBeli'] = (float)$it['hargaBeli'];
            $it['jumlah'] = (float)$it['jumlah'];
        }

        $poVendors[] = [
            'id' => $row['id'],
            'nomorPOVendor' => $row['nomor_po_vendor'],
            'poCustomerId' => $row['po_customer_id'],
            'poCustomerNomorRef' => $row['po_customer_nomor_ref'],
            'customerId' => $row['customer_id'],
            'customerName' => $row['customer_name'],
            'vendorId' => $row['vendor_id'],
            'vendorName' => $row['vendor_name'],
            'vendorAddress' => $row['vendor_address'],
            'tanggalPO' => $row['tanggal_po'],
            'rdd' => $row['rdd'],
            'items' => $items,
            'subtotal' => (float)$row['subtotal'],
            'ppnNominal' => (float)$row['ppn_nominal'],
            'grandTotal' => (float)$row['grand_total'],
            'termin' => $row['termin'],
            'catatan' => $row['catatan'],
            'status' => $row['status'],
            'createdAt' => $row['created_at']
        ];
    }

    // 11. Goods Receipts (TTB) + Items
    $ttbStmt = $db->query("SELECT * FROM goods_receipts ORDER BY tanggal_penerimaan DESC, created_at DESC");
    $goodsReceipts = [];
    foreach ($ttbStmt->fetchAll() as $row) {
        $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, satuan, qty_po as qtyPO, qty_diterima as qtyDiterima, kondisi, keterangan_packaging as keteranganPackaging FROM goods_receipt_items WHERE goods_receipt_id = :ttbid");
        $itemStmt->execute([':ttbid' => $row['id']]);
        $items = $itemStmt->fetchAll();
        foreach ($items as &$it) {
            $it['qtyPO'] = (int)$it['qtyPO'];
            $it['qtyDiterima'] = (int)$it['qtyDiterima'];
        }

        $goodsReceipts[] = [
            'id' => $row['id'],
            'nomorTTB' => $row['nomor_ttb'],
            'poVendorId' => $row['po_vendor_id'],
            'nomorPOVendor' => $row['nomor_po_vendor'],
            'poCustomerId' => $row['po_customer_id'],
            'poCustomerNomorRef' => $row['po_customer_nomor_ref'],
            'vendorId' => $row['vendor_id'],
            'vendorName' => $row['vendor_name'],
            'tanggalPenerimaan' => $row['tanggal_penerimaan'],
            'penerima' => $row['penerima'],
            'gudangTujuan' => $row['gudang_tujuan'],
            'status' => $row['status'],
            'nomorSuratJalanVendor' => $row['nomor_surat_jalan_vendor'],
            'driver' => $row['driver'],
            'ekspedisi' => $row['ekspedisi'],
            'nopol' => $row['nopol'],
            'pengirimNama' => $row['pengirim_nama'],
            'catatan' => $row['catatan'],
            'createdAt' => $row['created_at'],
            'items' => $items
        ];
    }

    // 12. Delivery Notes (SJ) + Items
    $sjStmt = $db->query("SELECT * FROM delivery_notes ORDER BY tanggal_kirim DESC, created_at DESC");
    $deliveryNotes = [];
    foreach ($sjStmt->fetchAll() as $row) {
        $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, satuan, qty_po as qtyPO, qty_kirim as qtyKirim, keterangan FROM delivery_note_items WHERE delivery_note_id = :sjid");
        $itemStmt->execute([':sjid' => $row['id']]);
        $items = $itemStmt->fetchAll();
        foreach ($items as &$it) {
            $it['qtyPO'] = (int)$it['qtyPO'];
            $it['qtyKirim'] = (int)$it['qtyKirim'];
        }

        $deliveryNotes[] = [
            'id' => $row['id'],
            'nomorSuratJalan' => $row['nomor_surat_jalan'],
            'poCustomerId' => $row['po_customer_id'],
            'poCustomerNomorRef' => $row['po_customer_nomor_ref'],
            'customerId' => $row['customer_id'],
            'customerName' => $row['customer_name'],
            'alamatTujuan' => $row['alamat_tujuan'],
            'tanggalKirim' => $row['tanggal_kirim'],
            'terminPembayaran' => $row['termin_pembayaran'],
            'driverId' => $row['driver_id'],
            'namaDriver' => $row['nama_driver'],
            'teleponDriver' => $row['telepon_driver'],
            'kendaraanId' => $row['kendaraan_id'],
            'tipeKendaraan' => $row['tipe_kendaraan'],
            'noPolisi' => $row['no_polisi'],
            'status' => $row['status'],
            'penerimaCustomer' => $row['penerima_customer'],
            'tanggalDiterimaCustomer' => $row['tanggal_diterima_customer'],
            'catatan' => $row['catatan'],
            'invoiceId' => $row['invoice_id'],
            'createdAt' => $row['created_at'],
            'items' => $items
        ];
    }

    // 13. Invoices + Items
    $invStmt = $db->query("SELECT * FROM invoices ORDER BY tanggal_invoice DESC, created_at DESC");
    $invoices = [];
    foreach ($invStmt->fetchAll() as $row) {
        $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga_satuan as hargaSatuan, diskon_persen as diskonPersen, jumlah, keterangan FROM invoice_items WHERE invoice_id = :invid");
        $itemStmt->execute([':invid' => $row['id']]);
        $items = $itemStmt->fetchAll();
        foreach ($items as &$it) {
            $it['qty'] = (int)$it['qty'];
            $it['hargaSatuan'] = (float)$it['hargaSatuan'];
            $it['diskonPersen'] = (float)$it['diskonPersen'];
            $it['jumlah'] = (float)$it['jumlah'];
        }

        $invoices[] = [
            'id' => $row['id'],
            'nomorInvoice' => $row['nomor_invoice'],
            'poCustomerId' => $row['po_customer_id'],
            'poCustomerNomorRef' => $row['po_customer_nomor_ref'],
            'deliveryNoteId' => $row['delivery_note_id'],
            'nomorSuratJalan' => $row['nomor_surat_jalan'],
            'customerId' => $row['customer_id'],
            'customerName' => $row['customer_name'],
            'customerAddress' => $row['customer_address'],
            'tanggalInvoice' => $row['tanggal_invoice'],
            'tanggalJatuhTempo' => $row['tanggal_jatuh_tempo'],
            'salesman' => $row['salesman'],
            'topDays' => $row['top_days'],
            'termin' => $row['termin'],
            'terminPembayaran' => $row['termin'],
            'subtotal' => (float)$row['subtotal'],
            'diskonTotal' => (float)$row['diskon_total'],
            'ppnPersen' => (float)$row['ppn_persen'],
            'ppnNominal' => (float)$row['ppn_nominal'],
            'ongkosKirim' => (float)$row['ongkos_kirim'],
            'grandTotal' => (float)$row['grand_total'],
            'sisaTagihan' => (float)$row['sisa_tagihan'],
            'status' => $row['status'],
            'statusPembayaran' => $row['status_pembayaran'],
            'tanggalBayar' => $row['tanggal_bayar'],
            'metodePembayaran' => $row['metode_pembayaran'],
            'rekeningTujuan' => $row['rekening_tujuan'],
            'bankInfo' => $row['bank_info'],
            'catatan' => $row['catatan'],
            'createdAt' => $row['created_at'],
            'items' => $items
        ];
    }

    // 14. Stock Movements
    $smStmt = $db->query("SELECT id, product_id as productId, product_name as productName, tanggal, reference_type as referenceType, reference_id as referenceId, reference_doc_number as referenceDocNumber, keterangan, tipe, qty_masuk as qtyMasuk, qty_keluar as qtyKeluar, saldo_akhir as saldoAkhir, created_at as createdAt FROM stock_movements ORDER BY tanggal ASC, created_at ASC");
    $stockMovements = $smStmt->fetchAll();
    foreach ($stockMovements as &$sm) {
        $sm['qtyMasuk'] = (int)$sm['qtyMasuk'];
        $sm['qtyKeluar'] = (int)$sm['qtyKeluar'];
        $sm['saldoAkhir'] = (int)$sm['saldoAkhir'];
    }

    // 15. Activity Logs
    $actStmt = $db->query("SELECT id, timestamp, type, title, doc_number as docNumber, doc_id as docId, partner_name as partnerName, details FROM activity_logs ORDER BY timestamp DESC LIMIT 100");
    $activities = $actStmt->fetchAll();

    $payload = [
        'companySettings' => $companySettings,
        'customers' => $customers,
        'vendors' => $vendors,
        'products' => $products,
        'units' => $units,
        'drivers' => $drivers,
        'vehicles' => $vehicles,
        'users' => $users,
        'poCustomers' => $poCustomers,
        'poVendors' => $poVendors,
        'goodsReceipts' => $goodsReceipts,
        'deliveryNotes' => $deliveryNotes,
        'invoices' => $invoices,
        'stockMovements' => $stockMovements,
        'activities' => $activities
    ];

    sendResponse(200, $payload, 'Database sync payload retrieved');
}
