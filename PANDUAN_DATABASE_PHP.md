# Panduan Setup Database MySQL Localhost & REST API PHP
**PT Aneka Mitra Sejahtera - Sistem Rantai Distribusi & Dokumen Terpadu**

Dokumen ini berisi panduan lengkap untuk menjalankan sistem dengan **Database MySQL Localhost** dan **Source Code Backend REST API PHP**.

---

## 📁 Struktur File Backend & Database

```
├── database.sql                  <- Skema & Data Awal MySQL (Import ke phpMyAdmin)
├── api/
│   ├── config/
│   │   ├── database.php          <- Konfigurasi Koneksi PDO MySQL Localhost
│   │   └── cors.php              <- Pengaturan Header CORS & Response JSON
│   ├── index.php                 <- Router & Dokumentasi Endpoint API
│   ├── test_connection.php       <- Cek Status Koneksi MySQL
│   ├── sync.php                  <- Endpoint Sinkronisasi Full Database (1 Payload)
│   ├── auth.php                  <- Autentikasi User & Hak Akses
│   ├── company_settings.php      <- Profil Perusahaan, Kop Surat & Rekening Bank
│   ├── customers.php             <- Master Customer (CRUD)
│   ├── vendors.php               <- Master Vendor/Supplier (CRUD)
│   ├── products.php              <- Master Barang & Stok (CRUD)
│   ├── units.php                 <- Master Satuan Barang
│   ├── drivers.php               <- Master Driver/Supir (CRUD)
│   ├── vehicles.php              <- Master Armada Kendaraan (CRUD)
│   ├── po_customers.php          <- Transaksi PO Customer & Item
│   ├── po_vendors.php            <- Transaksi PO Vendor & Item
│   ├── goods_receipts.php        <- Transaksi TTB Penerimaan Barang (+ Auto Tambah Stok)
│   ├── delivery_notes.php        <- Transaksi Surat Jalan Pengiriman (- Auto Kurang Stok)
│   ├── invoices.php              <- Transaksi Faktur Tagihan / Invoice & Status Bayar
│   ├── stock_movements.php       <- Riwayat Mutasi & Kartu Stok Barang
│   └── activities.php            <- Audit Trail / Log Aktivitas Sistem
```

---

## 🚀 Langkah 1: Import Database ke MySQL Localhost (phpMyAdmin)

1. Buka aplikasi **XAMPP** atau **Laragon**, lalu aktifkan modul **Apache** dan **MySQL**.
2. Buka browser dan akses phpMyAdmin di:
   ```
   http://localhost/phpmyadmin
   ```
3. Buat database baru bernama `ams_db` (atau langsung klik menu **Import**).
4. Klik tab **Import** di bagian atas.
5. Klik tombol **Choose File / Pilih File**, lalu pilih file:
   ```
   database.sql
   ```
6. Klik tombol **Import / Kirim** di bagian bawah.
7. Semua 15 tabel beserta data awal master data & transaksi contoh akan otomatis terbentuk dan terisi dengan lengkap!

---

## 💻 Langkah 2: Menjalankan Backend PHP

Anda dapat menjalankan backend PHP melalui salah satu dari 2 cara berikut:

### Opsi A: Menggunakan PHP Built-in Server (Sangat Praktis & Cepat)
1. Buka terminal (CMD / PowerShell / Git Bash) di folder proyek ini.
2. Jalankan perintah:
   ```bash
   php -S localhost:8000
   ```
3. API PHP Anda sudah langsung aktif di `http://localhost:8000/api`!

---

### Opsi B: Menggunakan XAMPP (htdocs)
1. Salin folder proyek atau buat symlink ke folder `C:/xampp/htdocs/`.
   - Contoh path folder: `C:/xampp/htdocs/PT-Aneka-Mitra-Sejahtera---Sistem-Rantai-Distribusi-&-Dokumen-Terpadu/`
2. Endpoint API Anda dapat diakses di:
   ```
   http://localhost/PT-Aneka-Mitra-Sejahtera---Sistem-Rantai-Distribusi-&-Dokumen-Terpadu/api
   ```
   atau jika folder dinamai `ams_api`:
   ```
   http://localhost/ams_api
   ```

---

## ⚙️ Langkah 3: Konfigurasi Koneksi Database (Jika Dibutuhkan)

Konfigurasi koneksi MySQL berada di file:
`api/config/database.php`

Nilai default yang sudah diset:
- **Host**: `localhost`
- **Database Name**: `ams_db`
- **Username**: `root`
- **Password**: `""` (kosong, standar bawaan XAMPP & Laragon)
- **Port**: `3306`

Jika MySQL Anda menggunakan password root, ubah baris `$password = "";` menjadi password Anda.

---

## 🌐 Langkah 4: Menjalankan Aplikasi Frontend

1. Buka terminal di folder proyek dan jalankan:
   ```bash
   npm run dev
   ```
2. Buka browser di `http://localhost:5173`.
3. Buka menu **Pengaturan**:
   - Status koneksi akan otomatis terdeteksi **"Terhubung (MySQL Aktif)"**.
   - Anda dapat menekan tombol **"Test Koneksi MySQL"** atau **"Sinkronkan Data dari MySQL"**.

---

## 🔐 Akun Login Default Sistem

| Role / Jabatan | Username | Password | Email |
|---|---|---|---|
| **Super Admin & Direksi** | `admin` | `admin123` | `pramono@anekamitrasejahtera.co.id` |
| **Kepala Gudang & Logistik** | `gudang` | `gudang123` | `gudang@anekamitrasejahtera.co.id` |
| **Finance & Accounting** | `finance` | `finance123` | `finance@anekamitrasejahtera.co.id` |
| **Sales & Procurement** | `sales` | `sales123` | `sales@anekamitrasejahtera.co.id` |

---

## 📋 Fitur Otomatisasi Terintegrasi PHP & MySQL

1. **Auto Stock Addition pada TTB**:
   Saat membuat Tanda Terima Barang (TTB), stok barang di tabel `products` otomatis bertambah dan riwayat mutasi otomatis tercatat di `stock_movements`.
2. **Auto Stock Deduction pada Surat Jalan**:
   Saat membuat Surat Jalan, stok barang di tabel `products` otomatis terpotong dan mutasi keluar tercatat di `stock_movements`.
3. **Chain Tracking**:
   Relasi otomatis dari PO Customer $\rightarrow$ PO Vendor $\rightarrow$ TTB $\rightarrow$ Surat Jalan $\rightarrow$ Invoice.
4. **Smart Dual-Mode (Online/Offline)**:
   Jika server PHP/MySQL aktif, data langsung tersimpan di database MySQL. Jika server lokal belum dinyalakan, aplikasi tetap berjalan lancar menggunakan LocalStorage browser tanpa error.
