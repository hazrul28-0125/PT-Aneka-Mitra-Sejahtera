<?php
/**
 * Test Database Connection Endpoint
 * GET /api/test_connection.php
 */

require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/database.php';

$database = new Database();
$db = $database->getConnection();

if ($db) {
    // Count existing tables
    $stmt = $db->query("SHOW TABLES");
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);

    // Get server version
    $version = $db->getAttribute(PDO::ATTR_SERVER_VERSION);

    sendResponse(200, [
        'status' => 'connected',
        'database' => $database->getDbName(),
        'host' => $database->getHost(),
        'mysql_version' => $version,
        'tables_count' => count($tables),
        'tables' => $tables
    ], 'Koneksi ke database MySQL localhost berhasil!');
} else {
    sendResponse(500, [
        'status' => 'disconnected',
        'database' => $database->getDbName(),
        'host' => $database->getHost()
    ], 'Gagal terhubung ke MySQL localhost. Pastikan MySQL pada XAMPP/Laragon sudah berjalan.');
}
