<?php
/**
 * PO Customers API (Header + Items)
 * GET, POST, PUT, DELETE /api/po_customers.php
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
        $stmt = $db->prepare("SELECT * FROM po_customers WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
        $row = $stmt->fetch();
        if ($row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga, diskon_persen as diskonPersen, jumlah, keterangan FROM po_customer_items WHERE po_customer_id = :poid");
            $itemStmt->execute([':poid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qty'] = (int)$it['qty'];
                $it['harga'] = (float)$it['harga'];
                $it['diskonPersen'] = (float)$it['diskonPersen'];
                $it['jumlah'] = (float)$it['jumlah'];
            }

            $doc = [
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
            sendResponse(200, $doc, 'PO Customer found');
        } else {
            sendResponse(404, null, 'PO Customer not found');
        }
    } else {
        $stmt = $db->query("SELECT * FROM po_customers ORDER BY tanggal_po DESC, created_at DESC");
        $rows = $stmt->fetchAll();
        $list = [];

        foreach ($rows as $row) {
            $itemStmt = $db->prepare("SELECT id, product_id as productId, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, qty, harga, diskon_persen as diskonPersen, jumlah, keterangan FROM po_customer_items WHERE po_customer_id = :poid");
            $itemStmt->execute([':poid' => $row['id']]);
            $items = $itemStmt->fetchAll();
            foreach ($items as &$it) {
                $it['qty'] = (int)$it['qty'];
                $it['harga'] = (float)$it['harga'];
                $it['diskonPersen'] = (float)$it['diskonPersen'];
                $it['jumlah'] = (float)$it['jumlah'];
            }

            // Also find chained IDs
            $povStmt = $db->prepare("SELECT id FROM po_vendors WHERE po_customer_id = :poid");
            $povStmt->execute([':poid' => $row['id']]);
            $poVendorIds = $povStmt->fetchAll(PDO::FETCH_COLUMN);

            $ttbStmt = $db->prepare("SELECT id FROM goods_receipts WHERE po_customer_id = :poid");
            $ttbStmt->execute([':poid' => $row['id']]);
            $goodsReceiptIds = $ttbStmt->fetchAll(PDO::FETCH_COLUMN);

            $sjStmt = $db->prepare("SELECT id FROM delivery_notes WHERE po_customer_id = :poid");
            $sjStmt->execute([':poid' => $row['id']]);
            $deliveryNoteIds = $sjStmt->fetchAll(PDO::FETCH_COLUMN);

            $invStmt = $db->prepare("SELECT id FROM invoices WHERE po_customer_id = :poid");
            $invStmt->execute([':poid' => $row['id']]);
            $invoiceIds = $invStmt->fetchAll(PDO::FETCH_COLUMN);

            $list[] = [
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
                'createdAt' => $row['created_at'],
                'poVendorIds' => $poVendorIds,
                'goodsReceiptIds' => $goodsReceiptIds,
                'deliveryNoteIds' => $deliveryNoteIds,
                'invoiceIds' => $invoiceIds
            ];
        }
        sendResponse(200, $list, 'PO Customers list retrieved');
    }
} elseif ($method === 'POST') {
    $data = getJsonInput();
    if (empty($data['nomorReferensi']) || empty($data['customerId'])) {
        sendResponse(400, null, 'Nomor Referensi dan Customer harus diisi');
    }

    $id = $data['id'] ?? ('poc-' . time() . '-' . rand(100, 999));
    $createdAt = $data['createdAt'] ?? date('Y-m-d H:i:s');

    $db->beginTransaction();
    try {
        $stmt = $db->prepare("INSERT INTO po_customers (id, nomor_po, nomor_referensi, customer_id, customer_name, customer_address, tanggal_po, termin_pembayaran, rencana_pengiriman, subtotal, diskon_total, ppn_persen, ppn_nominal, ongkos_kirim, grand_total, catatan, status, created_at)
                              VALUES (:id, :nopo, :noref, :cid, :cname, :caddr, :tgl, :termin, :rencana, :subtotal, :diskon, :ppnpct, :ppnnom, :ongkir, :grand, :catatan, :status, :created)");
        
        $stmt->execute([
            ':id' => $id,
            ':nopo' => $data['nomorPO'] ?? ('PO-AMS/' . date('Y/m') . '-' . rand(100, 999)),
            ':noref' => $data['nomorReferensi'],
            ':cid' => $data['customerId'],
            ':cname' => $data['customerName'] ?? '',
            ':caddr' => $data['customerAddress'] ?? '',
            ':tgl' => $data['tanggalPO'] ?? date('Y-m-d'),
            ':termin' => $data['terminPembayaran'] ?? 'tempo_30_hari',
            ':rencana' => $data['rencanaPengiriman'] ?? null,
            ':subtotal' => (float)($data['subtotal'] ?? 0),
            ':diskon' => (float)($data['diskonTotal'] ?? 0),
            ':ppnpct' => (float)($data['ppnPersen'] ?? 11),
            ':ppnnom' => (float)($data['ppnNominal'] ?? 0),
            ':ongkir' => (float)($data['ongkosKirim'] ?? 0),
            ':grand' => (float)($data['grandTotal'] ?? 0),
            ':catatan' => $data['catatan'] ?? '',
            ':status' => $data['status'] ?? 'draft',
            ':created' => $createdAt
        ]);

        if (!empty($data['items']) && is_array($data['items'])) {
            $itemStmt = $db->prepare("INSERT INTO po_customer_items (id, po_customer_id, product_id, kode_barang, nama_barang, spesifikasi, satuan, qty, harga, diskon_persen, jumlah, keterangan)
                                      VALUES (:id, :poid, :prodid, :kode, :nama, :spek, :satuan, :qty, :harga, :diskon, :jumlah, :ket)");
            
            foreach ($data['items'] as $it) {
                $itemId = $it['id'] ?? ('poci-' . time() . '-' . rand(100, 999));
                $itemStmt->execute([
                    ':id' => $itemId,
                    ':poid' => $id,
                    ':prodid' => $it['productId'],
                    ':kode' => $it['kodeBarang'] ?? '',
                    ':nama' => $it['namaBarang'] ?? '',
                    ':spek' => $it['spesifikasi'] ?? '',
                    ':satuan' => $it['satuan'] ?? 'PCS',
                    ':qty' => (int)($it['qty'] ?? 0),
                    ':harga' => (float)($it['harga'] ?? 0),
                    ':diskon' => (float)($it['diskonPersen'] ?? 0),
                    ':jumlah' => (float)($it['jumlah'] ?? 0),
                    ':ket' => $it['keterangan'] ?? ''
                ]);
            }
        }

        // Insert activity log
        $actStmt = $db->prepare("INSERT INTO activity_logs (id, timestamp, type, title, doc_number, doc_id, partner_name, details)
                                VALUES (:id, :ts, 'PO_CUSTOMER', 'PO Customer Diterima', :docno, :docid, :partner, :details)");
        $actStmt->execute([
            ':id' => 'act-' . time() . '-' . rand(100, 999),
            ':ts' => date('Y-m-d H:i:s'),
            ':docno' => $data['nomorPO'] ?? '',
            ':docid' => $id,
            ':partner' => $data['customerName'] ?? 'Customer',
            ':details' => 'PO Ref: ' . ($data['nomorReferensi'] ?? '') . ' total Rp ' . number_format((float)($data['grandTotal'] ?? 0), 0, ',', '.')
        ]);

        $db->commit();
        $data['id'] = $id;
        $data['createdAt'] = $createdAt;
        sendResponse(201, $data, 'PO Customer berhasil disimpan ke database');
    } catch (Exception $e) {
        $db->rollBack();
        sendResponse(500, null, 'Gagal menyimpan PO Customer: ' . $e->getMessage());
    }
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    if (empty($data['id'])) {
        sendResponse(400, null, 'ID PO Customer harus disertakan');
    }

    $db->beginTransaction();
    try {
        $stmt = $db->prepare("UPDATE po_customers SET 
                              nomor_po = :nopo,
                              nomor_referensi = :noref,
                              customer_id = :cid,
                              customer_name = :cname,
                              customer_address = :caddr,
                              tanggal_po = :tgl,
                              termin_pembayaran = :termin,
                              rencana_pengiriman = :rencana,
                              subtotal = :subtotal,
                              diskon_total = :diskon,
                              ppn_persen = :ppnpct,
                              ppn_nominal = :ppnnom,
                              ongkos_kirim = :ongkir,
                              grand_total = :grand,
                              catatan = :catatan,
                              status = :status
                              WHERE id = :id");

        $stmt->execute([
            ':id' => $data['id'],
            ':nopo' => $data['nomorPO'] ?? '',
            ':noref' => $data['nomorReferensi'] ?? '',
            ':cid' => $data['customerId'] ?? '',
            ':cname' => $data['customerName'] ?? '',
            ':caddr' => $data['customerAddress'] ?? '',
            ':tgl' => $data['tanggalPO'] ?? date('Y-m-d'),
            ':termin' => $data['terminPembayaran'] ?? 'tempo_30_hari',
            ':rencana' => $data['rencanaPengiriman'] ?? null,
            ':subtotal' => (float)($data['subtotal'] ?? 0),
            ':diskon' => (float)($data['diskonTotal'] ?? 0),
            ':ppnpct' => (float)($data['ppnPersen'] ?? 11),
            ':ppnnom' => (float)($data['ppnNominal'] ?? 0),
            ':ongkir' => (float)($data['ongkosKirim'] ?? 0),
            ':grand' => (float)($data['grandTotal'] ?? 0),
            ':catatan' => $data['catatan'] ?? '',
            ':status' => $data['status'] ?? 'draft'
        ]);

        if (isset($data['items']) && is_array($data['items'])) {
            $delItems = $db->prepare("DELETE FROM po_customer_items WHERE po_customer_id = :id");
            $delItems->execute([':id' => $data['id']]);

            $itemStmt = $db->prepare("INSERT INTO po_customer_items (id, po_customer_id, product_id, kode_barang, nama_barang, spesifikasi, satuan, qty, harga, diskon_persen, jumlah, keterangan)
                                      VALUES (:id, :poid, :prodid, :kode, :nama, :spek, :satuan, :qty, :harga, :diskon, :jumlah, :ket)");
            foreach ($data['items'] as $it) {
                $itemId = $it['id'] ?? ('poci-' . time() . '-' . rand(100, 999));
                $itemStmt->execute([
                    ':id' => $itemId,
                    ':poid' => $data['id'],
                    ':prodid' => $it['productId'],
                    ':kode' => $it['kodeBarang'] ?? '',
                    ':nama' => $it['namaBarang'] ?? '',
                    ':spek' => $it['spesifikasi'] ?? '',
                    ':satuan' => $it['satuan'] ?? 'PCS',
                    ':qty' => (int)($it['qty'] ?? 0),
                    ':harga' => (float)($it['harga'] ?? 0),
                    ':diskon' => (float)($it['diskonPersen'] ?? 0),
                    ':jumlah' => (float)($it['jumlah'] ?? 0),
                    ':ket' => $it['keterangan'] ?? ''
                ]);
            }
        }

        $db->commit();
        sendResponse(200, $data, 'PO Customer berhasil diperbarui');
    } catch (Exception $e) {
        $db->rollBack();
        sendResponse(500, null, 'Gagal memperbarui PO Customer: ' . $e->getMessage());
    }
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    $stmt = $db->prepare("DELETE FROM po_customers WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'PO Customer berhasil dihapus');
}
