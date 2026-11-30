<?php
/**
 * Delivery Notes API (Surat Jalan - Header + Items + Auto Stock Deduction)
 * GET, POST, PUT, DELETE /api/delivery_notes.php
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
        $stmt = $db->prepare("SELECT * FROM delivery_notes WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
        $row = $stmt->fetch();
        if ($row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, satuan, qty_po as qtyPO, qty_kirim as qtyKirim, keterangan FROM delivery_note_items WHERE delivery_note_id = :sjid");
            $itemStmt->execute([':sjid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qtyPO'] = (int)$it['qtyPO'];
                $it['qtyKirim'] = (int)$it['qtyKirim'];
            }

            $doc = [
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
            sendResponse(200, $doc, 'Surat Jalan found');
        } else {
            sendResponse(404, null, 'Surat Jalan not found');
        }
    } else {
        $stmt = $db->query("SELECT * FROM delivery_notes ORDER BY tanggal_kirim DESC, created_at DESC");
        $rows = $stmt->fetchAll();
        $list = [];

        foreach ($rows as $row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, satuan, qty_po as qtyPO, qty_kirim as qtyKirim, keterangan FROM delivery_note_items WHERE delivery_note_id = :sjid");
            $itemStmt->execute([':sjid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qtyPO'] = (int)$it['qtyPO'];
                $it['qtyKirim'] = (int)$it['qtyKirim'];
            }

            $list[] = [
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
        sendResponse(200, $list, 'Surat Jalan list retrieved');
    }
} elseif ($method === 'POST') {
    $data = getJsonInput();
    if (empty($data['nomorSuratJalan']) || empty($data['poCustomerId'])) {
        sendResponse(400, null, 'Nomor Surat Jalan dan PO Customer harus diisi');
    }

    $id = $data['id'] ?? ('sj-' . time() . '-' . rand(100, 999));
    $createdAt = $data['createdAt'] ?? date('Y-m-d H:i:s');

    $db->beginTransaction();
    try {
        $stmt = $db->prepare("INSERT INTO delivery_notes (id, nomor_surat_jalan, po_customer_id, po_customer_nomor_ref, customer_id, customer_name, alamat_tujuan, tanggal_kirim, termin_pembayaran, driver_id, nama_driver, telepon_driver, kendaraan_id, tipe_kendaraan, no_polisi, status, penerima_customer, tanggal_diterima_customer, catatan, invoice_id, created_at)
                              VALUES (:id, :nosj, :poc_id, :poc_ref, :cid, :cname, :alamat, :tgl, :termin, :d_id, :d_name, :d_telp, :v_id, :v_tipe, :v_nopol, :status, :penerima, :tgl_terima, :catatan, :invid, :created)");
        
        $stmt->execute([
            ':id' => $id,
            ':nosj' => $data['nomorSuratJalan'],
            ':poc_id' => $data['poCustomerId'],
            ':poc_ref' => $data['poCustomerNomorRef'] ?? '',
            ':cid' => $data['customerId'] ?? '',
            ':cname' => $data['customerName'] ?? '',
            ':alamat' => $data['alamatTujuan'] ?? '',
            ':tgl' => $data['tanggalKirim'] ?? date('Y-m-d'),
            ':termin' => $data['terminPembayaran'] ?? 'tempo_30_hari',
            ':d_id' => $data['driverId'] ?? null,
            ':d_name' => $data['namaDriver'] ?? null,
            ':d_telp' => $data['teleponDriver'] ?? null,
            ':v_id' => $data['kendaraanId'] ?? null,
            ':v_tipe' => $data['tipeKendaraan'] ?? null,
            ':v_nopol' => $data['noPolisi'] ?? null,
            ':status' => $data['status'] ?? 'Diproses',
            ':penerima' => $data['penerimaCustomer'] ?? null,
            ':tgl_terima' => $data['tanggalDiterimaCustomer'] ?? null,
            ':catatan' => $data['catatan'] ?? '',
            ':invid' => $data['invoiceId'] ?? null,
            ':created' => $createdAt
        ]);

        if (!empty($data['items']) && is_array($data['items'])) {
            $itemStmt = $db->prepare("INSERT INTO delivery_note_items (id, delivery_note_id, product_id, kode_barang, nama_barang, satuan, qty_po, qty_kirim, keterangan)
                                      VALUES (:id, :sjid, :prodid, :kode, :nama, :satuan, :qtypo, :qtyout, :ket)");
            
            $stockDeduct = $db->prepare("UPDATE products SET stok_saat_ini = GREATEST(0, stok_saat_ini - :qtyout) WHERE id = :prodid");
            $stockMoveStmt = $db->prepare("INSERT INTO stock_movements (id, product_id, product_name, tanggal, reference_type, reference_id, reference_doc_number, keterangan, tipe, qty_masuk, qty_keluar, saldo_akhir, created_at)
                                          VALUES (:smid, :prodid, :pname, :tgl, 'SURAT_JALAN', :refid, :refno, :ket, 'KELUAR', 0, :qtyout, :saldo, :created)");

            foreach ($data['items'] as $it) {
                $qtyKirim = (int)($it['qtyKirim'] ?? 0);
                if ($qtyKirim <= 0) continue;

                $itemId = $it['id'] ?? ('sji-' . time() . '-' . rand(100, 999));
                $itemStmt->execute([
                    ':id' => $itemId,
                    ':sjid' => $id,
                    ':prodid' => $it['productId'],
                    ':kode' => $it['kodeBarang'] ?? '',
                    ':nama' => $it['namaBarang'] ?? '',
                    ':satuan' => $it['satuan'] ?? 'PCS',
                    ':qtypo' => (int)($it['qtyPO'] ?? 0),
                    ':qtyout' => $qtyKirim,
                    ':ket' => $it['keterangan'] ?? ''
                ]);

                // Deduct product stock
                $stockDeduct->execute([':qtyout' => $qtyKirim, ':prodid' => $it['productId']]);

                // Get new balance
                $pStmt = $db->prepare("SELECT stok_saat_ini FROM products WHERE id = :id");
                $pStmt->execute([':id' => $it['productId']]);
                $curStock = (int)$pStmt->fetchColumn();

                // Log stock movement
                $stockMoveStmt->execute([
                    ':smid' => 'sm-' . time() . '-' . rand(100, 999),
                    ':prodid' => $it['productId'],
                    ':pname' => $it['namaBarang'] ?? 'Barang',
                    ':tgl' => $data['tanggalKirim'] ?? date('Y-m-d'),
                    ':refid' => $id,
                    ':refno' => $data['nomorSuratJalan'],
                    ':ket' => 'Pengiriman Surat Jalan ke ' . ($data['customerName'] ?? 'Customer') . ' (Driver: ' . ($data['namaDriver'] ?? '-') . ')',
                    ':qtyout' => $qtyKirim,
                    ':saldo' => $curStock,
                    ':created' => $createdAt
                ]);
            }
        }

        // Activity log
        $actStmt = $db->prepare("INSERT INTO activity_logs (id, timestamp, type, title, doc_number, doc_id, partner_name, details)
                                VALUES (:id, :ts, 'SURAT_JALAN', 'Surat Jalan Dikirim', :docno, :docid, :partner, :details)");
        $actStmt->execute([
            ':id' => 'act-' . time() . '-' . rand(100, 999),
            ':ts' => date('Y-m-d H:i:s'),
            ':docno' => $data['nomorSuratJalan'],
            ':docid' => $id,
            ':partner' => $data['customerName'] ?? 'Customer',
            ':details' => 'Pengiriman barang SJ: ' . $data['nomorSuratJalan'] . ' ke ' . ($data['customerName'] ?? '') . ' via driver ' . ($data['namaDriver'] ?? '')
        ]);

        $db->commit();
        $data['id'] = $id;
        $data['createdAt'] = $createdAt;
        sendResponse(201, $data, 'Surat Jalan berhasil disimpan & stok gudang terpotong otomatis');
    } catch (Exception $e) {
        $db->rollBack();
        sendResponse(500, null, 'Gagal menyimpan Surat Jalan: ' . $e->getMessage());
    }
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    if (empty($data['id'])) {
        sendResponse(400, null, 'ID Surat Jalan harus disertakan');
    }

    $stmt = $db->prepare("UPDATE delivery_notes SET 
                          status = :status,
                          penerima_customer = :penerima,
                          tanggal_diterima_customer = :tgl_terima,
                          invoice_id = :invid,
                          catatan = :catatan
                          WHERE id = :id");

    $stmt->execute([
        ':id' => $data['id'],
        ':status' => $data['status'] ?? 'Telah Diterima',
        ':penerima' => $data['penerimaCustomer'] ?? null,
        ':tgl_terima' => $data['tanggalDiterimaCustomer'] ?? null,
        ':invid' => $data['invoiceId'] ?? null,
        ':catatan' => $data['catatan'] ?? ''
    ]);

    sendResponse(200, $data, 'Surat Jalan berhasil diperbarui');
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    $stmt = $db->prepare("DELETE FROM delivery_notes WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'Surat Jalan berhasil dihapus');
}
