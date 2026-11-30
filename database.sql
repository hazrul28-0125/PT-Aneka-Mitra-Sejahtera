-- =========================================================================
-- DATABASE: ams_db
-- SISTEM RANTAI DISTRIBUSI & DOKUMEN TERPADU - PT ANEKA MITRA SEJAHTERA
-- Database Server: MySQL / MariaDB (Localhost - XAMPP / Laragon / Native)
-- =========================================================================

CREATE DATABASE IF NOT EXISTS `ams_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `ams_db`;

SET FOREIGN_KEY_CHECKS = 0;

-- -------------------------------------------------------------------------
-- 1. TABLE: company_settings
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `company_settings`;
CREATE TABLE `company_settings` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `nama_perusahaan` VARCHAR(255) NOT NULL DEFAULT 'PT ANEKA MITRA SEJAHTERA',
  `nama_singkat` VARCHAR(50) NOT NULL DEFAULT 'AMS',
  `tagline` VARCHAR(255) DEFAULT 'Packaging Supplier & Distribution Service',
  `alamat` TEXT,
  `kota` VARCHAR(255) DEFAULT 'Pamulang - Tangerang Selatan Banten 15416',
  `kode_pos` VARCHAR(20) DEFAULT '15416',
  `telepon` VARCHAR(100) DEFAULT '08811680043 (hunting)',
  `email` VARCHAR(255) DEFAULT 'ptanekamitrasejahtera@gmail.com; ptanekamitras@gmail.com',
  `website` VARCHAR(255) DEFAULT 'www.anekamitrasejahtera.co.id',
  `npwp` VARCHAR(100) DEFAULT '01.892.435.8-413.000',
  `salesman` VARCHAR(100) DEFAULT 'Antonius Suparno',
  `penandatangan_invoice` VARCHAR(100) DEFAULT 'Afiifah',
  `direktur` VARCHAR(100) DEFAULT 'H. Ir. Pramono Adhi, M.T.',
  `manajer_operasional` VARCHAR(100) DEFAULT 'Rendra Kurniawan, S.T.',
  `bagian_gudang` VARCHAR(100) DEFAULT 'Supriyadi',
  `ppn_persen_default` DECIMAL(5,2) DEFAULT 11.00,
  `logo_url` VARCHAR(255) DEFAULT '/logo-ams.svg',
  `logo_scale` INT DEFAULT 100,
  `rekening_bank_json` TEXT,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `company_settings` (`id`, `nama_perusahaan`, `nama_singkat`, `tagline`, `alamat`, `kota`, `kode_pos`, `telepon`, `email`, `website`, `npwp`, `salesman`, `penandatangan_invoice`, `direktur`, `manajer_operasional`, `bagian_gudang`, `ppn_persen_default`, `logo_url`, `logo_scale`, `rekening_bank_json`) VALUES
(1, 'PT ANEKA MITRA SEJAHTERA', 'AMS', 'Packaging Supplier & Distribution Service', 'Jl. Mangga 1 No. 18 Pondok Benda', 'Pamulang - Tangerang Selatan Banten 15416', '15416', '08811680043 (hunting)', 'ptanekamitrasejahtera@gmail.com; ptanekamitras@gmail.com', 'www.anekamitrasejahtera.co.id', '01.892.435.8-413.000', 'Antonius Suparno', 'Afiifah', 'H. Ir. Pramono Adhi, M.T.', 'Rendra Kurniawan, S.T.', 'Supriyadi', 11.00, '/logo-ams.svg', 100, '[{"bank":"Bank BTN Cab. Pamulang 2","noRekening":"003.040.130.0000.227","atasNama":"PT Aneka Mitra Sejahtera"},{"bank":"BCA (Bank Central Asia)","noRekening":"7820-1129-33","atasNama":"PT ANEKA MITRA SEJAHTERA"},{"bank":"Bank Mandiri","noRekening":"156-00-1928374-1","atasNama":"PT ANEKA MITRA SEJAHTERA"}]');

-- -------------------------------------------------------------------------
-- 2. TABLE: users
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` VARCHAR(50) PRIMARY KEY,
  `username` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL DEFAULT 'password',
  `nama` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150),
  `role` ENUM('admin', 'gudang', 'finance', 'sales_logistik') NOT NULL DEFAULT 'admin',
  `role_label` VARCHAR(100),
  `jabatan` VARCHAR(100),
  `departemen` VARCHAR(100),
  `initials` VARCHAR(10),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `users` (`id`, `username`, `password`, `nama`, `email`, `role`, `role_label`, `jabatan`, `departemen`, `initials`) VALUES
('usr-1', 'admin', 'admin123', 'H. Ir. Pramono Adhi, M.T.', 'pramono@anekamitrasejahtera.co.id', 'admin', 'Super Admin & Direksi', 'Direktur Utama', 'Direksi', 'PA'),
('usr-2', 'gudang', 'gudang123', 'Supriyadi', 'gudang@anekamitrasejahtera.co.id', 'gudang', 'Kepala Gudang & Logistik', 'Kepala Gudang', 'Gudang & Logistik', 'SP'),
('usr-3', 'finance', 'finance123', 'Afiifah', 'finance@anekamitrasejahtera.co.id', 'finance', 'Finance & Accounting', 'Staff Keuangan & Faktur', 'Keuangan & Pajak', 'AF'),
('usr-4', 'sales', 'sales123', 'Antonius Suparno', 'sales@anekamitrasejahtera.co.id', 'sales_logistik', 'Sales & Procurement', 'Senior Sales & Account Manager', 'Pemasaran & Pengadaan', 'AS');

