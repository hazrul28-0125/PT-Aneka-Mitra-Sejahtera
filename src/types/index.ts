export type DocumentStatus = 
  | 'draft' 
  | 'diproses' 
  | 'menunggu_barang' 
  | 'barang_diterima' 
  | 'siap_dikirim' 
  | 'dalam_pengiriman' 
  | 'diterima_customer' 
  | 'invoice_dibuat' 
  | 'selesai' 
  | 'batal';

export type PaymentTerm = 'cash' | 'tempo_7_hari' | 'tempo_14_hari' | 'tempo_30_hari' | 'tempo_45_hari' | 'tempo_60_hari' | 'cbd' | 'cod';

export type ItemCondition = 'Baik' | 'Rusak Sebagian' | 'Rusak Total' | 'Perlu Sortir';

export interface Customer {
  id: string;
  kodeCustomer: string;
  namaCustomer: string;
  alamat: string;
  kota: string;
  telepon: string;
  email: string;
  kontakPerson: string;
  npwp?: string;
  terminDefault?: PaymentTerm;
}

export interface VendorAddress {
  id: string;
  label?: string;
  alamat: string;
  kota: string;
}

export interface Vendor {
  id: string;
  kodeVendor: string;
  namaVendor: string;
  alamat: string;
  kota: string;
  daftarAlamat?: VendorAddress[];
  telepon: string;
  email: string;
  kontakPerson: string;
  rekeningBank?: string;
  bankInfo?: string;
  produkUtama?: string;
}

export interface Product {
  id: string;
  kodeBarang: string;
  namaBarang: string;
  spesifikasi: string;
  satuan: string;
  stokAwal: number;
  stokSaatIni: number;
  stokMinimum: number;
  hargaBeliDefault: number;
  hargaJualDefault: number;
  kategori: string;
}

export interface Unit {
  id: string;
  kodeSatuan: string;
  namaSatuan: string;
}

export interface Driver {
  id: string;
  namaDriver: string;
  telepon: string;
  noSIM: string;
  status: 'Tersedia' | 'Bertugas' | 'Libur';
}

export interface Vehicle {
  id: string;
  tipeKendaraan: string; // e.g. Truk Box Engkel, Canter, Blind Van
  noPolisi: string;
  kapasitasKg: number;
  status: 'Tersedia' | 'Digunakan' | 'Servis';
}

export interface POCustomerItem {
  id: string;
  productId: string;
  kodeBarang: string;
  namaBarang: string;
  spesifikasi: string;
  satuan: string;
  qty: number;
  harga: number;
  diskonPersen: number;
  jumlah: number;
  keterangan?: string;
}

export interface POCustomer {
  id: string;
  nomorPO: string;
  nomorReferensi: string; // e.g. PO-2026/08-00033
  customerId: string;
  customerName: string;
  customerAddress: string;
  tanggalPO: string;
  terminPembayaran: PaymentTerm;
  rencanaPengiriman: string;
  items: POCustomerItem[];
  subtotal: number;
  diskonTotal: number;
  ppnPersen: number; // e.g. 11
  ppnNominal: number;
  ongkosKirim: number;
  grandTotal: number;
  shipTo?: string;
  catatan?: string;
  status: DocumentStatus;
  createdAt: string;

  // Chained reference tracking
  poVendorIds?: string[];
  goodsReceiptIds?: string[];
  deliveryNoteIds?: string[];
  invoiceIds?: string[];
}

export interface POVendorItem {
  id: string;
  productId: string;
  kodeBarang: string;
  namaBarang: string;
  spesifikasi: string;
  satuan: string;
  qty: number;
  hargaBeli: number;
  jumlah: number;
  keterangan?: string;
}

export interface POVendor {
  id: string;
  nomorPOVendor: string; // e.g. AMS/RTF-2608001
  poCustomerId?: string;
  poCustomerNomorRef?: string;
  customerId?: string;
  customerName?: string;
  vendorId: string;
  vendorName: string;
  vendorAddress: string;
  vendorCity?: string;
  shipTo?: string;
  tanggalPO: string;
  rdd: string; // Required Delivery Date
  items: POVendorItem[];
  subtotal: number;
  ppnNominal: number;
  grandTotal: number;
  termin: PaymentTerm;
  catatan?: string;
  status: 'Menunggu Pengiriman' | 'Sebagian Diterima' | 'Lengkap Diterima' | 'Dibatalkan';
  createdAt: string;

  goodsReceiptIds?: string[];
}

export interface GoodsReceiptItem {
  id: string;
  productId: string;
  kodeBarang: string;
  namaBarang: string;
  satuan: string;
  qtyPO: number;
  qtyDiterima: number;
  kondisi: ItemCondition;
  keteranganPackaging?: string; // e.g. 256 ikat @10pcs
}

