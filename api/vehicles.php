<?php
/**
 * Vehicles API
 * GET, POST, PUT, DELETE /api/vehicles.php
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
    $stmt = $db->query("SELECT id, tipe_kendaraan as tipeKendaraan, no_polisi as noPolisi, kapasitas_kg as kapasitasKg, status FROM vehicles ORDER BY no_polisi ASC");
    $vehicles = $stmt->fetchAll();
    foreach ($vehicles as &$v) {
        $v['kapasitasKg'] = (int)$v['kapasitasKg'];
    }
    sendResponse(200, $vehicles, 'Vehicles list retrieved');
} elseif ($method === 'POST') {
    $data = getJsonInput();
    $id = $data['id'] ?? ('veh-' . time() . '-' . rand(100, 999));
    $stmt = $db->prepare("INSERT INTO vehicles (id, tipe_kendaraan, no_polisi, kapasitas_kg, status) VALUES (:id, :tipe, :nopol, :kapasitas, :status)");
    $stmt->execute([
        ':id' => $id,
        ':tipe' => $data['tipeKendaraan'] ?? '',
        ':nopol' => $data['noPolisi'] ?? '',
        ':kapasitas' => (int)($data['kapasitasKg'] ?? 0),
        ':status' => $data['status'] ?? 'Tersedia'
    ]);
    $data['id'] = $id;
    sendResponse(201, $data, 'Kendaraan berhasil ditambahkan');
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    $stmt = $db->prepare("UPDATE vehicles SET tipe_kendaraan = :tipe, no_polisi = :nopol, kapasitas_kg = :kapasitas, status = :status WHERE id = :id");
    $stmt->execute([
        ':id' => $data['id'],
        ':tipe' => $data['tipeKendaraan'] ?? '',
        ':nopol' => $data['noPolisi'] ?? '',
        ':kapasitas' => (int)($data['kapasitasKg'] ?? 0),
        ':status' => $data['status'] ?? 'Tersedia'
    ]);
    sendResponse(200, $data, 'Kendaraan berhasil diperbarui');
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    $stmt = $db->prepare("DELETE FROM vehicles WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'Kendaraan berhasil dihapus');
}
