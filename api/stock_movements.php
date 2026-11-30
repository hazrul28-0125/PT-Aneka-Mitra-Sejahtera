<?php
/**
 * Stock Movements API (Kartu Stok & Riwayat Mutasi)
 * GET /api/stock_movements.php (?product_id=...)
 */

require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/database.php';

$database = new Database();
$db = $database->getConnection();

if (!$db) {
    sendResponse(500, null, 'Database connection failed');
}

$productId = $_GET['product_id'] ?? null;

if ($productId) {
    $stmt = $db->prepare("SELECT id, product_id as productId, product_name as productName, tanggal, reference_type as referenceType, reference_id as referenceId, reference_doc_number as referenceDocNumber, keterangan, tipe, qty_masuk as qtyMasuk, qty_keluar as qtyKeluar, saldo_akhir as saldoAkhir, created_at as createdAt 
                          FROM stock_movements 
                          WHERE product_id = :pid 
                          ORDER BY tanggal ASC, created_at ASC");
    $stmt->execute([':pid' => $productId]);
} else {
    $stmt = $db->query("SELECT id, product_id as productId, product_name as productName, tanggal, reference_type as referenceType, reference_id as referenceId, reference_doc_number as referenceDocNumber, keterangan, tipe, qty_masuk as qtyMasuk, qty_keluar as qtyKeluar, saldo_akhir as saldoAkhir, created_at as createdAt 
                        FROM stock_movements 
                        ORDER BY tanggal DESC, created_at DESC");
}

$rows = $stmt->fetchAll();
foreach ($rows as &$r) {
    $r['qtyMasuk'] = (int)$r['qtyMasuk'];
    $r['qtyKeluar'] = (int)$r['qtyKeluar'];
    $r['saldoAkhir'] = (int)$r['saldoAkhir'];
}

sendResponse(200, $rows, 'Stock movements retrieved');
