<?php
/**
 * Units API
 * GET, POST /api/units.php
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
    $stmt = $db->query("SELECT id, kode_satuan as kodeSatuan, nama_satuan as namaSatuan FROM units ORDER BY kode_satuan ASC");
    $units = $stmt->fetchAll();
    sendResponse(200, $units, 'Units list retrieved');
} elseif ($method === 'POST') {
    $data = getJsonInput();
    $id = $data['id'] ?? ('unit-' . time());
    $stmt = $db->prepare("INSERT INTO units (id, kode_satuan, nama_satuan) VALUES (:id, :kode, :nama)");
    $stmt->execute([
        ':id' => $id,
        ':kode' => strtoupper($data['kodeSatuan'] ?? ''),
        ':nama' => $data['namaSatuan'] ?? ''
    ]);
    $data['id'] = $id;
    sendResponse(201, $data, 'Satuan berhasil ditambahkan');
}
