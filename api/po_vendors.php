<?php
/**
 * PO Vendors API (Header + Items)
 * GET, POST, PUT, DELETE /api/po_vendors.php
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
        $stmt = $db->prepare("SELECT * FROM po_vendors WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
        $row = $stmt->fetch();
        if ($row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga_beli as hargaBeli, jumlah, keterangan FROM po_vendor_items WHERE po_vendor_id = :poid");
            $itemStmt->execute([':poid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qty'] = (int)$it['qty'];
                $it['hargaBeli'] = (float)$it['hargaBeli'];
                $it['jumlah'] = (float)$it['jumlah'];
            }

            $doc = [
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
            sendResponse(200, $doc, 'PO Vendor found');
        } else {
            sendResponse(404, null, 'PO Vendor not found');
        }
    } else {
        $stmt = $db->query("SELECT * FROM po_vendors ORDER BY tanggal_po DESC, created_at DESC");
        $rows = $stmt->fetchAll();
        $list = [];

        foreach ($rows as $row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga_beli as hargaBeli, jumlah, keterangan FROM po_vendor_items WHERE po_vendor_id = :poid");
            $itemStmt->execute([':poid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qty'] = (int)$it['qty'];
                $it['hargaBeli'] = (float)$it['hargaBeli'];
                $it['jumlah'] = (float)$it['jumlah'];
            }

            $ttbStmt = $db->prepare("SELECT id FROM goods_receipts WHERE po_vendor_id = :poid");
            $ttbStmt->execute([':poid' => $row['id']]);
            $goodsReceiptIds = $ttbStmt->fetchAll(PDO::FETCH_COLUMN);

            $list[] = [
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
                'createdAt' => $row['created_at'],
                'goodsReceiptIds' => $goodsReceiptIds
            ];
        }
        sendResponse(200, $list, 'PO Vendors list retrieved');
    }
} elseif ($method === 'POST') {
    $data = getJsonInput();
    if (empty($data['nomorPOVendor']) || empty($data['vendorId'])) {
        sendResponse(400, null, 'Nomor PO Vendor dan Vendor harus diisi');
    }

    $id = $data['id'] ?? ('pov-' . time() . '-' . rand(100, 999));
    $createdAt = $data['createdAt'] ?? date('Y-m-d H:i:s');

    $db->beginTransaction();
    try {
        $stmt = $db->prepare("INSERT INTO po_vendors (id, nomor_po_vendor, po_customer_id, po_customer_nomor_ref, customer_id, customer_name, vendor_id, vendor_name, vendor_address, tanggal_po, rdd, subtotal, ppn_nominal, grand_total, termin, catatan, status, created_at)
                              VALUES (:id, :nopov, :poc_id, :poc_ref, :cid, :cname, :vid, :vname, :vaddr, :tgl, :rdd, :subtotal, :ppnnom, :grand, :termin, :catatan, :status, :created)");
        
        $stmt->execute([
            ':id' => $id,
            ':nopov' => $data['nomorPOVendor'],
            ':poc_id' => $data['poCustomerId'] ?? null,
            ':poc_ref' => $data['poCustomerNomorRef'] ?? null,
            ':cid' => $data['customerId'] ?? null,
            ':cname' => $data['customerName'] ?? null,
            ':vid' => $data['vendorId'],
            ':vname' => $data['vendorName'] ?? '',
            ':vaddr' => $data['vendorAddress'] ?? '',
            ':tgl' => $data['tanggalPO'] ?? date('Y-m-d'),
            ':rdd' => $data['rdd'] ?? null,
            ':subtotal' => (float)($data['subtotal'] ?? 0),
            ':ppnnom' => (float)($data['ppnNominal'] ?? 0),
            ':grand' => (float)($data['grandTotal'] ?? 0),
            ':termin' => $data['termin'] ?? 'tempo_30_hari',
            ':catatan' => $data['catatan'] ?? '',
            ':status' => $data['status'] ?? 'Menunggu Pengiriman',
            ':created' => $createdAt
        ]);

        if (!empty($data['items']) && is_array($data['items'])) {
            $itemStmt = $db->prepare("INSERT INTO po_vendor_items (id, po_vendor_id, product_id, kode_barang, nama_barang, spesifikasi, satuan, qty, harga_beli, jumlah, keterangan)
                                      VALUES (:id, :poid, :prodid, :kode, :nama, :spek, :satuan, :qty, :harga, :jumlah, :ket)");
            
            foreach ($data['items'] as $it) {
                $itemId = $it['id'] ?? ('povi-' . time() . '-' . rand(100, 999));
                $itemStmt->execute([
                    ':id' => $itemId,
                    ':poid' => $id,
                    ':prodid' => $it['productId'],
                    ':kode' => $it['kodeBarang'] ?? '',
                    ':nama' => $it['namaBarang'] ?? '',
                    ':spek' => $it['spesifikasi'] ?? '',
                    ':satuan' => $it['satuan'] ?? 'PCS',
                    ':qty' => (int)($it['qty'] ?? 0),
                    ':harga' => (float)($it['hargaBeli'] ?? ($it['harga'] ?? 0)),
                    ':jumlah' => (float)($it['jumlah'] ?? 0),
                    ':ket' => $it['keterangan'] ?? ''
                ]);
            }
        }

        // Activity log
        $actStmt = $db->prepare("INSERT INTO activity_logs (id, timestamp, type, title, doc_number, doc_id, partner_name, details)
                                VALUES (:id, :ts, 'PO_VENDOR', 'PO Vendor Diterbitkan', :docno, :docid, :partner, :details)");
        $actStmt->execute([
            ':id' => 'act-' . time() . '-' . rand(100, 999),
            ':ts' => date('Y-m-d H:i:s'),
            ':docno' => $data['nomorPOVendor'],
            ':docid' => $id,
            ':partner' => $data['vendorName'] ?? 'Vendor',
            ':details' => 'PO Vendor: ' . $data['nomorPOVendor'] . ' ke ' . ($data['vendorName'] ?? '') . ' total Rp ' . number_format((float)($data['grandTotal'] ?? 0), 0, ',', '.')
        ]);

        $db->commit();
        $data['id'] = $id;
        $data['createdAt'] = $createdAt;
        sendResponse(201, $data, 'PO Vendor berhasil disimpan ke database');
    } catch (Exception $e) {
        $db->rollBack();
        sendResponse(500, null, 'Gagal menyimpan PO Vendor: ' . $e->getMessage());
    }
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    if (empty($data['id'])) {
        sendResponse(400, null, 'ID PO Vendor harus disertakan');
    }

    $db->beginTransaction();
    try {
        $stmt = $db->prepare("UPDATE po_vendors SET 
                              nomor_po_vendor = :nopov,
                              po_customer_id = :poc_id,
                              po_customer_nomor_ref = :poc_ref,
                              customer_id = :cid,
                              customer_name = :cname,
                              vendor_id = :vid,
                              vendor_name = :vname,
                              vendor_address = :vaddr,
                              tanggal_po = :tgl,
                              rdd = :rdd,
                              subtotal = :subtotal,
                              ppn_nominal = :ppnnom,
                              grand_total = :grand,
                              termin = :termin,
                              catatan = :catatan,
                              status = :status
                              WHERE id = :id");

        $stmt->execute([
            ':id' => $data['id'],
            ':nopov' => $data['nomorPOVendor'],
            ':poc_id' => $data['poCustomerId'] ?? null,
            ':poc_ref' => $data['poCustomerNomorRef'] ?? null,
            ':cid' => $data['customerId'] ?? null,
            ':cname' => $data['customerName'] ?? null,
            ':vid' => $data['vendorId'],
            ':vname' => $data['vendorName'] ?? '',
            ':vaddr' => $data['vendorAddress'] ?? '',
            ':tgl' => $data['tanggalPO'] ?? date('Y-m-d'),
            ':rdd' => $data['rdd'] ?? null,
            ':subtotal' => (float)($data['subtotal'] ?? 0),
            ':ppnnom' => (float)($data['ppnNominal'] ?? 0),
            ':grand' => (float)($data['grandTotal'] ?? 0),
            ':termin' => $data['termin'] ?? 'tempo_30_hari',
            ':catatan' => $data['catatan'] ?? '',
            ':status' => $data['status'] ?? 'Menunggu Pengiriman'
        ]);

        if (isset($data['items']) && is_array($data['items'])) {
            $delItems = $db->prepare("DELETE FROM po_vendor_items WHERE po_vendor_id = :id");
            $delItems->execute([':id' => $data['id']]);

            $itemStmt = $db->prepare("INSERT INTO po_vendor_items (id, po_vendor_id, product_id, kode_barang, nama_barang, spesifikasi, satuan, qty, harga_beli, jumlah, keterangan)
                                      VALUES (:id, :poid, :prodid, :kode, :nama, :spek, :satuan, :qty, :harga, :jumlah, :ket)");
            foreach ($data['items'] as $it) {
                $itemId = $it['id'] ?? ('povi-' . time() . '-' . rand(100, 999));
                $itemStmt->execute([
                    ':id' => $itemId,
                    ':poid' => $data['id'],
                    ':prodid' => $it['productId'],
                    ':kode' => $it['kodeBarang'] ?? '',
                    ':nama' => $it['namaBarang'] ?? '',
                    ':spek' => $it['spesifikasi'] ?? '',
                    ':satuan' => $it['satuan'] ?? 'PCS',
                    ':qty' => (int)($it['qty'] ?? 0),
                    ':harga' => (float)($it['hargaBeli'] ?? ($it['harga'] ?? 0)),
                    ':jumlah' => (float)($it['jumlah'] ?? 0),
                    ':ket' => $it['keterangan'] ?? ''
                ]);
            }
        }

        $db->commit();
        sendResponse(200, $data, 'PO Vendor berhasil diperbarui');
    } catch (Exception $e) {
        $db->rollBack();
        sendResponse(500, null, 'Gagal memperbarui PO Vendor: ' . $e->getMessage());
    }
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    $stmt = $db->prepare("DELETE FROM po_vendors WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'PO Vendor berhasil dihapus');
}
