<?php
/**
 * Drivers API
 * GET, POST, PUT, DELETE /api/drivers.php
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
    $stmt = $db->query("SELECT id, nama_driver as namaDriver, telepon, no_sim as noSIM, status FROM drivers ORDER BY nama_driver ASC");
    $drivers = $stmt->fetchAll();
    sendResponse(200, $drivers, 'Drivers list retrieved');
} elseif ($method === 'POST') {
    $data = getJsonInput();
    $id = $data['id'] ?? ('drv-' . time() . '-' . rand(100, 999));
    $stmt = $db->prepare("INSERT INTO drivers (id, nama_driver, telepon, no_sim, status) VALUES (:id, :nama, :telp, :sim, :status)");
    $stmt->execute([
        ':id' => $id,
        ':nama' => $data['namaDriver'] ?? '',
        ':telp' => $data['telepon'] ?? '',
        ':sim' => $data['noSIM'] ?? '',
        ':status' => $data['status'] ?? 'Tersedia'
    ]);
    $data['id'] = $id;
    sendResponse(201, $data, 'Driver berhasil ditambahkan');
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    $stmt = $db->prepare("UPDATE drivers SET nama_driver = :nama, telepon = :telp, no_sim = :sim, status = :status WHERE id = :id");
    $stmt->execute([
        ':id' => $data['id'],
        ':nama' => $data['namaDriver'] ?? '',
        ':telp' => $data['telepon'] ?? '',
        ':sim' => $data['noSIM'] ?? '',
        ':status' => $data['status'] ?? 'Tersedia'
    ]);
    sendResponse(200, $data, 'Driver berhasil diperbarui');
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    $stmt = $db->prepare("DELETE FROM drivers WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'Driver berhasil dihapus');
}
