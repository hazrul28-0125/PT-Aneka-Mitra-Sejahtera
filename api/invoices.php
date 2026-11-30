<?php
/**
 * Invoices API (Faktur Penjualan - Header + Items + Payment Management)
 * GET, POST, PUT, DELETE /api/invoices.php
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
    if (isset($_GET['id'])) {
        $stmt = $db->prepare("SELECT * FROM invoices WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
        $row = $stmt->fetch();
        if ($row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga_satuan as hargaSatuan, diskon_persen as diskonPersen, jumlah, keterangan FROM invoice_items WHERE invoice_id = :invid");
            $itemStmt->execute([':invid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qty'] = (int)$it['qty'];
                $it['hargaSatuan'] = (float)$it['hargaSatuan'];
                $it['diskonPersen'] = (float)$it['diskonPersen'];
                $it['jumlah'] = (float)$it['jumlah'];
            }

            $doc = [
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
            sendResponse(200, $doc, 'Invoice found');
        } else {
            sendResponse(404, null, 'Invoice not found');
        }
    } else {
        $stmt = $db->query("SELECT * FROM invoices ORDER BY tanggal_invoice DESC, created_at DESC");
        $rows = $stmt->fetchAll();
        $list = [];

        foreach ($rows as $row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga_satuan as hargaSatuan, diskon_persen as diskonPersen, jumlah, keterangan FROM invoice_items WHERE invoice_id = :invid");
            $itemStmt->execute([':invid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qty'] = (int)$it['qty'];
                $it['hargaSatuan'] = (float)$it['hargaSatuan'];
                $it['diskonPersen'] = (float)$it['diskonPersen'];
                $it['jumlah'] = (float)$it['jumlah'];
            }

            $list[] = [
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
        sendResponse(200, $list, 'Invoices list retrieved');
    }
} elseif ($method === 'POST') {
    $data = getJsonInput();
    if (empty($data['nomorInvoice']) || empty($data['deliveryNoteId'])) {
        sendResponse(400, null, 'Nomor Invoice dan Surat Jalan harus diisi');
    }

    $id = $data['id'] ?? ('inv-' . time() . '-' . rand(100, 999));
    $createdAt = $data['createdAt'] ?? date('Y-m-d H:i:s');

    $db->beginTransaction();
    try {
        $stmt = $db->prepare("INSERT INTO invoices (id, nomor_invoice, po_customer_id, po_customer_nomor_ref, delivery_note_id, nomor_surat_jalan, customer_id, customer_name, customer_address, tanggal_invoice, tanggal_jatuh_tempo, salesman, top_days, termin, subtotal, diskon_total, ppn_persen, ppn_nominal, ongkos_kirim, grand_total, sisa_tagihan, status, status_pembayaran, tanggal_bayar, metode_pembayaran, rekening_tujuan, bank_info, catatan, created_at)
                              VALUES (:id, :noinv, :poc_id, :poc_ref, :sjid, :nosj, :cid, :cname, :caddr, :tgl_inv, :tgl_jt, :sales, :top, :termin, :subtotal, :diskon, :ppnpct, :ppnnom, :ongkir, :grand, :sisa, :status, :status_bayar, :tgl_bayar, :metode, :rek, :bank, :catatan, :created)");

        $grandTotal = (float)($data['grandTotal'] ?? 0);
        $sisaTagihan = isset($data['sisaTagihan']) ? (float)$data['sisaTagihan'] : $grandTotal;

        $stmt->execute([
            ':id' => $id,
            ':noinv' => $data['nomorInvoice'],
            ':poc_id' => $data['poCustomerId'] ?? '',
            ':poc_ref' => $data['poCustomerNomorRef'] ?? '',
            ':sjid' => $data['deliveryNoteId'],
            ':nosj' => $data['nomorSuratJalan'] ?? '',
            ':cid' => $data['customerId'] ?? '',
            ':cname' => $data['customerName'] ?? '',
            ':caddr' => $data['customerAddress'] ?? '',
            ':tgl_inv' => $data['tanggalInvoice'] ?? date('Y-m-d'),
            ':tgl_jt' => $data['tanggalJatuhTempo'] ?? date('Y-m-d', strtotime('+30 days')),
            ':sales' => $data['salesman'] ?? 'Antonius Suparno',
            ':top' => (string)($data['topDays'] ?? '30'),
            ':termin' => $data['termin'] ?? ($data['terminPembayaran'] ?? 'tempo_30_hari'),
            ':subtotal' => (float)($data['subtotal'] ?? 0),
            ':diskon' => (float)($data['diskonTotal'] ?? 0),
            ':ppnpct' => (float)($data['ppnPersen'] ?? 11),
            ':ppnnom' => (float)($data['ppnNominal'] ?? 0),
            ':ongkir' => (float)($data['ongkosKirim'] ?? 0),
            ':grand' => $grandTotal,
            ':sisa' => $sisaTagihan,
            ':status' => $data['status'] ?? 'Belum Bayar',
            ':status_bayar' => $data['statusPembayaran'] ?? ($data['status'] ?? 'Belum Bayar'),
            ':tgl_bayar' => $data['tanggalBayar'] ?? null,
            ':metode' => $data['metodePembayaran'] ?? null,
            ':rek' => $data['rekeningTujuan'] ?? null,
            ':bank' => $data['bankInfo'] ?? null,
            ':catatan' => $data['catatan'] ?? '',
            ':created' => $createdAt
        ]);

        if (!empty($data['items']) && is_array($data['items'])) {
            $itemStmt = $db->prepare("INSERT INTO invoice_items (id, invoice_id, product_id, kode_barang, nama_barang, spesifikasi, satuan, qty, harga_satuan, diskon_persen, jumlah, keterangan)
                                      VALUES (:id, :invid, :prodid, :kode, :nama, :spek, :satuan, :qty, :harga, :diskon, :jumlah, :ket)");
            
            foreach ($data['items'] as $it) {
                $itemId = $it['id'] ?? ('invi-' . time() . '-' . rand(100, 999));
                $itemStmt->execute([
                    ':id' => $itemId,
                    ':invid' => $id,
                    ':prodid' => $it['productId'],
                    ':kode' => $it['kodeBarang'] ?? '',
                    ':nama' => $it['namaBarang'] ?? '',
                    ':spek' => $it['spesifikasi'] ?? '',
                    ':satuan' => $it['satuan'] ?? 'PCS',
                    ':qty' => (int)($it['qty'] ?? 0),
                    ':harga' => (float)($it['hargaSatuan'] ?? ($it['harga'] ?? 0)),
                    ':diskon' => (float)($it['diskonPersen'] ?? 0),
                    ':jumlah' => (float)($it['jumlah'] ?? 0),
                    ':ket' => $it['keterangan'] ?? ''
                ]);
            }
        }

        // Link delivery note to invoice
        if (!empty($data['deliveryNoteId'])) {
            $linkSJ = $db->prepare("UPDATE delivery_notes SET invoice_id = :invid WHERE id = :sjid");
            $linkSJ->execute([':invid' => $id, ':sjid' => $data['deliveryNoteId']]);
        }

        // Activity log
        $actStmt = $db->prepare("INSERT INTO activity_logs (id, timestamp, type, title, doc_number, doc_id, partner_name, details)
                                VALUES (:id, :ts, 'INVOICE', 'Invoice Diterbitkan', :docno, :docid, :partner, :details)");
        $actStmt->execute([
            ':id' => 'act-' . time() . '-' . rand(100, 999),
            ':ts' => date('Y-m-d H:i:s'),
            ':docno' => $data['nomorInvoice'],
            ':docid' => $id,
            ':partner' => $data['customerName'] ?? 'Customer',
            ':details' => 'Tagihan Faktur ' . $data['nomorInvoice'] . ' total Rp ' . number_format($grandTotal, 0, ',', '.')
        ]);

        $db->commit();
        $data['id'] = $id;
        $data['createdAt'] = $createdAt;
        sendResponse(201, $data, 'Invoice berhasil disimpan ke database');
    } catch (Exception $e) {
        $db->rollBack();
        sendResponse(500, null, 'Gagal menyimpan Invoice: ' . $e->getMessage());
    }
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    if (empty($data['id'])) {
        sendResponse(400, null, 'ID Invoice harus disertakan');
    }

    $statusBayar = $data['statusPembayaran'] ?? ($data['status'] ?? 'Belum Bayar');
    $stmt = $db->prepare("UPDATE invoices SET 
                          status = :status,
                          status_pembayaran = :status_bayar,
                          tanggal_bayar = :tgl_bayar,
                          metode_pembayaran = :metode,
                          sisa_tagihan = :sisa,
                          catatan = :catatan
                          WHERE id = :id");

    $sisa = ($statusBayar === 'Lunas' || $statusBayar === 'LUNAS') ? 0 : (float)($data['sisaTagihan'] ?? 0);

    $stmt->execute([
        ':id' => $data['id'],
        ':status' => $statusBayar,
        ':status_bayar' => $statusBayar,
        ':tgl_bayar' => $data['tanggalBayar'] ?? ($statusBayar === 'Lunas' ? date('Y-m-d') : null),
        ':metode' => $data['metodePembayaran'] ?? null,
        ':sisa' => $sisa,
        ':catatan' => $data['catatan'] ?? ''
    ]);

    sendResponse(200, $data, 'Status pembayaran Invoice berhasil diperbarui');
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    $stmt = $db->prepare("DELETE FROM invoices WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'Invoice berhasil dihapus');
}
