<?php
/**
 * Customers API
 * GET /api/customers.php (All or single ?id=...)
 * POST /api/customers.php (Create)
 * PUT /api/customers.php (Update)
 * DELETE /api/customers.php?id=... (Delete)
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
        $stmt = $db->prepare("SELECT id, kode_customer as kodeCustomer, nama_customer as namaCustomer, alamat, kota, telepon, email, kontak_person as kontakPerson, npwp, termin_default as terminDefault FROM customers WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
        $customer = $stmt->fetch();
        if ($customer) {
            sendResponse(200, $customer, 'Customer found');
        } else {
            sendResponse(404, null, 'Customer not found');
        }
    } else {
        $stmt = $db->query("SELECT id, kode_customer as kodeCustomer, nama_customer as namaCustomer, alamat, kota, telepon, email, kontak_person as kontakPerson, npwp, termin_default as terminDefault FROM customers ORDER BY nama_customer ASC");
        $customers = $stmt->fetchAll();
        sendResponse(200, $customers, 'Customers list retrieved');
    }
} elseif ($method === 'POST') {
    $data = getJsonInput();
    if (empty($data['namaCustomer'])) {
        sendResponse(400, null, 'Nama Customer harus diisi');
    }

    $id = $data['id'] ?? ('cust-' . time() . '-' . rand(100, 999));
    $kode = $data['kodeCustomer'] ?? strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $data['namaCustomer']), 0, 4));

    $stmt = $db->prepare("INSERT INTO customers (id, kode_customer, nama_customer, alamat, kota, telepon, email, kontak_person, npwp, termin_default)
                          VALUES (:id, :kode, :nama, :alamat, :kota, :telepon, :email, :kontak, :npwp, :termin)");
    
    $stmt->execute([
        ':id' => $id,
        ':kode' => $kode,
        ':nama' => $data['namaCustomer'],
        ':alamat' => $data['alamat'] ?? '',
        ':kota' => $data['kota'] ?? '',
        ':telepon' => $data['telepon'] ?? '',
        ':email' => $data['email'] ?? '',
        ':kontak' => $data['kontakPerson'] ?? '',
        ':npwp' => $data['npwp'] ?? '',
        ':termin' => $data['terminDefault'] ?? 'tempo_14_hari'
    ]);

    $data['id'] = $id;
    $data['kodeCustomer'] = $kode;
    sendResponse(201, $data, 'Customer berhasil ditambahkan');
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    if (empty($data['id'])) {
        sendResponse(400, null, 'ID Customer harus disertakan');
    }

    $stmt = $db->prepare("UPDATE customers SET 
                          kode_customer = :kode,
                          nama_customer = :nama,
                          alamat = :alamat,
                          kota = :kota,
                          telepon = :telepon,
                          email = :email,
                          kontak_person = :kontak,
                          npwp = :npwp,
                          termin_default = :termin
                          WHERE id = :id");

    $stmt->execute([
        ':id' => $data['id'],
        ':kode' => $data['kodeCustomer'] ?? '',
        ':nama' => $data['namaCustomer'] ?? '',
        ':alamat' => $data['alamat'] ?? '',
        ':kota' => $data['kota'] ?? '',
        ':telepon' => $data['telepon'] ?? '',
        ':email' => $data['email'] ?? '',
        ':kontak' => $data['kontakPerson'] ?? '',
        ':npwp' => $data['npwp'] ?? '',
        ':termin' => $data['terminDefault'] ?? 'tempo_14_hari'
    ]);

    sendResponse(200, $data, 'Customer berhasil diperbarui');
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    if (!$id) {
        sendResponse(400, null, 'ID Customer tidak ditemukan');
    }

    $stmt = $db->prepare("DELETE FROM customers WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'Customer berhasil dihapus');
}
