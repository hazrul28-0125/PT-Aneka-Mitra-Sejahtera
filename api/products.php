<?php
/**
 * Products API & Inventory
 * GET /api/products.php
 * POST /api/products.php
 * PUT /api/products.php
 * DELETE /api/products.php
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
        $stmt = $db->prepare("SELECT id, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, stok_awal as stokAwal, stok_saat_ini as stokSaatIni, stok_minimum as stokMinimum, harga_beli_default as hargaBeliDefault, harga_jual_default as hargaJualDefault, kategori FROM products WHERE id = :id");
        $stmt->execute([':id' => $_GET['id']]);
        $prod = $stmt->fetch();
        if ($prod) {
            $prod['stokAwal'] = (int)$prod['stokAwal'];
            $prod['stokSaatIni'] = (int)$prod['stokSaatIni'];
            $prod['stokMinimum'] = (int)$prod['stokMinimum'];
            $prod['hargaBeliDefault'] = (float)$prod['hargaBeliDefault'];
            $prod['hargaJualDefault'] = (float)$prod['hargaJualDefault'];
            sendResponse(200, $prod, 'Product found');
        } else {
            sendResponse(404, null, 'Product not found');
        }
    } else {
        $stmt = $db->query("SELECT id, kode_barang as kodeBarang, nama_barang as namaBarang, spesifikasi, satuan, stok_awal as stokAwal, stok_saat_ini as stokSaatIni, stok_minimum as stokMinimum, harga_beli_default as hargaBeliDefault, harga_jual_default as hargaJualDefault, kategori FROM products ORDER BY nama_barang ASC");
        $products = $stmt->fetchAll();
        foreach ($products as &$p) {
            $p['stokAwal'] = (int)$p['stokAwal'];
            $p['stokSaatIni'] = (int)$p['stokSaatIni'];
            $p['stokMinimum'] = (int)$p['stokMinimum'];
            $p['hargaBeliDefault'] = (float)$p['hargaBeliDefault'];
            $p['hargaJualDefault'] = (float)$p['hargaJualDefault'];
        }
        sendResponse(200, $products, 'Products list retrieved');
    }
} elseif ($method === 'POST') {
    $data = getJsonInput();
    if (empty($data['namaBarang'])) {
        sendResponse(400, null, 'Nama Barang harus diisi');
    }

    $id = $data['id'] ?? ('prod-' . time() . '-' . rand(100, 999));
    $kode = $data['kodeBarang'] ?? ('BRG-' . strtoupper(substr(preg_replace('/[^A-Za-z0-9]/', '', $data['namaBarang']), 0, 6)));

    $stmt = $db->prepare("INSERT INTO products (id, kode_barang, nama_barang, spesifikasi, satuan, stok_awal, stok_saat_ini, stok_minimum, harga_beli_default, harga_jual_default, kategori)
                          VALUES (:id, :kode, :nama, :spek, :satuan, :stok_awal, :stok_saat_ini, :stok_min, :harga_beli, :harga_jual, :kategori)");

    $stokAwal = (int)($data['stokAwal'] ?? 0);
    $stokSaatIni = isset($data['stokSaatIni']) ? (int)$data['stokSaatIni'] : $stokAwal;

    $stmt->execute([
        ':id' => $id,
        ':kode' => $kode,
        ':nama' => $data['namaBarang'],
        ':spek' => $data['spesifikasi'] ?? '',
        ':satuan' => $data['satuan'] ?? 'PCS',
        ':stok_awal' => $stokAwal,
        ':stok_saat_ini' => $stokSaatIni,
        ':stok_min' => (int)($data['stokMinimum'] ?? 0),
        ':harga_beli' => (float)($data['hargaBeliDefault'] ?? 0),
        ':harga_jual' => (float)($data['hargaJualDefault'] ?? 0),
        ':kategori' => $data['kategori'] ?? 'Karton Box'
    ]);

    $data['id'] = $id;
    $data['kodeBarang'] = $kode;
    sendResponse(201, $data, 'Barang berhasil ditambahkan');
} elseif ($method === 'PUT') {
    $data = getJsonInput();
    if (empty($data['id'])) {
        sendResponse(400, null, 'ID Produk harus disertakan');
    }

    $stmt = $db->prepare("UPDATE products SET 
                          kode_barang = :kode,
                          nama_barang = :nama,
                          spesifikasi = :spek,
                          satuan = :satuan,
                          stok_awal = :stok_awal,
                          stok_saat_ini = :stok_saat_ini,
                          stok_minimum = :stok_min,
                          harga_beli_default = :harga_beli,
                          harga_jual_default = :harga_jual,
                          kategori = :kategori
                          WHERE id = :id");

    $stmt->execute([
        ':id' => $data['id'],
        ':kode' => $data['kodeBarang'] ?? '',
        ':nama' => $data['namaBarang'] ?? '',
        ':spek' => $data['spesifikasi'] ?? '',
        ':satuan' => $data['satuan'] ?? 'PCS',
        ':stok_awal' => (int)($data['stokAwal'] ?? 0),
        ':stok_saat_ini' => (int)($data['stokSaatIni'] ?? 0),
        ':stok_min' => (int)($data['stokMinimum'] ?? 0),
        ':harga_beli' => (float)($data['hargaBeliDefault'] ?? 0),
        ':harga_jual' => (float)($data['hargaJualDefault'] ?? 0),
        ':kategori' => $data['kategori'] ?? 'Karton Box'
    ]);

    sendResponse(200, $data, 'Barang berhasil diperbarui');
} elseif ($method === 'DELETE') {
    $id = $_GET['id'] ?? (getJsonInput()['id'] ?? null);
    if (!$id) {
        sendResponse(400, null, 'ID Barang tidak ditemukan');
    }

    $stmt = $db->prepare("DELETE FROM products WHERE id = :id");
    $stmt->execute([':id' => $id]);
    sendResponse(200, ['id' => $id], 'Barang berhasil dihapus');
}
