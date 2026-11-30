<?php
/**
 * Activity Logs API
 * GET, POST /api/activities.php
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
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
    $stmt = $db->prepare("SELECT id, timestamp, type, title, doc_number as docNumber, doc_id as docId, partner_name as partnerName, details FROM activity_logs ORDER BY timestamp DESC LIMIT :limit");
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->execute();
    $logs = $stmt->fetchAll();
    sendResponse(200, $logs, 'Activity logs retrieved');
} elseif ($method === 'POST') {
    $data = getJsonInput();
    $id = $data['id'] ?? ('act-' . time() . '-' . rand(100, 999));
    $stmt = $db->prepare("INSERT INTO activity_logs (id, timestamp, type, title, doc_number, doc_id, partner_name, details)
                          VALUES (:id, :ts, :type, :title, :docno, :docid, :partner, :details)");
    $stmt->execute([
        ':id' => $id,
        ':ts' => $data['timestamp'] ?? date('Y-m-d H:i:s'),
        ':type' => $data['type'] ?? 'GENERAL',
        ':title' => $data['title'] ?? 'Aktivitas Sistem',
        ':docno' => $data['docNumber'] ?? null,
        ':docid' => $data['docId'] ?? null,
        ':partner' => $data['partnerName'] ?? null,
        ':details' => $data['details'] ?? ''
    ]);
    $data['id'] = $id;
    sendResponse(201, $data, 'Activity log created');
}