export interface GoodsReceipt {
  id: string;
  nomorTTB: string; // e.g. TTB/CMI-2608014
  poVendorId: string;
  nomorPOVendor: string;
  poCustomerId?: string;
  poCustomerNomorRef?: string;
  vendorId: string;
  vendorName: string;
  tanggalPenerimaan: string;
  penerima: string;
  gudangTujuan: string;
  items: GoodsReceiptItem[];
  status: 'Diterima' | 'Perlu Retur' | 'Selesai';
  catatan?: string;
  createdAt: string;

  // Additional fields for delivery/driver info as seen in TTB format
  nomorSuratJalanVendor?: string; // Number SJ: e.g. 64834
  driver?: string; // Driver: e.g. Udin
  ekspedisi?: string; // Ekspedisi: e.g. Indah Berlian Utama
  nopol?: string; // NOPOL: e.g. BE 8275 AUE
  pengirimNama?: string;
}

export interface DeliveryNoteItem {
  id: string;
  productId: string;
  kodeBarang: string;
  namaBarang: string;
  satuan: string;
  qtyPO: number;
  qtyKirim: number;
  keterangan?: string;
}

export interface DeliveryNote {
  id: string;
  nomorSuratJalan: string; // e.g. SJ-AMS/26080003-RTF
  poCustomerId: string;
  poCustomerNomorRef: string;
  customerId: string;
  customerName: string;
  alamatTujuan: string;
  tanggalKirim: string;
  terminPembayaran: PaymentTerm;
  driverId: string;
  namaDriver: string;
  teleponDriver: string;
  kendaraanId: string;
  tipeKendaraan: string;
  noPolisi: string;
  items: DeliveryNoteItem[];
  status: 'Diproses' | 'Dalam Perjalanan' | 'Telah Diterima' | 'Batal';
  penerimaCustomer?: string;
  tanggalDiterimaCustomer?: string;
  catatan?: string;
  createdAt: string;
  
  invoiceId?: string;
}

export type PaymentStatus = 'Belum Bayar' | 'Jatuh Tempo' | 'Lunas' | 'Batal' | 'LUNAS' | 'BELUM_LUNAS' | 'SEBAGIAN';

export interface InvoiceItem {
  id: string;
  productId: string;
  kodeBarang: string;
  namaBarang: string;
  spesifikasi?: string;
  satuan: string;
  qty: number;
  hargaSatuan: number;
  diskonPersen?: number;
  jumlah: number;
  keterangan?: string;
}

export interface Invoice {
  id: string;
  nomorInvoice: string; // e.g. INV-AMS/26080002-RTF
  poCustomerId: string;
  poCustomerNomorRef: string;
  deliveryNoteId: string;
  nomorSuratJalan: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  tanggalInvoice: string;
  tanggalJatuhTempo: string;
  salesman?: string;
  topDays?: number | string;
  termin?: PaymentTerm;
  terminPembayaran?: PaymentTerm;
  items: InvoiceItem[];
  subtotal: number;
  diskonTotal?: number;
  ppnPersen: number;
  ppnNominal: number;
  ongkosKirim?: number;
  grandTotal: number;
  sisaTagihan?: number;
  status?: 'Belum Bayar' | 'Jatuh Tempo' | 'Lunas' | 'Batal';
  statusPembayaran?: PaymentStatus;
  tanggalBayar?: string;
  metodePembayaran?: string;
  rekeningTujuan?: string;
  bankInfo?: string;
  catatan?: string;
  createdAt: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  tanggal: string;
  referenceType: 'TTB' | 'SURAT_JALAN' | 'ADJUSTMENT' | 'STOK_AWAL';
  referenceId: string;
  referenceDocNumber: string; // e.g. TTB/CMI-2608014 or SJ-AMS/26080003-RTF
  keterangan: string; // e.g. Pembelian dari PT CMI or Pengiriman ke PT RTF
  tipe: 'MASUK' | 'KELUAR';
  qtyMasuk: number;
  qtyKeluar: number;
  saldoAkhir: number;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: 'PO_CUSTOMER' | 'PO_VENDOR' | 'TTB' | 'SURAT_JALAN' | 'INVOICE' | 'STOK';
  title: string;
  docNumber: string;
  docId: string;
  partnerName: string; // Customer or Vendor
  details: string; // e.g. 10.000 PCS Box Medium
}

export interface CompanySettings {
  namaPerusahaan: string;
  namaSingkat: string; // AMS
  alamat: string;
  kota: string;
  kodePos: string;
  telepon: string;
  email: string;
  website: string;
  npwp: string;
  rekeningBank: {
    bank: string;
    noRekening: string;
    atasNama: string;
  }[];
  direktur: string;
  manajerOperasional: string;
  bagianGudang: string;
  tagline?: string;
  salesman?: string;
  penandatanganInvoice?: string;
  ppnPersenDefault: number;
  logoUrl?: string;
  logoScale?: number;
  namaBank?: string;
  nomorRekening?: string;
  atasNamaRekening?: string;
  namaDirektur?: string;
  namaPenandatanganInvoice?: string;
}

export type UserRole = 'admin' | 'gudang' | 'finance' | 'sales_logistik';

export interface User {
  id: string;
  username: string;
  nama: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  jabatan: string;
  departemen: string;
  initials: string;
}
