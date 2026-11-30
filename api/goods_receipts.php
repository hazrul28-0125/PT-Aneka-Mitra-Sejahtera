<?php
/**
 * Goods Receipts API (TTB - Header + Items + Auto Stock Increase)
 * GET, POST, PUT, DELETE /api/goods_receipts.php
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
        $stmt = $db->prepare("SELECT * FROM goods_receipts WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
        $row = $stmt->fetch();
        if ($row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, satuan, qty_po as qtyPO, qty_diterima as qtyDiterima, kondisi, keterangan_packaging as keteranganPackaging FROM goods_receipt_items WHERE goods_receipt_id = :ttbid");
            $itemStmt->execute([':ttbid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qtyPO'] = (int)$it['qtyPO'];
                $it['qtyDiterima'] = (int)$it['qtyDiterima'];
            }

            $doc = [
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
            sendResponse(200, $doc, 'Goods Receipt (TTB) found');
        } else {
            sendResponse(404, null, 'Goods Receipt not found');
        }
    } else {
        $stmt = $db->query("SELECT * FROM goods_receipts ORDER BY tanggal_penerimaan DESC, created_at DESC");
        $rows = $stmt->fetchAll();
        $list = [];

        foreach ($rows as $row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, satuan, qty_po as qtyPO, qty_diterima as qtyDiterima, kondisi, keterangan_packaging as keteranganPackaging FROM goods_receipt_items WHERE goods_receipt_id = :ttbid");
            $itemStmt->execute([':ttbid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qtyPO'] = (int)$it['qtyPO'];
                $it['qtyDiterima'] = (int)$it['qtyDiterima'];
            }

            $list[] = [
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
        sendResponse(200, $list, 'Goods Receipts list retrieved');
    }
} elseif ($method === 'POST') {
    $data = getJsonInput();
    if (empty($data['nomorTTB']) || empty($data['poVendorId'])) {
        sendResponse(400, null, 'Nomor TTB dan PO Vendor harus diisi');
    }

    $id = $data['id'] ?? ('ttb-' . time() . '-' . rand(100, 999));
    $createdAt = $data['createdAt'] ?? date('Y-m-d H:i:s');

    $db->beginTransaction();
    try {
        $stmt = $db->prepare("INSERT INTO goods_receipts (id, nomor_ttb, po_vendor_id, nomor_po_vendor, po_customer_id, po_customer_nomor_ref, vendor_id, vendor_name, tanggal_penerimaan, penerima, gudang_tujuan, status, nomor_surat_jalan_vendor, driver, ekspedisi, nopol, pengirim_nama, catatan, created_at)
                              VALUES (:id, :nottb, :povid, :nopov, :poc_id, :poc_ref, :vid, :vname, :tgl, :penerima, :gudang, :status, :sj_vend, :driver, :ekspedisi, :nopol, :pengirim, :catatan, :created)");
        
        $stmt->execute([
            ':id' => $id,
            ':nottb' => $data['nomorTTB'],
            ':povid' => $data['poVendorId'],
            ':nopov' => $data['nomorPOVendor'] ?? '',
            ':poc_id' => $data['poCustomerId'] ?? null,
            ':poc_ref' => $data['poCustomerNomorRef'] ?? null,
            ':vid' => $data['vendorId'] ?? '',
            ':vname' => $data['vendorName'] ?? '',
            ':tgl' => $data['tanggalPenerimaan'] ?? date('Y-m-d'),
            ':penerima' => $data['penerima'] ?? 'Gudang',
            ':gudang' => $data['gudangTujuan'] ?? 'Gudang Utama AMS',
            ':status' => $data['status'] ?? 'Diterima',
            ':sj_vend' => $data['nomorSuratJalanVendor'] ?? null,
            ':driver' => $data['driver'] ?? null,
            ':ekspedisi' => $data['ekspedisi'] ?? null,
            ':nopol' => $data['nopol'] ?? null,
            ':pengirim' => $data['pengirimNama'] ?? null,
            ':catatan' => $data['catatan'] ?? '',
            ':created' => $createdAt
        ]);

        if (!empty($data['items']) && is_array($data['items'])) {
            $itemStmt = $db->prepare("INSERT INTO goods_receipt_items (id, goods_receipt_id, product_id, kode_barang, nama_barang, satuan, qty_po, qty_diterima, kondisi, keterangan_packaging)
                                      VALUES (:id, :ttbid, :prodid, :kode, :nama, :satuan, :qtypo, :qtyin, :kondisi, :pack)");
            
            $stockUpdate = $db->prepare("UPDATE products SET stok_saat_ini = stok_saat_ini + :qtyin WHERE id = :prodid");
            $stockMoveStmt = $db->prepare("INSERT INTO stock_movements (id, product_id, product_name, tanggal, reference_type, reference_id, reference_doc_number, keterangan, tipe, qty_masuk, qty_keluar, saldo_akhir, created_at)
                                          VALUES (:smid, :prodid, :pname, :tgl, 'TTB', :refid, :refno, :ket, 'MASUK', :qtyin, 0, :saldo, :created)");

            foreach ($data['items'] as $it) {
                $qtyDiterima = (int)($it['qtyDiterima'] ?? 0);
                if ($qtyDiterima <= 0) continue;

                $itemId = $it['id'] ?? ('ttbi-' . time() . '-' . rand(100, 999));
                $itemStmt->execute([
                    ':id' => $itemId,
                    ':ttbid' => $id,
                    ':prodid' => $it['productId'],
                    ':kode' => $it['kodeBarang'] ?? '',
                    ':nama' => $it['namaBarang'] ?? '',
                    ':satuan' => $it['satuan'] ?? 'PCS',
                    ':qtypo' => (int)($it['qtyPO'] ?? 0),
                    ':qtyin' => $qtyDiterima,
                    ':kondisi' => $it['kondisi'] ?? 'Baik',
                    ':pack' => $it['keteranganPackaging'] ?? ''
                ]);

                // Update product current stock
                $stockUpdate->execute([':qtyin' => $qtyDiterima, ':prodid' => $it['productId']]);

                // Get new balance
                $pStmt = $db->prepare("SELECT stok_saat_ini FROM products WHERE id = :id");
                $pStmt->execute([':id' => $it['productId']]);
                $curStock = (int)$pStmt->fetchColumn();

                // Log stock movement
                $stockMoveStmt->execute([
                    ':smid' => 'sm-' . time() . '-' . rand(100, 999),
                    ':prodid' => $it['productId'],
                    ':pname' => $it['namaBarang'] ?? 'Barang',
                    ':tgl' => $data['tanggalPenerimaan'] ?? date('Y-m-d'),
                    ':refid' => $id,
                    ':refno' => $data['nomorTTB'],
                    ':ket' => 'Penerimaan TTB dari ' . ($data['vendorName'] ?? 'Vendor') . ' (SJ: ' . ($data['nomorSuratJalanVendor'] ?? '-') . ')',
                    ':qtyin' => $qtyDiterima,
                    ':saldo' => $curStock,
                    ':created' => $createdAt
                ]);
            }
        }

        // Activity log
        $actStmt = $db->prepare("INSERT INTO activity_logs (id, timestamp, type, title, doc_number, doc_id, partner_name, details)
                                VALUES (:id, :ts, 'TTB', 'Barang Masuk Gudang (TTB)', :docno, :docid, :partner, :details)");
        $actStmt->execute([
            ':id' => 'act-' . time() . '-' . rand(100, 999),
            ':ts' => date('Y-m-d H:i:s'),
            ':docno' => $data['nomorTTB'],
            ':docid' => $id,
            ':partner' => $data['vendorName'] ?? 'Vendor',
            ':details' => 'Penerimaan barang ' . $data['nomorTTB'] . ' dari ' . ($data['vendorName'] ?? '') . ' diterima oleh ' . ($data['penerima'] ?? '')
        ]);

        $db->commit();
        $data['id'] = $id;
        $data['createdAt'] = $createdAt;
        sendResponse(201, $data, 'TTB Penerimaan Barang berhasil disimpan & stok diperbarui');
    } catch (Exception $e) {
        $db->rollBack();
        sendResponse(500, null, 'Gagal menyimpan TTB: ' . $e->getMessage());
    }
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    $stmt = $db->prepare("DELETE FROM goods_receipts WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'TTB berhasil dihapus');
}
