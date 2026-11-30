<?php
/**
 * Vendors API
 * GET /api/vendors.php
 * POST /api/vendors.php
 * PUT /api/vendors.php
 * DELETE /api/vendors.php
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
        $stmt = $db->prepare("SELECT id, kode_vendor as kodeVendor, nama_vendor as namaVendor, alamat, kota, telepon, email, kontak_person as kontakPerson, rekening_bank as rekeningBank FROM vendors WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
        $vendor = $stmt->fetch();
        if ($vendor) {
            sendResponse(200, $vendor, 'Vendor found');
        } else {
            sendResponse(404, null, 'Vendor not found');
        }
    } else {
        $stmt = $db->query("SELECT id, kode_vendor as kodeVendor, nama_vendor as namaVendor, alamat, kota, telepon, email, kontak_person as kontakPerson, rekening_bank as rekeningBank FROM vendors ORDER BY nama_vendor ASC");
        $vendors = $stmt->fetchAll();
        sendResponse(200, $vendors, 'Vendors list retrieved');
    }
} elseif ($method === 'POST') {
    $data = getJsonInput();
    if (empty($data['namaVendor'])) {
        sendResponse(400, null, 'Nama Vendor harus diisi');
    }

    $id = $data['id'] ?? ('vend-' . time() . '-' . rand(100, 999));
    $kode = $data['kodeVendor'] ?? strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $data['namaVendor']), 0, 4));

    $stmt = $db->prepare("INSERT INTO vendors (id, kode_vendor, nama_vendor, alamat, kota, telepon, email, kontak_person, rekening_bank)
                          VALUES (:id, :kode, :nama, :alamat, :kota, :telepon, :email, :kontak, :rekening)");
    
    $stmt->execute([
        ':id' => $id,
        ':kode' => $kode,
        ':nama' => $data['namaVendor'],
        ':alamat' => $data['alamat'] ?? '',
        ':kota' => $data['kota'] ?? '',
        ':telepon' => $data['telepon'] ?? '',
        ':email' => $data['email'] ?? '',
        ':kontak' => $data['kontakPerson'] ?? '',
        ':rekening' => $data['rekeningBank'] ?? ''
    ]);

    $data['id'] = $id;
    $data['kodeVendor'] = $kode;
    sendResponse(201, $data, 'Vendor berhasil ditambahkan');
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    if (empty($data['id'])) {
        sendResponse(400, null, 'ID Vendor harus disertakan');
    }

    $stmt = $db->prepare("UPDATE vendors SET 
                          kode_vendor = :kode,
                          nama_vendor = :nama,
                          alamat = :alamat,
                          kota = :kota,
                          telepon = :telepon,
                          email = :email,
                          kontak_person = :kontak,
                          rekening_bank = :rekening
                          WHERE id = :id");

    $stmt->execute([
        ':id' => $data['id'],
        ':kode' => $data['kodeVendor'] ?? '',
        ':nama' => $data['namaVendor'] ?? '',
        ':alamat' => $data['alamat'] ?? '',
        ':kota' => $data['kota'] ?? '',
        ':telepon' => $data['telepon'] ?? '',
        ':email' => $data['email'] ?? '',
        ':kontak' => $data['kontakPerson'] ?? '',
        ':rekening' => $data['rekeningBank'] ?? ''
    ]);

    sendResponse(200, $data, 'Vendor berhasil diperbarui');
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    if (!$id) {
        sendResponse(400, null, 'ID Vendor tidak ditemukan');
    }

    $stmt = $db->prepare("DELETE FROM vendors WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'Vendor berhasil dihapus');
}
