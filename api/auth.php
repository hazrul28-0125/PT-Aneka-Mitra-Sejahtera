<?php
/**
 * Authentication & Users API
 * GET /api/auth.php (List users or current user)
 * POST /api/auth.php (Login)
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
    // List all users
    $stmt = $db->query("SELECT id, username, nama, email, role, role_label as roleLabel, jabatan, departemen, initials FROM users ORDER BY id ASC");
    $users = $stmt->fetchAll();
    sendResponse(200, $users, 'Users list retrieved');
} elseif ($method === 'POST') {
    $data = getJsonInput();
    $usernameOrEmail = trim($data['username'] ?? $data['email'] ?? '');
    $password = trim($data['password'] ?? '');

    if (empty($usernameOrEmail)) {
        sendResponse(400, null, 'Username atau email harus diisi');
    }

    $stmt = $db->prepare("SELECT id, username, password, nama, email, role, role_label as roleLabel, jabatan, departemen, initials 
                          FROM users 
                          WHERE username = :u OR email = :e LIMIT 1");
    $stmt->execute([':u' => $usernameOrEmail, ':e' => $usernameOrEmail]);
    $user = $stmt->fetch();

    if ($user) {
        // If password checking is enabled, verify (or allow if empty for demo / match)
        if (!empty($password) && $user['password'] !== $password && !password_verify($password, $user['password'])) {
            sendResponse(401, null, 'Password tidak sesuai');
        }

        unset($user['password']);
        sendResponse(200, $user, 'Login berhasil');
    } else {
        sendResponse(404, null, 'User tidak ditemukan');
    }
}