-- -------------------------------------------------------------------------
-- 3. TABLE: units (Satuan Barang)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `units`;
CREATE TABLE `units` (
  `id` VARCHAR(50) PRIMARY KEY,
  `kode_satuan` VARCHAR(20) NOT NULL UNIQUE,
  `nama_satuan` VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `units` (`id`, `kode_satuan`, `nama_satuan`) VALUES
('unit-1', 'PCS', 'Pieces / Buah'),
('unit-2', 'BOX', 'Box / Kotak'),
('unit-3', 'IKAT', 'Ikat / Bendel'),
('unit-4', 'PACK', 'Pack'),
('unit-5', 'ROLL', 'Roll'),
('unit-6', 'SET', 'Set');

-- -------------------------------------------------------------------------
-- 4. TABLE: customers
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `customers`;
CREATE TABLE `customers` (
  `id` VARCHAR(50) PRIMARY KEY,
  `kode_customer` VARCHAR(50) NOT NULL UNIQUE,
  `nama_customer` VARCHAR(255) NOT NULL,
  `alamat` TEXT,
  `kota` VARCHAR(150),
  `telepon` VARCHAR(100),
  `email` VARCHAR(150),
  `kontak_person` VARCHAR(150),
  `npwp` VARCHAR(100),
  `termin_default` VARCHAR(50) DEFAULT 'tempo_14_hari',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `customers` (`id`, `kode_customer`, `nama_customer`, `alamat`, `kota`, `telepon`, `email`, `kontak_person`, `npwp`, `termin_default`) VALUES
('cust-1', 'RTF', 'PT Raja Top Food', 'Millennium Raya Blok I2 No.1, Kaw. Industri Millennium, Peusar', 'Panongan - Tangerang, Banten 15720', '(021) 596-8812', 'purchasing@rajatopfood.com', 'Ibu Ratna Susilowati (Procurement)', '01.345.678.9-003.000', 'tempo_14_hari'),
('cust-2', 'ICBP', 'PT Indofood CBP Sukses Makmur Tbk', 'Jl. Raya Cibitung KM. 49.5', 'Bekasi, Jawa Barat', '(021) 8832-1100', 'procurement.cbt@icbp.indofood.co.id', 'Bpk. Hendra Gunawan', '01.001.234.5-092.000', 'tempo_30_hari'),
('cust-3', 'ABC', 'PT ABC Central Food Industries', 'Jl. Daan Mogot KM. 19, Batuceper', 'Tangerang, Banten', '(021) 540-2390', 'supplychain@abcfood.co.id', 'Ibu Diana Fransiska', '01.222.333.4-416.000', 'tempo_14_hari'),
('cust-4', 'MYR', 'PT Mayora Indah Tbk', 'Jl. Telesonic, Jatake', 'Tangerang, Banten', '(021) 590-1288', 'purchasing@mayora.co.id', 'Bpk. Arif Wibowo', '01.333.444.5-418.000', 'tempo_45_hari');

-- -------------------------------------------------------------------------
-- 5. TABLE: vendors
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `vendors`;
CREATE TABLE `vendors` (
  `id` VARCHAR(50) PRIMARY KEY,
  `kode_vendor` VARCHAR(50) NOT NULL UNIQUE,
  `nama_vendor` VARCHAR(255) NOT NULL,
  `alamat` TEXT,
  `kota` VARCHAR(150),
  `telepon` VARCHAR(100),
  `email` VARCHAR(150),
  `kontak_person` VARCHAR(150),
  `rekening_bank` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `vendors` (`id`, `kode_vendor`, `nama_vendor`, `alamat`, `kota`, `telepon`, `email`, `kontak_person`, `rekening_bank`) VALUES
('vend-1', 'CMI', 'PT CAKRAWALA MEGA INDAH', 'Jl. Raya Serang KM. 76', 'Serang - Banten', '(0254) 892-9266', 'sales.packaging@cmi-sinarmas.com', 'Bpk. Benny Setiawan', 'BCA 001-928-1188 a.n PT Cakrawala Mega Indah'),
('vend-2', 'FSW', 'PT Fajar Surya Wisesa Tbk', 'Jl. Raya Cibitung No. 4, Pangkalan VI', 'Bekasi, Jawa Barat', '(021) 890-0330', 'order@fajarpaper.com', 'Ibu Maya Hartono', 'Mandiri 125-00-9871122 a.n PT Fajar Surya Wisesa'),
('vend-3', 'PND', 'PT Pindo Deli Pulp & Paper Mills', 'Jl. Prof. Dr. Ir. Sutami No. 88, Telukjambe', 'Karawang, Jawa Barat', '(0267) 402-123', 'marketing@pindodeli.co.id', 'Bpk. Dedy Prasetyo', 'BCA 198-332-9011 a.n PT Pindo Deli'),
('vend-4', 'GPL', 'PT Garuda Polychem Lestari', 'Kawasan Industri Delta Silicon 3, Lippo Cikarang', 'Bekasi, Jawa Barat', '(021) 899-7721', 'commercial@garudapolychem.co.id', 'Bpk. Tommy Sugandi', 'BNI 029-384-7712 a.n PT Garuda Polychem');

-- -------------------------------------------------------------------------
-- 6. TABLE: products (Master Barang)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` VARCHAR(50) PRIMARY KEY,
  `kode_barang` VARCHAR(50) NOT NULL UNIQUE,
  `nama_barang` VARCHAR(255) NOT NULL,
  `spesifikasi` TEXT,
  `satuan` VARCHAR(20) DEFAULT 'PCS',
  `stok_awal` INT DEFAULT 0,
  `stok_saat_ini` INT DEFAULT 0,
  `stok_minimum` INT DEFAULT 0,
  `harga_beli_default` DECIMAL(15,2) DEFAULT 0.00,
  `harga_jual_default` DECIMAL(15,2) DEFAULT 0.00,
  `kategori` VARCHAR(100) DEFAULT 'Karton Box',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `products` (`id`, `kode_barang`, `nama_barang`, `spesifikasi`, `satuan`, `stok_awal`, `stok_saat_ini`, `stok_minimum`, `harga_beli_default`, `harga_jual_default`, `kategori`) VALUES
('prod-1', 'BRG-BOX-MED', 'Box Medium', '350 x 250 x 200 mm | K125/M125/K125 B/Flute Single Wall | Cetak 2 Warna', 'PCS', 5000, 7560, 2000, 4883.00, 6771.00, 'Karton Box'),
('prod-2', 'BRG-BOX-SML', 'Box Small', '200 x 150 x 120 mm | K125/M125 B/Flute | Polos Kraft Coklat', 'PCS', 3000, 4500, 1500, 3100.00, 4200.00, 'Karton Box'),
('prod-3', 'BRG-BOX-MST', 'Box Master Large', '600 x 400 x 400 mm | K150/M150x2/K150 CB/Flute Double Wall Heavy Duty', 'PCS', 1200, 2800, 500, 10800.00, 14500.00, 'Karton Box'),
('prod-4', 'BRG-BOT-250', 'Botol PET 250ml Clear', 'Diameter 52mm, Neck 28mm Short, Berat 14.5gr Food Grade Virgin PET', 'PCS', 15000, 28400, 5000, 980.00, 1450.00, 'Botol & Kemasan Plastik'),
('prod-5', 'BRG-LBL-RTF', 'Label Glossy RTF Roll', 'Chromo 80gsm + Vernish UV Glossy, Roll Core 3 inch, 1000 pcs/roll', 'ROLL', 50, 145, 20, 145000.00, 195000.00, 'Stiker & Label');

-- -------------------------------------------------------------------------
-- 7. TABLE: drivers (Driver & Armada)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `drivers`;
CREATE TABLE `drivers` (
  `id` VARCHAR(50) PRIMARY KEY,
  `nama_driver` VARCHAR(150) NOT NULL,
  `telepon` VARCHAR(100),
  `no_sim` VARCHAR(100),
  `status` ENUM('Tersedia', 'Bertugas', 'Libur') DEFAULT 'Tersedia',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `drivers` (`id`, `nama_driver`, `telepon`, `no_sim`, `status`) VALUES
('drv-1', 'Budi Santoso', '0812-9988-7711', 'BII-9182-3847-11', 'Tersedia'),
('drv-2', 'Ahmad Fauzi', '0813-7766-5544', 'BII-8821-4920-22', 'Bertugas'),
('drv-3', 'Hendra Wijaya', '0856-1122-3344', 'BII-7731-9021-33', 'Tersedia');

-- -------------------------------------------------------------------------
-- 8. TABLE: vehicles (Armada Truk / Mobil)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `vehicles`;
CREATE TABLE `vehicles` (
  `id` VARCHAR(50) PRIMARY KEY,
  `tipe_kendaraan` VARCHAR(150) NOT NULL,
  `no_polisi` VARCHAR(50) NOT NULL UNIQUE,
  `kapasitas_kg` INT DEFAULT 0,
  `status` ENUM('Tersedia', 'Digunakan', 'Servis') DEFAULT 'Tersedia',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `vehicles` (`id`, `tipe_kendaraan`, `no_polisi`, `kapasitas_kg`, `status`) VALUES
('veh-1', 'Isuzu Giga Box FVR 240', 'B 9482 TXR', 10000, 'Tersedia'),
('veh-2', 'Mitsubishi Fuso Canter FE 74 HD Box', 'B 9123 SJA', 5000, 'Digunakan'),
('veh-3', 'Daihatsu Gran Max Blind Van 1.3', 'B 9871 UPO', 1200, 'Tersedia');

-- -------------------------------------------------------------------------
-- 9. TABLE: po_customers (Purchase Order dari Customer)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `po_customers`;
CREATE TABLE `po_customers` (
  `id` VARCHAR(50) PRIMARY KEY,
  `nomor_po` VARCHAR(100) NOT NULL,
  `nomor_referensi` VARCHAR(100) NOT NULL UNIQUE,
  `customer_id` VARCHAR(50) NOT NULL,
  `customer_name` VARCHAR(255) NOT NULL,
  `customer_address` TEXT,
  `tanggal_po` DATE NOT NULL,
  `termin_pembayaran` VARCHAR(50) DEFAULT 'tempo_30_hari',
  `rencana_pengiriman` DATE,
  `subtotal` DECIMAL(15,2) DEFAULT 0.00,
  `diskon_total` DECIMAL(15,2) DEFAULT 0.00,
  `ppn_persen` DECIMAL(5,2) DEFAULT 11.00,
  `ppn_nominal` DECIMAL(15,2) DEFAULT 0.00,
  `ongkos_kirim` DECIMAL(15,2) DEFAULT 0.00,
  `grand_total` DECIMAL(15,2) DEFAULT 0.00,
  `catatan` TEXT,
  `status` VARCHAR(50) DEFAULT 'draft',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_cust_po` (`customer_id`),
  INDEX `idx_status_po` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `po_customers` (`id`, `nomor_po`, `nomor_referensi`, `customer_id`, `customer_name`, `customer_address`, `tanggal_po`, `termin_pembayaran`, `rencana_pengiriman`, `subtotal`, `diskon_total`, `ppn_persen`, `ppn_nominal`, `ongkos_kirim`, `grand_total`, `catatan`, `status`, `created_at`) VALUES
('poc-1', 'PO-AMS/2026/08-001', 'PO-2026/08-00033', 'cust-1', 'PT Raja Top Food', 'Jl. Rawa Gelam IV No. 12, Kawasan Industri Pulogadung, Jakarta Timur', '2026-08-12', 'tempo_30_hari', '2026-08-25', 67710000.00, 0.00, 11.00, 7448100.00, 0.00, 75158100.00, 'Pengiriman bertahap sesuai kesiapan gudang RTF.', 'selesai', '2026-08-12 08:30:00'),
('poc-2', 'PO-AMS/2026/08-002', 'PO-ICBP/PKG-2608/049', 'cust-2', 'PT Indofood CBP Sukses Makmur Tbk', 'Jl. Raya Cibitung KM. 49.5, Bekasi, Jawa Barat', '2026-08-20', 'tempo_45_hari', '2026-09-02', 90740000.00, 1260000.00, 11.00, 9981400.00, 500000.00, 101221400.00, 'Pengiriman langsung ke Plant Cibitung Gate 3.', 'menunggu_barang', '2026-08-20 09:15:00'),
('poc-3', 'PO-AMS/2026/08-003', 'PO-MYR/LOG-2026-88', 'cust-4', 'PT Mayora Indah Tbk', 'Jl. Telesonic, Jatake, Tangerang', '2026-08-27', 'tempo_30_hari', '2026-09-08', 72500000.00, 0.00, 11.00, 7975000.00, 750000.00, 81225000.00, 'PO baru masuk, siap dibuatkan PO Vendor ke FSW.', 'draft', '2026-08-27 14:20:00');

-- -------------------------------------------------------------------------
-- 10. TABLE: po_customer_items
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `po_customer_items`;
CREATE TABLE `po_customer_items` (
  `id` VARCHAR(50) PRIMARY KEY,
  `po_customer_id` VARCHAR(50) NOT NULL,
  `product_id` VARCHAR(50) NOT NULL,
  `kode_barang` VARCHAR(50),
  `nama_barang` VARCHAR(255),
  `spesifikasi` TEXT,
  `satuan` VARCHAR(20) DEFAULT 'PCS',
  `qty` INT NOT NULL DEFAULT 0,
  `harga` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `diskon_persen` DECIMAL(5,2) DEFAULT 0.00,
  `jumlah` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `keterangan` TEXT,
  INDEX `idx_poci_poid` (`po_customer_id`),
  FOREIGN KEY (`po_customer_id`) REFERENCES `po_customers`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `po_customer_items` (`id`, `po_customer_id`, `product_id`, `kode_barang`, `nama_barang`, `spesifikasi`, `satuan`, `qty`, `harga`, `diskon_persen`, `jumlah`, `keterangan`) VALUES
('poci-1', 'poc-1', 'prod-1', 'BRG-BOX-MED', 'Box Medium', '350 x 250 x 200 mm | K125/M125/K125 B/Flute Single Wall', 'PCS', 10000, 6771.00, 0.00, 67710000.00, 'Kemasan Kerupuk Premium RTF 200gr'),
('poci-2', 'poc-2', 'prod-2', 'BRG-BOX-SML', 'Box Small', '200 x 150 x 120 mm | K125/M125 B/Flute', 'PCS', 15000, 4200.00, 2.00, 61740000.00, 'Karton Inner Seasoning Pack'),
('poci-3', 'poc-2', 'prod-4', 'BRG-BOT-250', 'Botol PET 250ml Clear', 'Neck 28mm Short, Berat 14.5gr Food Grade', 'PCS', 20000, 1450.00, 0.00, 29000000.00, 'Botol Kecap Manis Refill'),
('poci-4', 'poc-3', 'prod-3', 'BRG-BOX-MST', 'Box Master Large', '600 x 400 x 400 mm | Double Wall Heavy Duty', 'PCS', 5000, 14500.00, 0.00, 72500000.00, NULL);

-- -------------------------------------------------------------------------
-- 11. TABLE: po_vendors (Purchase Order ke Supplier / Vendor)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `po_vendors`;
CREATE TABLE `po_vendors` (
  `id` VARCHAR(50) PRIMARY KEY,
  `nomor_po_vendor` VARCHAR(100) NOT NULL UNIQUE,
  `po_customer_id` VARCHAR(50),
  `po_customer_nomor_ref` VARCHAR(100),
  `customer_id` VARCHAR(50),
  `customer_name` VARCHAR(255),
  `vendor_id` VARCHAR(50) NOT NULL,
  `vendor_name` VARCHAR(255) NOT NULL,
  `vendor_address` TEXT,
  `tanggal_po` DATE NOT NULL,
  `rdd` DATE,
  `subtotal` DECIMAL(15,2) DEFAULT 0.00,
  `ppn_nominal` DECIMAL(15,2) DEFAULT 0.00,
  `grand_total` DECIMAL(15,2) DEFAULT 0.00,
  `termin` VARCHAR(50) DEFAULT 'tempo_30_hari',
  `catatan` TEXT,
  `status` VARCHAR(50) DEFAULT 'Menunggu Pengiriman',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_pov_vendor` (`vendor_id`),
  INDEX `idx_pov_poc` (`po_customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `po_vendors` (`id`, `nomor_po_vendor`, `po_customer_id`, `po_customer_nomor_ref`, `customer_id`, `customer_name`, `vendor_id`, `vendor_name`, `vendor_address`, `tanggal_po`, `rdd`, `subtotal`, `ppn_nominal`, `grand_total`, `termin`, `catatan`, `status`, `created_at`) VALUES
('pov-1', 'AMS/RTF-2608001', 'poc-1', 'PO-2026/08-00033', 'cust-1', 'PT Raja Top Food', 'vend-1', 'PT Cakrawala Mega Indah', 'Plaza BII Menara 2 Lt. 15, Jl. Thamrin, Jakarta Pusat', '2026-08-13', '2026-08-18', 48830000.00, 5371300.00, 54201300.00, 'tempo_30_hari', 'Kirim bertahap ke gudang AMS Cikarang. Hubungi Bpk Supriyadi.', 'Sebagian Diterima', '2026-08-13 10:00:00'),
('pov-2', 'AMS/ICBP-2608002', 'poc-2', 'PO-ICBP/PKG-2608/049', 'cust-2', 'PT Indofood CBP Sukses Makmur Tbk', 'vend-2', 'PT Fajar Surya Wisesa Tbk', 'Jl. Raya Cibitung No. 4, Bekasi', '2026-08-21', '2026-08-29', 46500000.00, 5115000.00, 51615000.00, 'tempo_14_hari', 'Mohon konfirmasi kesiapan armada 1 hari sebelum RDD.', 'Menunggu Pengiriman', '2026-08-21 11:30:00');

-- -------------------------------------------------------------------------
-- 12. TABLE: po_vendor_items
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `po_vendor_items`;
CREATE TABLE `po_vendor_items` (
  `id` VARCHAR(50) PRIMARY KEY,
  `po_vendor_id` VARCHAR(50) NOT NULL,
  `product_id` VARCHAR(50) NOT NULL,
  `kode_barang` VARCHAR(50),
  `nama_barang` VARCHAR(255),
  `spesifikasi` TEXT,
  `satuan` VARCHAR(20) DEFAULT 'PCS',
  `qty` INT NOT NULL DEFAULT 0,
  `harga_beli` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `jumlah` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `keterangan` TEXT,
  INDEX `idx_povi_poid` (`po_vendor_id`),
  FOREIGN KEY (`po_vendor_id`) REFERENCES `po_vendors`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `po_vendor_items` (`id`, `po_vendor_id`, `product_id`, `kode_barang`, `nama_barang`, `spesifikasi`, `satuan`, `qty`, `harga_beli`, `jumlah`, `keterangan`) VALUES
('povi-1', 'pov-1', 'prod-1', 'BRG-BOX-MED', 'Box Medium', '350 x 250 x 200 mm | K125/M125/K125 B/Flute Single Wall', 'PCS', 10000, 4883.00, 48830000.00, 'Pesanan untuk PT Raja Top Food (PO-2026/08-00033)'),
('povi-2', 'pov-2', 'prod-2', 'BRG-BOX-SML', 'Box Small', '200 x 150 x 120 mm | K125/M125 B/Flute', 'PCS', 15000, 3100.00, 46500000.00, NULL);

-- -------------------------------------------------------------------------
-- 13. TABLE: goods_receipts (TTB / Penerimaan Barang)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `goods_receipts`;
CREATE TABLE `goods_receipts` (
  `id` VARCHAR(50) PRIMARY KEY,
  `nomor_ttb` VARCHAR(100) NOT NULL UNIQUE,
  `po_vendor_id` VARCHAR(50) NOT NULL,
  `nomor_po_vendor` VARCHAR(100) NOT NULL,
  `po_customer_id` VARCHAR(50),
  `po_customer_nomor_ref` VARCHAR(100),
  `vendor_id` VARCHAR(50) NOT NULL,
  `vendor_name` VARCHAR(255) NOT NULL,
  `tanggal_penerimaan` DATE NOT NULL,
  `penerima` VARCHAR(100) NOT NULL,
  `gudang_tujuan` VARCHAR(255) NOT NULL,
  `status` VARCHAR(50) DEFAULT 'Diterima',
  `nomor_surat_jalan_vendor` VARCHAR(100),
  `driver` VARCHAR(100),
  `ekspedisi` VARCHAR(150),
  `nopol` VARCHAR(50),
  `pengirim_nama` VARCHAR(100),
  `catatan` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_ttb_pov` (`po_vendor_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `goods_receipts` (`id`, `nomor_ttb`, `po_vendor_id`, `nomor_po_vendor`, `po_customer_id`, `po_customer_nomor_ref`, `vendor_id`, `vendor_name`, `tanggal_penerimaan`, `penerima`, `gudang_tujuan`, `status`, `nomor_surat_jalan_vendor`, `driver`, `ekspedisi`, `nopol`, `pengirim_nama`, `catatan`, `created_at`) VALUES
('ttb-1', 'TTB/CMI-2608014', 'pov-1', 'AMS/RTF-2608001', 'poc-1', 'PO-2026/08-00033', 'vend-1', 'PT CAKRAWALA MEGA INDAH', '2026-08-22', 'Opie', 'Gudang Utama AMS - Cikarang Blok B2', 'Diterima', '64834', 'Udin', 'Indah Berlian Utama', 'BE 8275 AUE', 'Supriyadi', 'Penerimaan tahap 1: 2.560 PCS Box Medium. Kondisi baik dan sudah dicek QC.', '2026-08-22 13:45:00');

-- -------------------------------------------------------------------------
-- 14. TABLE: goods_receipt_items
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `goods_receipt_items`;
CREATE TABLE `goods_receipt_items` (
  `id` VARCHAR(50) PRIMARY KEY,
  `goods_receipt_id` VARCHAR(50) NOT NULL,
  `product_id` VARCHAR(50) NOT NULL,
  `kode_barang` VARCHAR(50),
  `nama_barang` VARCHAR(255),
  `satuan` VARCHAR(20) DEFAULT 'PCS',
  `qty_po` INT DEFAULT 0,
  `qty_diterima` INT NOT NULL DEFAULT 0,
  `kondisi` VARCHAR(50) DEFAULT 'Baik',
  `keterangan_packaging` TEXT,
  INDEX `idx_ttbi_ttbid` (`goods_receipt_id`),
  FOREIGN KEY (`goods_receipt_id`) REFERENCES `goods_receipts`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `goods_receipt_items` (`id`, `goods_receipt_id`, `product_id`, `kode_barang`, `nama_barang`, `satuan`, `qty_po`, `qty_diterima`, `kondisi`, `keterangan_packaging`) VALUES
('ttbi-1', 'ttb-1', 'prod-1', 'BRG-BOX-MED', 'Box Medium', 'PCS', 10000, 2560, 'Baik', '256 ikat @10pcs');

-- -------------------------------------------------------------------------
-- 15. TABLE: delivery_notes (Surat Jalan)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `delivery_notes`;
CREATE TABLE `delivery_notes` (
  `id` VARCHAR(50) PRIMARY KEY,
  `nomor_surat_jalan` VARCHAR(100) NOT NULL UNIQUE,
  `po_customer_id` VARCHAR(50) NOT NULL,
  `po_customer_nomor_ref` VARCHAR(100) NOT NULL,
  `customer_id` VARCHAR(50) NOT NULL,
  `customer_name` VARCHAR(255) NOT NULL,
  `alamat_tujuan` TEXT NOT NULL,
  `tanggal_kirim` DATE NOT NULL,
  `termin_pembayaran` VARCHAR(50) DEFAULT 'tempo_30_hari',
  `driver_id` VARCHAR(50),
  `nama_driver` VARCHAR(150),
  `telepon_driver` VARCHAR(100),
  `kendaraan_id` VARCHAR(50),
  `tipe_kendaraan` VARCHAR(150),
  `no_polisi` VARCHAR(50),
  `status` VARCHAR(50) DEFAULT 'Diproses',
  `penerima_customer` VARCHAR(150),
  `tanggal_diterima_customer` DATE,
  `catatan` TEXT,
  `invoice_id` VARCHAR(50),
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_sj_poc` (`po_customer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `delivery_notes` (`id`, `nomor_surat_jalan`, `po_customer_id`, `po_customer_nomor_ref`, `customer_id`, `customer_name`, `alamat_tujuan`, `tanggal_kirim`, `termin_pembayaran`, `driver_id`, `nama_driver`, `telepon_driver`, `kendaraan_id`, `tipe_kendaraan`, `no_polisi`, `status`, `penerima_customer`, `tanggal_diterima_customer`, `catatan`, `invoice_id`, `created_at`) VALUES
('sj-1', 'SJ-AMS/26080003-RTF', 'poc-1', 'PO-2026/08-00033', 'cust-1', 'PT Raja Top Food', 'Millennium Raya Blok I2 No.1, Panongan - Tangerang', '2026-08-25', 'tempo_30_hari', 'drv-1', 'Budi Santoso', '0812-9988-7711', 'veh-2', 'Mitsubishi Fuso Canter FE 74 HD Box', 'B 9123 SJA', 'Telah Diterima', 'Bpk. Yudi (Gudang RTF)', '2026-08-25', 'Kirim tahap 1 sesuai PO-2026/08-00033. Diserahkan dalam 256 ikat rapi.', 'inv-1', '2026-08-25 08:00:00');

-- -------------------------------------------------------------------------
-- 16. TABLE: delivery_note_items
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `delivery_note_items`;
CREATE TABLE `delivery_note_items` (
  `id` VARCHAR(50) PRIMARY KEY,
  `delivery_note_id` VARCHAR(50) NOT NULL,
  `product_id` VARCHAR(50) NOT NULL,
  `kode_barang` VARCHAR(50),
  `nama_barang` VARCHAR(255),
  `satuan` VARCHAR(20) DEFAULT 'PCS',
  `qty_po` INT DEFAULT 0,
  `qty_kirim` INT NOT NULL DEFAULT 0,
  `keterangan` TEXT,
  INDEX `idx_sji_sjid` (`delivery_note_id`),
  FOREIGN KEY (`delivery_note_id`) REFERENCES `delivery_notes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `delivery_note_items` (`id`, `delivery_note_id`, `product_id`, `kode_barang`, `nama_barang`, `satuan`, `qty_po`, `qty_kirim`, `keterangan`) VALUES
('sji-1', 'sj-1', 'prod-1', 'BRG-BOX-MED', 'Box Medium', 'PCS', 10000, 2560, 'Kirim Tahap 1 (256 Ikat @10 pcs)');

-- -------------------------------------------------------------------------
-- 17. TABLE: invoices (Faktur Tagihan)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `invoices`;
CREATE TABLE `invoices` (
  `id` VARCHAR(50) PRIMARY KEY,
  `nomor_invoice` VARCHAR(100) NOT NULL UNIQUE,
  `po_customer_id` VARCHAR(50) NOT NULL,
  `po_customer_nomor_ref` VARCHAR(100) NOT NULL,
  `delivery_note_id` VARCHAR(50) NOT NULL,
  `nomor_surat_jalan` VARCHAR(100) NOT NULL,
  `customer_id` VARCHAR(50) NOT NULL,
  `customer_name` VARCHAR(255) NOT NULL,
  `customer_address` TEXT NOT NULL,
  `tanggal_invoice` DATE NOT NULL,
  `tanggal_jatuh_tempo` DATE NOT NULL,
  `salesman` VARCHAR(100) DEFAULT 'Antonius Suparno',
  `top_days` VARCHAR(50) DEFAULT '30',
  `termin` VARCHAR(50) DEFAULT 'tempo_30_hari',
  `subtotal` DECIMAL(15,2) DEFAULT 0.00,
  `diskon_total` DECIMAL(15,2) DEFAULT 0.00,
  `ppn_persen` DECIMAL(5,2) DEFAULT 11.00,
  `ppn_nominal` DECIMAL(15,2) DEFAULT 0.00,
  `ongkos_kirim` DECIMAL(15,2) DEFAULT 0.00,
  `grand_total` DECIMAL(15,2) DEFAULT 0.00,
  `sisa_tagihan` DECIMAL(15,2) DEFAULT 0.00,
  `status` VARCHAR(50) DEFAULT 'Belum Bayar',
  `status_pembayaran` VARCHAR(50) DEFAULT 'Belum Bayar',
  `tanggal_bayar` DATE,
  `metode_pembayaran` VARCHAR(100),
  `rekening_tujuan` VARCHAR(255),
  `bank_info` TEXT,
  `catatan` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_inv_poc` (`po_customer_id`),
  INDEX `idx_inv_sj` (`delivery_note_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `invoices` (`id`, `nomor_invoice`, `po_customer_id`, `po_customer_nomor_ref`, `delivery_note_id`, `nomor_surat_jalan`, `customer_id`, `customer_name`, `customer_address`, `tanggal_invoice`, `tanggal_jatuh_tempo`, `salesman`, `top_days`, `termin`, `subtotal`, `diskon_total`, `ppn_persen`, `ppn_nominal`, `ongkos_kirim`, `grand_total`, `sisa_tagihan`, `status`, `status_pembayaran`, `tanggal_bayar`, `metode_pembayaran`, `rekening_tujuan`, `bank_info`, `catatan`, `created_at`) VALUES
('inv-1', 'INV-AMS/26080002-RTF', 'poc-1', 'PO-2026/08-00033', 'sj-1', 'SJ-AMS/26080003-RTF', 'cust-1', 'PT Raja Top Food', 'Millennium Raya Blok I2 No.1, Kaw. Industri Millennium, Panongan - Tangerang', '2026-08-26', '2026-09-25', 'Antonius Suparno', '30', 'tempo_30_hari', 17333760.00, 0.00, 11.00, 1906714.00, 0.00, 19240474.00, 19240474.00, 'Belum Bayar', 'Belum Bayar', NULL, NULL, 'BTN Pamulang 2 (003.040.130.0000.227)', 'Bank BTN Cab. Pamulang 2 - 003.040.130.0000.227 a.n PT Aneka Mitra Sejahtera', 'Faktur atas pengiriman Surat Jalan SJ-AMS/26080003-RTF (Tahap 1).', '2026-08-26 10:00:00');

-- -------------------------------------------------------------------------
-- 18. TABLE: invoice_items
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `invoice_items`;
CREATE TABLE `invoice_items` (
  `id` VARCHAR(50) PRIMARY KEY,
  `invoice_id` VARCHAR(50) NOT NULL,
  `product_id` VARCHAR(50) NOT NULL,
  `kode_barang` VARCHAR(50),
  `nama_barang` VARCHAR(255),
  `spesifikasi` TEXT,
  `satuan` VARCHAR(20) DEFAULT 'PCS',
  `qty` INT NOT NULL DEFAULT 0,
  `harga_satuan` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `diskon_persen` DECIMAL(5,2) DEFAULT 0.00,
  `jumlah` DECIMAL(15,2) NOT NULL DEFAULT 0.00,
  `keterangan` TEXT,
  INDEX `idx_invi_invid` (`invoice_id`),
  FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `invoice_items` (`id`, `invoice_id`, `product_id`, `kode_barang`, `nama_barang`, `spesifikasi`, `satuan`, `qty`, `harga_satuan`, `diskon_persen`, `jumlah`, `keterangan`) VALUES
('invi-1', 'inv-1', 'prod-1', 'BRG-BOX-MED', 'Box Medium', '350 x 250 x 200 mm | K125/M125/K125 B/Flute Single Wall', 'PCS', 2560, 6771.00, 0.00, 17333760.00, 'Kirim Tahap 1');

-- -------------------------------------------------------------------------
-- 19. TABLE: stock_movements (Kartu Stok & Riwayat Mutasi)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `stock_movements`;
CREATE TABLE `stock_movements` (
  `id` VARCHAR(50) PRIMARY KEY,
  `product_id` VARCHAR(50) NOT NULL,
  `product_name` VARCHAR(255) NOT NULL,
  `tanggal` DATE NOT NULL,
  `reference_type` ENUM('TTB', 'SURAT_JALAN', 'ADJUSTMENT', 'STOK_AWAL') NOT NULL,
  `reference_id` VARCHAR(50),
  `reference_doc_number` VARCHAR(100),
  `keterangan` TEXT,
  `tipe` ENUM('MASUK', 'KELUAR') NOT NULL,
  `qty_masuk` INT DEFAULT 0,
  `qty_keluar` INT DEFAULT 0,
  `saldo_akhir` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_sm_product` (`product_id`),
  INDEX `idx_sm_tanggal` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `stock_movements` (`id`, `product_id`, `product_name`, `tanggal`, `reference_type`, `reference_id`, `reference_doc_number`, `keterangan`, `tipe`, `qty_masuk`, `qty_keluar`, `saldo_akhir`, `created_at`) VALUES
('sm-1', 'prod-1', 'Box Medium', '2026-08-01', 'STOK_AWAL', 'init-1', 'SALDO-AWAL-AGT', 'Saldo Awal Stok Bulan Agustus 2026', 'MASUK', 5000, 0, 5000, '2026-08-01 00:00:00'),
('sm-2', 'prod-1', 'Box Medium', '2026-08-22', 'TTB', 'ttb-1', 'TTB/CMI-2608014', 'Penerimaan dari PT CAKRAWALA MEGA INDAH (SJ: 64834)', 'MASUK', 2560, 0, 7560, '2026-08-22 13:45:00'),
('sm-3', 'prod-1', 'Box Medium', '2026-08-25', 'SURAT_JALAN', 'sj-1', 'SJ-AMS/26080003-RTF', 'Pengiriman ke PT Raja Top Food (Driver: Budi Santoso)', 'KELUAR', 0, 2560, 5000, '2026-08-25 08:00:00');

-- -------------------------------------------------------------------------
-- 20. TABLE: activity_logs (Audit Trail Aktivitas Sistem)
-- -------------------------------------------------------------------------
DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE `activity_logs` (
  `id` VARCHAR(50) PRIMARY KEY,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `type` VARCHAR(50) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `doc_number` VARCHAR(100),
  `doc_id` VARCHAR(50),
  `partner_name` VARCHAR(255),
  `details` TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `activity_logs` (`id`, `timestamp`, `type`, `title`, `doc_number`, `doc_id`, `partner_name`, `details`) VALUES
('act-1', '2026-08-26 10:00:00', 'INVOICE', 'Invoice Diterbitkan', 'INV-AMS/26080002-RTF', 'inv-1', 'PT Raja Top Food', 'Tagihan Tahap 1 senilai Rp 19.240.474 (Jatuh tempo: 25 Sep 2026)'),
('act-2', '2026-08-25 08:00:00', 'SURAT_JALAN', 'Surat Jalan Dikirim', 'SJ-AMS/26080003-RTF', 'sj-1', 'PT Raja Top Food', '2.560 PCS Box Medium via Isuzu Canter B 9123 SJA (Driver: Budi)'),
('act-3', '2026-08-22 13:45:00', 'TTB', 'Barang Masuk Gudang (TTB)', 'TTB/CMI-2608014', 'ttb-1', 'PT CAKRAWALA MEGA INDAH', 'Penerimaan 2.560 PCS Box Medium dari CMI (SJ: 64834)'),
('act-4', '2026-08-21 11:30:00', 'PO_VENDOR', 'PO Vendor Dibuat', 'AMS/ICBP-2608002', 'pov-2', 'PT Fajar Surya Wisesa Tbk', 'Pesanan 15.000 PCS Box Small untuk kebutuhan PT Indofood CBP'),
('act-5', '2026-08-20 09:15:00', 'PO_CUSTOMER', 'PO Customer Diterima', 'PO-AMS/2026/08-002', 'poc-2', 'PT Indofood CBP Sukses Makmur Tbk', 'PO Ref: PO-ICBP/PKG-2608/049 total Rp 101.221.400 (Box Small & Botol PET)'),
('act-6', '2026-08-13 10:00:00', 'PO_VENDOR', 'PO Vendor Dibuat', 'AMS/RTF-2608001', 'pov-1', 'PT CAKRAWALA MEGA INDAH', 'Pengadaan 10.000 PCS Box Medium untuk kebutuhan PT Raja Top Food'),
('act-7', '2026-08-12 08:30:00', 'PO_CUSTOMER', 'PO Customer Diterima', 'PO-AMS/2026/08-001', 'poc-1', 'PT Raja Top Food', 'PO Ref: PO-2026/08-00033 total Rp 75.158.100 (10.000 PCS Box Medium)');

SET FOREIGN_KEY_CHECKS = 1;
