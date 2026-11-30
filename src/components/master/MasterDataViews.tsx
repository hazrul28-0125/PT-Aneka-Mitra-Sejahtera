import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Product, Customer, Vendor, VendorAddress, Unit, Driver, Vehicle, PaymentTerm } from '../../types';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Box,
  Users,
  Building2,
  Scale,
  UserCheck,
  Truck,
  Plus,
  Trash2,
  Edit2,
  Save,
  X,
  Search,
  Layers,
  AlertTriangle,
} from 'lucide-react';

/* =========================================================================
 * 1. MASTER DATA BARANG
 * ========================================================================= */
export const MasterBarangView: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct, units } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [deletingProd, setDeletingProd] = useState<Product | null>(null);

  // Form State
  const [formData, setFormData] = useState<Omit<Product, 'id'>>({
    kodeBarang: '',
    namaBarang: '',
    spesifikasi: '',
    kategori: 'Kemasan Kerupuk',
    satuan: 'PCS',
    stokSaatIni: 0,
    stokMinimum: 1000,
    hargaBeliDefault: 0,
    hargaJualDefault: 0,
  });

  const handleOpenAdd = () => {
    setEditingProd(null);
    setFormData({
      kodeBarang: `BRG-00${products.length + 1}`,
      namaBarang: '',
      spesifikasi: '',
      kategori: 'Kemasan',
      satuan: 'PCS',
      stokSaatIni: 0,
      stokMinimum: 1000,
      hargaBeliDefault: 4500,
      hargaJualDefault: 6500,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProd(p);
    setFormData(p);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.namaBarang || !formData.kodeBarang) return;

    if (editingProd) {
      updateProduct(editingProd.id, formData);
    } else {
      addProduct(formData);
    }
    setModalOpen(false);
  };

  const filtered = products.filter(
    (p) =>
      p.namaBarang.toLowerCase().includes(search.toLowerCase()) ||
      p.kodeBarang.toLowerCase().includes(search.toLowerCase()) ||
      p.spesifikasi.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              Master Data
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Master Data Barang</h1>
          <p className="text-xs text-slate-500 mt-1">
            Katalog barang, spesifikasi teknis, harga beli pabrik & harga jual standar customer.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Barang Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari kode, nama, atau spesifikasi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="text-xs text-slate-500 font-semibold">Total: {products.length} Barang</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Kode</th>
                <th className="p-3.5">Nama Barang & Spesifikasi</th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5 text-right">Stok Gudang</th>
                <th className="p-3.5 text-right">Harga Beli Default</th>
                <th className="p-3.5 text-right">Harga Jual Default</th>
                <th className="p-3.5 text-center">Status Stok</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const isLow = p.stokSaatIni <= p.stokMinimum;

                return (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-bold text-blue-600">{p.kodeBarang}</td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-800">{p.namaBarang}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{p.spesifikasi}</div>
                    </td>
                    <td className="p-3.5 font-medium text-slate-600">{p.kategori}</td>
                    <td className="p-3.5 text-right font-mono font-extrabold text-slate-900 text-sm">
                      {p.stokSaatIni.toLocaleString()} <span className="text-xs font-normal text-slate-500">{p.satuan}</span>
                    </td>
                    <td className="p-3.5 text-right font-mono font-semibold text-emerald-700">
                      Rp {p.hargaBeliDefault.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono font-semibold text-blue-700">
                      Rp {p.hargaJualDefault.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-center">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isLow ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isLow ? 'Stok Rendah' : 'Stok Aman'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingProd(p)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base">
                {editingProd ? 'Edit Data Barang' : 'Tambah Data Barang Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Kode Barang</label>
                <input
                  type="text"
                  required
                  value={formData.kodeBarang}
                  onChange={(e) => setFormData({ ...formData, kodeBarang: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Satuan</label>
                <select
                  value={formData.satuan}
                  onChange={(e) => setFormData({ ...formData, satuan: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.kodeSatuan}>
                      {u.kodeSatuan} ({u.namaSatuan})
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Nama Barang</label>
                <input
                  type="text"
                  required
                  value={formData.namaBarang}
                  onChange={(e) => setFormData({ ...formData, namaBarang: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold"
                  placeholder="Contoh: Box Medium"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Spesifikasi / Dimensi / Bahan</label>
                <textarea
                  rows={2}
                  value={formData.spesifikasi}
                  onChange={(e) => setFormData({ ...formData, spesifikasi: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                  placeholder="Contoh: Ukuran 320 x 240 x 180 mm, Flute B/F, K125/M125/K125"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Harga Beli Standar (Rp)</label>
                <input
                  type="number"
                  value={formData.hargaBeliDefault}
                  onChange={(e) => setFormData({ ...formData, hargaBeliDefault: Number(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono text-emerald-700 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Harga Jual Standar (Rp)</label>
                <input
                  type="number"
                  value={formData.hargaJualDefault}
                  onChange={(e) => setFormData({ ...formData, hargaJualDefault: Number(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono text-blue-700 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Stok Awal Gudang</label>
                <input
                  type="number"
                  value={formData.stokSaatIni}
                  onChange={(e) => setFormData({ ...formData, stokSaatIni: Number(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Stok Minimum Peringatan</label>
                <input
                  type="number"
                  value={formData.stokMinimum}
                  onChange={(e) => setFormData({ ...formData, stokMinimum: Number(e.target.value) || 0 })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20"
              >
                Simpan Barang
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deletingProd}
        onClose={() => setDeletingProd(null)}
        onConfirm={() => {
          if (deletingProd) {
            deleteProduct(deletingProd.id);
            setDeletingProd(null);
          }
        }}
        title="Hapus Master Barang"
        message={`Yakin ingin menghapus barang "${deletingProd?.namaBarang}" (${deletingProd?.kodeBarang})?`}
        confirmText="Hapus Barang"
        isDanger={true}
      />
    </div>
  );
};

/* =========================================================================
 * 2. MASTER DATA CUSTOMER
 * ========================================================================= */
export const MasterCustomerView: React.FC = () => {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCust, setEditingCust] = useState<Customer | null>(null);
  const [deletingCust, setDeletingCust] = useState<Customer | null>(null);

  const [formData, setFormData] = useState<Omit<Customer, 'id'>>({
    kodeCustomer: '',
    namaCustomer: '',
    alamat: '',
    kota: 'Tangerang',
    kontakPerson: '',
    telepon: '',
    email: '',
    npwp: '',
    terminDefault: 'tempo_30_hari',
  });

  const handleOpenAdd = () => {
    setEditingCust(null);
    setFormData({
      kodeCustomer: `CUST${customers.length + 1}`,
      namaCustomer: '',
      alamat: '',
      kota: 'Jakarta',
      kontakPerson: '',
      telepon: '',
      email: '',
      npwp: '',
      terminDefault: 'tempo_30_hari',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (c: Customer) => {
    setEditingCust(c);
    setFormData(c);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCust) {
      updateCustomer(editingCust.id, formData);
    } else {
      addCustomer(formData);
    }
    setModalOpen(false);
  };

  const filtered = customers.filter(
    (c) =>
      c.namaCustomer.toLowerCase().includes(search.toLowerCase()) ||
      c.kodeCustomer.toLowerCase().includes(search.toLowerCase()) ||
      c.kota.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              Master Data
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Master Data Customer</h1>
          <p className="text-xs text-slate-500 mt-1">
            Data pemesan/pelanggan, alamat pengiriman barang, PIC, dan termin pembayaran.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Customer Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari customer, kota..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="text-xs text-slate-500 font-semibold">Total: {customers.length} Customer</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Kode</th>
                <th className="p-3.5">Nama Perusahaan Customer</th>
                <th className="p-3.5">Alamat Pengiriman & Kota</th>
                <th className="p-3.5">Kontak / PIC</th>
                <th className="p-3.5">Telepon & Email</th>
                <th className="p-3.5">Termin Pembayaran</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-blue-600">{c.kodeCustomer}</td>
                  <td className="p-3.5 font-bold text-slate-800">{c.namaCustomer}</td>
                  <td className="p-3.5">
                    <div className="text-slate-700 max-w-xs">{c.alamat}</div>
                    <div className="text-[10px] text-slate-400 font-semibold">{c.kota}</div>
                  </td>
                  <td className="p-3.5 font-medium text-slate-700">{c.kontakPerson}</td>
                  <td className="p-3.5">
                    <div className="text-slate-800 font-semibold">{c.telepon}</div>
                    <div className="text-[10px] text-slate-400">{c.email}</div>
                  </td>
                  <td className="p-3.5 font-semibold text-blue-700 uppercase font-mono text-[10px]">
                    {c.terminDefault ? c.terminDefault.replace(/_/g, ' ') : 'TEMPO 30 HARI'}
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingCust(c)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 my-6 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base">
                {editingCust ? 'Edit Data Customer' : 'Tambah Customer Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Kode Customer</label>
                <input
                  type="text"
                  required
                  value={formData.kodeCustomer}
                  onChange={(e) => setFormData({ ...formData, kodeCustomer: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Termin Default</label>
                <select
                  value={formData.terminDefault}
                  onChange={(e) => setFormData({ ...formData, terminDefault: e.target.value as PaymentTerm })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                >
                  <option value="tempo_30_hari">Tempo 30 Hari</option>
                  <option value="tempo_14_hari">Tempo 14 Hari</option>
                  <option value="tempo_45_hari">Tempo 45 Hari</option>
                  <option value="cash">Cash / CBD</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Nama Customer / PT</label>
                <input
                  type="text"
                  required
                  value={formData.namaCustomer}
                  onChange={(e) => setFormData({ ...formData, namaCustomer: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Alamat Pengiriman</label>
                <textarea
                  rows={2}
                  required
                  value={formData.alamat}
                  onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Kota</label>
                <input
                  type="text"
                  value={formData.kota}
                  onChange={(e) => setFormData({ ...formData, kota: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nama Kontak / PIC</label>
                <input
                  type="text"
                  value={formData.kontakPerson}
                  onChange={(e) => setFormData({ ...formData, kontakPerson: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Telepon / WhatsApp</label>
                <input
                  type="text"
                  value={formData.telepon}
                  onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20"
              >
                Simpan Customer
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deletingCust}
        onClose={() => setDeletingCust(null)}
        onConfirm={() => {
          if (deletingCust) {
            deleteCustomer(deletingCust.id);
            setDeletingCust(null);
          }
        }}
        title="Hapus Master Customer"
        message={`Yakin ingin menghapus customer "${deletingCust?.namaCustomer}" (${deletingCust?.kodeCustomer})?`}
        confirmText="Hapus Customer"
        isDanger={true}
      />
    </div>
  );
};

/* =========================================================================
 * 3. MASTER DATA VENDOR
 * ========================================================================= */
export const MasterVendorView: React.FC = () => {
  const { vendors, addVendor, updateVendor, deleteVendor } = useApp();
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVend, setEditingVend] = useState<Vendor | null>(null);
  const [deletingVend, setDeletingVend] = useState<Vendor | null>(null);

  const [formData, setFormData] = useState<Omit<Vendor, 'id'>>({
    kodeVendor: '',
    namaVendor: '',
    alamat: '',
    kota: 'Bekasi',
    daftarAlamat: [],
    kontakPerson: '',
    telepon: '',
    email: '',
    bankInfo: '',
    produkUtama: 'Karton Box & Corrugated Sheets',
  });

  const handleOpenAdd = () => {
    setEditingVend(null);
    setFormData({
      kodeVendor: `VND${vendors.length + 1}`,
      namaVendor: '',
      alamat: '',
      kota: 'Bekasi',
      daftarAlamat: [],
      kontakPerson: '',
      telepon: '',
      email: '',
      bankInfo: 'BCA 1234567890 a/n PT Vendor',
      produkUtama: 'Karton Box',
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (v: Vendor) => {
    setEditingVend(v);
    setFormData({
      ...v,
      daftarAlamat: v.daftarAlamat ? v.daftarAlamat.map((a) => ({ ...a })) : [],
    });
    setModalOpen(true);
  };

  const handleAddExtraAddress = () => {
    const newAddr: VendorAddress = {
      id: `vaddr-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      label: `Cabang / Gudang ${(formData.daftarAlamat?.length || 0) + 2}`,
      alamat: '',
      kota: '',
    };
    setFormData((prev) => ({
      ...prev,
      daftarAlamat: [...(prev.daftarAlamat || []), newAddr],
    }));
  };

  const handleUpdateExtraAddress = (idx: number, field: keyof VendorAddress, value: string) => {
    setFormData((prev) => {
      const list = [...(prev.daftarAlamat || [])];
      list[idx] = { ...list[idx], [field]: value };
      return { ...prev, daftarAlamat: list };
    });
  };

  const handleRemoveExtraAddress = (idx: number) => {
    setFormData((prev) => ({
      ...prev,
      daftarAlamat: (prev.daftarAlamat || []).filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedExtra = (formData.daftarAlamat || []).filter(
      (a) => a.alamat.trim() !== '' || a.kota.trim() !== ''
    );
    const payload = { ...formData, daftarAlamat: cleanedExtra };
    if (editingVend) {
      updateVendor(editingVend.id, payload);
    } else {
      addVendor(payload);
    }
    setModalOpen(false);
  };

  const filtered = vendors.filter(
    (v) =>
      v.namaVendor.toLowerCase().includes(search.toLowerCase()) ||
      v.kodeVendor.toLowerCase().includes(search.toLowerCase()) ||
      v.kota.toLowerCase().includes(search.toLowerCase()) ||
      (v.daftarAlamat || []).some(
        (a) =>
          a.alamat.toLowerCase().includes(search.toLowerCase()) ||
          a.kota.toLowerCase().includes(search.toLowerCase())
      )
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              Master Data
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Master Data Vendor / Supplier</h1>
          <p className="text-xs text-slate-500 mt-1">
            Data pabrik pemasok karton box, produsen kemasan, alamat gudang vendor, dan info rekening.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Tambah Vendor Baru</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari vendor, produk utama..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-emerald-500"
            />
          </div>
          <div className="text-xs text-slate-500 font-semibold">Total: {vendors.length} Vendor</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Kode</th>
                <th className="p-3.5">Nama Vendor / Pabrik</th>
                <th className="p-3.5">Produk Utama</th>
                <th className="p-3.5">Alamat & Kota</th>
                <th className="p-3.5">PIC & Kontak</th>
                <th className="p-3.5">Rekening Bank</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3.5 font-mono font-bold text-emerald-700">{v.kodeVendor}</td>
                  <td className="p-3.5 font-bold text-slate-800">{v.namaVendor}</td>
                  <td className="p-3.5 font-medium text-slate-600">{v.produkUtama}</td>
                  <td className="p-3.5">
                    <div className="text-slate-700 max-w-xs">{v.alamat}</div>
                    <div className="text-[10px] text-slate-400 font-semibold">{v.kota}</div>
                    {v.daftarAlamat && v.daftarAlamat.length > 0 && (
                      <div className="mt-1.5 space-y-1 border-t border-slate-100 pt-1">
                        {v.daftarAlamat.map((extra, eIdx) => (
                          <div key={extra.id || eIdx} className="text-[10px] text-slate-600 max-w-xs">
                            <span className="font-bold text-emerald-700">
                              {extra.label ? `${extra.label}: ` : `Alamat ${eIdx + 2}: `}
                            </span>
                            <span>{extra.alamat}</span>
                            {extra.kota ? <span className="text-slate-400 font-semibold"> ({extra.kota})</span> : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="p-3.5">
                    <div className="text-slate-800 font-semibold">{v.kontakPerson}</div>
                    <div className="text-[10px] text-slate-400">{v.telepon}</div>
                  </td>
                  <td className="p-3.5 font-mono text-[10px] text-slate-600">{v.bankInfo}</td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleOpenEdit(v)}
                        className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingVend(v)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full p-6 space-y-4 my-6 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-base">
                {editingVend ? 'Edit Data Vendor' : 'Tambah Vendor Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Kode Vendor</label>
                <input
                  type="text"
                  required
                  value={formData.kodeVendor}
                  onChange={(e) => setFormData({ ...formData, kodeVendor: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Produk Utama</label>
                <input
                  type="text"
                  value={formData.produkUtama}
                  onChange={(e) => setFormData({ ...formData, produkUtama: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Nama Vendor / PT Pabrik</label>
                <input
                  type="text"
                  required
                  value={formData.namaVendor}
                  onChange={(e) => setFormData({ ...formData, namaVendor: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold"
                />
              </div>

              <div className="col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Alamat Pabrik / Gudang</label>
                <textarea
                  rows={2}
                  required
                  value={formData.alamat}
                  onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Kota Utama</label>
                <input
                  type="text"
                  value={formData.kota}
                  onChange={(e) => setFormData({ ...formData, kota: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div className="col-span-2 bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700 text-xs">
                    Alamat & Kota Tambahan ({formData.daftarAlamat?.length || 0})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddExtraAddress}
                    className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Tambah Alamat / Kota</span>
                  </button>
                </div>

                {(!formData.daftarAlamat || formData.daftarAlamat.length === 0) ? (
                  <p className="text-[11px] text-slate-400 italic">
                    Belum ada alamat tambahan. Klik "+ Tambah Alamat / Kota" jika vendor memiliki beberapa pabrik, gudang, atau kota.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {formData.daftarAlamat.map((extra, idx) => (
                      <div key={extra.id || idx} className="bg-white border border-slate-200 rounded-xl p-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            placeholder="Label (misal: Pabrik 2 / Gudang Cikarang)"
                            value={extra.label || ''}
                            onChange={(e) => handleUpdateExtraAddress(idx, 'label', e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveExtraAddress(idx)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                            title="Hapus alamat ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            placeholder="Alamat lengkap..."
                            value={extra.alamat}
                            onChange={(e) => handleUpdateExtraAddress(idx, 'alamat', e.target.value)}
                            className="sm:col-span-2 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Kota..."
                            value={extra.kota}
                            onChange={(e) => handleUpdateExtraAddress(idx, 'kota', e.target.value)}
                            className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nama Kontak / PIC Sales</label>
                <input
                  type="text"
                  value={formData.kontakPerson}
                  onChange={(e) => setFormData({ ...formData, kontakPerson: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Telepon / WhatsApp</label>
                <input
                  type="text"
                  value={formData.telepon}
                  onChange={(e) => setFormData({ ...formData, telepon: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Info Rekening Bank</label>
                <input
                  type="text"
                  value={formData.bankInfo}
                  onChange={(e) => setFormData({ ...formData, bankInfo: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20"
              >
                Simpan Vendor
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deletingVend}
        onClose={() => setDeletingVend(null)}
        onConfirm={() => {
          if (deletingVend) {
            deleteVendor(deletingVend.id);
            setDeletingVend(null);
          }
        }}
        title="Hapus Master Vendor"
        message={`Yakin ingin menghapus vendor "${deletingVend?.namaVendor}" (${deletingVend?.kodeVendor})?`}
        confirmText="Hapus Vendor"
        isDanger={true}
      />
    </div>
  );
};

/* =========================================================================
 * 4. MASTER DATA SATUAN, DRIVER & KENDARAAN
 * ========================================================================= */
export const MasterSatuanView: React.FC = () => {
  const { units, addUnit, deleteUnit } = useApp();
  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kode || !nama) return;
    addUnit({ kodeSatuan: kode.toUpperCase(), namaSatuan: nama });
    setKode('');
    setNama('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Master Data Satuan Barang</h1>
        <p className="text-xs text-slate-500 mt-1">Daftar satuan kuantitas barang (PCS, Box, Rim, Kg, Lembar, dll).</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <form onSubmit={handleAdd} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900">Tambah Satuan Baru</h3>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Kode Satuan</label>
            <input
              type="text"
              required
              placeholder="Contoh: BOX, RIM, PCS"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-mono font-bold uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nama Satuan</label>
            <input
              type="text"
              required
              placeholder="Contoh: Pieces, Box Kardus"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20"
          >
            + Simpan Satuan
          </button>
        </form>

        <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Kode Satuan</th>
                <th className="p-3.5">Nama Satuan</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {units.map((u) => (
                <tr key={u.id}>
                  <td className="p-3.5 font-mono font-bold text-blue-600">{u.kodeSatuan}</td>
                  <td className="p-3.5 font-medium text-slate-800">{u.namaSatuan}</td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => deleteUnit(u.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const MasterDriverView: React.FC = () => {
  const { drivers, addDriver, deleteDriver } = useApp();
  const [nama, setNama] = useState('');
  const [telp, setTelp] = useState('');
  const [sim, setSim] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama) return;
    addDriver({ namaDriver: nama, telepon: telp, noSIM: sim, status: 'AKTIF' });
    setNama('');
    setTelp('');
    setSim('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Master Data Driver / Sopir</h1>
        <p className="text-xs text-slate-500 mt-1">Daftar driver pengiriman untuk penerbitan Surat Jalan.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <form onSubmit={handleAdd} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900">Tambah Driver Baru</h3>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nama Driver</label>
            <input
              type="text"
              required
              placeholder="Contoh: Budi Santoso"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">No Telepon / WA</label>
            <input
              type="text"
              placeholder="0812-xxxx-xxxx"
              value={telp}
              onChange={(e) => setTelp(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nomor SIM B1/B2</label>
            <input
              type="text"
              placeholder="SIM B1 Umum 9283..."
              value={sim}
              onChange={(e) => setSim(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-mono"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20"
          >
            + Simpan Driver
          </button>
        </form>

        <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Nama Driver</th>
                <th className="p-3.5">Telepon</th>
                <th className="p-3.5">No SIM</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {drivers.map((d) => (
                <tr key={d.id}>
                  <td className="p-3.5 font-bold text-slate-800">{d.namaDriver}</td>
                  <td className="p-3.5 font-mono text-slate-700">{d.telepon}</td>
                  <td className="p-3.5 font-mono text-slate-600">{d.noSIM}</td>
                  <td className="p-3.5 text-center">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                      {d.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => deleteDriver(d.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const MasterKendaraanView: React.FC = () => {
  const { vehicles, addVehicle, deleteVehicle } = useApp();
  const [plat, setPlat] = useState('');
  const [jenis, setJenis] = useState('Truk Engkel Box');
  const [merk, setMerk] = useState('Isuzu Elf NLR 55');
  const [kapasitas, setKapasitas] = useState('4.000 PCS Box');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plat) return;
    addVehicle({ noPolisi: plat.toUpperCase(), jenisKendaraan: jenis, merkModel: merk, kapasitasMuat: kapasitas, status: 'AKTIF' });
    setPlat('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Master Data Kendaraan Armada</h1>
        <p className="text-xs text-slate-500 mt-1">Daftar armada pengiriman logistik (Truk Engkel, CDD, Fuso, Blind Van).</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <form onSubmit={handleAdd} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900">Tambah Kendaraan</h3>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Polisi</label>
            <input
              type="text"
              required
              placeholder="Contoh: B 9382 UYT"
              value={plat}
              onChange={(e) => setPlat(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-mono font-extrabold uppercase"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Kendaraan</label>
            <select
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs"
            >
              <option value="Truk Engkel Box (CDE)">Truk Engkel Box (CDE)</option>
              <option value="Truk CDD Double Box">Truk CDD Double Box</option>
              <option value="Truk Fuso Box">Truk Fuso Box</option>
              <option value="Pick Up Box Grand Max">Pick Up Box Grand Max</option>
              <option value="Blind Van">Blind Van</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Merk & Model</label>
            <input
              type="text"
              value={merk}
              onChange={(e) => setMerk(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Kapasitas Muat</label>
            <input
              type="text"
              value={kapasitas}
              onChange={(e) => setKapasitas(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20"
          >
            + Simpan Kendaraan
          </button>
        </form>

        <div className="md:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">No Polisi</th>
                <th className="p-3.5">Jenis Kendaraan</th>
                <th className="p-3.5">Merk / Tipe</th>
                <th className="p-3.5">Kapasitas Muat</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="p-3.5 font-mono font-extrabold text-indigo-700">{v.noPolisi}</td>
                  <td className="p-3.5 font-bold text-slate-800">{v.jenisKendaraan}</td>
                  <td className="p-3.5 text-slate-600">{v.merkModel}</td>
                  <td className="p-3.5 font-mono text-slate-700">{v.kapasitasMuat}</td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => deleteVehicle(v.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
