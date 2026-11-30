<?php
/**
 * REST API Entry Point & Health Check
 * PT ANEKA MITRA SEJAHTERA - SISTEM RANTAI DISTRIBUSI & DOKUMEN TERPADU
 */

require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/config/database.php';

$database = new Database();
$db = $database->getConnection();
$dbStatus = $db ? 'Connected (MySQL Localhost)' : 'Disconnected (MySQL belum jalan/tidak ditemukan)';

sendResponse(200, [
    'app' => 'PT ANEKA MITRA SEJAHTERA - REST API PHP & MySQL',
    'version' => '1.0.0',
    'database_status' => $dbStatus,
    'database_name' => $database->getDbName(),
    'host' => $database->getHost(),
    'endpoints' => [
        'GET  /api/test_connection.php' => 'Cek koneksi database MySQL localhost',
        'GET  /api/sync.php'            => 'Ambil seluruh data database dalam satu payload',
        'GET  /api/company_settings.php'=> 'Ambil profil perusahaan & rekening bank',
        'POST /api/company_settings.php'=> 'Simpan profil perusahaan & rekening bank',
        'GET  /api/auth.php'            => 'Daftar user sistem',
        'POST /api/auth.php'            => 'Login autentikasi user',
        'GET  /api/customers.php'       => 'Daftar master customer',
        'POST /api/customers.php'       => 'Tambah customer baru',
        'PUT  /api/customers.php'       => 'Edit data customer',
        'DELETE /api/customers.php'     => 'Hapus data customer',
        'GET  /api/vendors.php'         => 'Daftar master vendor / supplier',
        'POST /api/vendors.php'         => 'Tambah vendor baru',
        'GET  /api/products.php'        => 'Daftar master produk & stok saat ini',
        'POST /api/products.php'        => 'Tambah master produk',
        'GET  /api/drivers.php'         => 'Daftar supir / driver',
        'GET  /api/vehicles.php'        => 'Daftar armada kendaraan',
        'GET  /api/units.php'           => 'Daftar satuan barang',
        'GET  /api/po_customers.php'    => 'Daftar PO Customer & rincian item',
        'POST /api/po_customers.php'    => 'Buat PO Customer baru',
        'GET  /api/po_vendors.php'      => 'Daftar PO Vendor & rincian item',
        'POST /api/po_vendors.php'      => 'Buat PO Vendor baru',
        'GET  /api/goods_receipts.php'  => 'Daftar TTB / Penerimaan Barang (auto tambah stok)',
        'POST /api/goods_receipts.php'  => 'Buat TTB Penerimaan Barang',
        'GET  /api/delivery_notes.php'  => 'Daftar Surat Jalan (auto potong stok gudang)',
        'POST /api/delivery_notes.php'  => 'Buat Surat Jalan pengiriman',
        'GET  /api/invoices.php'        => 'Daftar Faktur Penjualan / Invoice & status bayar',
        'POST /api/invoices.php'        => 'Buat Faktur Penjualan / Invoice',
        'PUT  /api/invoices.php'        => 'Update status pembayaran invoice (Lunas/dll)',
        'GET  /api/stock_movements.php' => 'Riwayat mutasi & kartu stok',
        'GET  /api/activities.php'      => 'Audit trail log aktivitas sistem'
    ]
], 'API PT AMS is active');
