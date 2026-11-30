import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { POCustomer, POCustomerItem, PaymentTerm } from '../../types';
import {
  X,
  Plus,
  Trash2,
  Sparkles,
  Save,
  Printer,
  Calculator,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

interface POCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: POCustomer | null;
  onSuccessSaveAndCreatePOV?: (pocId: string) => void;
}

export const POCustomerModal: React.FC<POCustomerModalProps> = ({
  isOpen,
  onClose,
  editData,
  onSuccessSaveAndCreatePOV,
}) => {
  const {
    customers,
    products,
    units,
    createPOCustomer,
    updatePOCustomer,
    getNextPOCustomerNumber,
    companySettings,
    setSelectedDocForPrint,
  } = useApp();

  const nextInfo = getNextPOCustomerNumber();

  const [nomorPO, setNomorPO] = useState<string>(nextInfo.nomorPO);
  const [nomorReferensi, setNomorReferensi] = useState<string>(`PO-${new Date().getFullYear()}/08-0003${nextInfo.sequence + 3}`);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(customers[0]?.id || '');
  const [tanggalPO, setTanggalPO] = useState<string>(new Date().toISOString().split('T')[0]);
  const [terminPembayaran, setTerminPembayaran] = useState<PaymentTerm>('tempo_30_hari');
  const [rencanaPengiriman, setRencanaPengiriman] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [ongkosKirim, setOngkosKirim] = useState<number>(0);
  const [shipTo, setShipTo] = useState<string>('');
  const [catatan, setCatatan] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Items table
  const [items, setItems] = useState<POCustomerItem[]>([
    {
      id: 'item-1',
      productId: products[0]?.id || '',
      kodeBarang: products[0]?.kodeBarang || '',
      namaBarang: products[0]?.namaBarang || 'Box Medium',
      spesifikasi: products[0]?.spesifikasi || '',
      satuan: products[0]?.satuan || 'PCS',
      qty: 10000,
      harga: products[0]?.hargaJualDefault || 6771,
      diskonPersen: 0,
      jumlah: 10000 * (products[0]?.hargaJualDefault || 6771),
      keterangan: '',
    },
  ]);

  // Synchronize state when editData or isOpen changes
  React.useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    if (editData) {
      setNomorPO(editData.nomorPO);
      setNomorReferensi(editData.nomorReferensi || editData.nomorPO);
      setSelectedCustomerId(editData.customerId);
      setTanggalPO(editData.tanggalPO);
      setTerminPembayaran(editData.terminPembayaran);
      setRencanaPengiriman(editData.rencanaPengiriman);
      setOngkosKirim(editData.ongkosKirim || 0);
      setShipTo(editData.shipTo || '');
      setCatatan(editData.catatan || '');
      setItems(editData.items && editData.items.length > 0 ? [...editData.items] : []);
    } else {
      const info = getNextPOCustomerNumber();
      setNomorPO(info.nomorPO);
      setNomorReferensi(`PO-${new Date().getFullYear()}/08-0003${info.sequence + 3}`);
      setSelectedCustomerId(customers[0]?.id || '');
      setTanggalPO(new Date().toISOString().split('T')[0]);
      setTerminPembayaran('tempo_30_hari');
      const d = new Date();
      d.setDate(d.getDate() + 14);
      setRencanaPengiriman(d.toISOString().split('T')[0]);
      setOngkosKirim(0);
      setShipTo('');
      setCatatan('');
      const firstProd = products[0];
      setItems([
        {
          id: `item-${Date.now()}`,
          productId: firstProd?.id || '',
          kodeBarang: firstProd?.kodeBarang || '',
          namaBarang: firstProd?.namaBarang || 'Box Medium',
          spesifikasi: firstProd?.spesifikasi || '',
          satuan: firstProd?.satuan || 'PCS',
          qty: 10000,
          harga: firstProd?.hargaJualDefault || 6771,
          diskonPersen: 0,
          jumlah: 10000 * (firstProd?.hargaJualDefault || 6771),
          keterangan: '',
        },
      ]);
    }
  }, [isOpen, editData]);

  if (!isOpen) return null;

  const currentCustomer = customers.find((c) => c.id === selectedCustomerId);

  const handleProductChange = (index: number, prodId: string) => {
    const selectedProd = products.find((p) => p.id === prodId);
    if (!selectedProd) return;

    setItems((prev) => {
      const updated = [...prev];
      const item = updated[index];
      item.productId = selectedProd.id;
      item.kodeBarang = selectedProd.kodeBarang;
      item.namaBarang = selectedProd.namaBarang;
      item.spesifikasi = selectedProd.spesifikasi;
      item.satuan = selectedProd.satuan;
      item.harga = selectedProd.hargaJualDefault;
      const sub = item.qty * item.harga;
      item.jumlah = sub - sub * (item.diskonPersen / 100);
      return updated;
    });
  };

  const handleItemFieldChange = (
    index: number,
    field: 'qty' | 'harga' | 'diskonPersen' | 'keterangan' | 'satuan',
    val: any
  ) => {
    setItems((prev) => {
      const updated = [...prev];
      const item = { ...updated[index], [field]: val };
      if (field === 'qty' || field === 'harga' || field === 'diskonPersen') {
        const qtyNum = field === 'qty' ? Number(val) || 0 : item.qty;
        const hargaNum = field === 'harga' ? Number(val) || 0 : item.harga;
        const diskonNum = field === 'diskonPersen' ? Number(val) || 0 : item.diskonPersen;
        const sub = qtyNum * hargaNum;
        item.jumlah = Math.round(sub - sub * (diskonNum / 100));
      }
      updated[index] = item;
      return updated;
    });
  };

  const addItemRow = () => {
    const firstProd = products[0];
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        productId: firstProd?.id || '',
        kodeBarang: firstProd?.kodeBarang || '',
        namaBarang: firstProd?.namaBarang || '',
        spesifikasi: firstProd?.spesifikasi || '',
        satuan: firstProd?.satuan || 'PCS',
        qty: 1000,
        harga: firstProd?.hargaJualDefault || 5000,
        diskonPersen: 0,
        jumlah: 1000 * (firstProd?.hargaJualDefault || 5000),
      },
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Calculations
  const subtotal = items.reduce((acc, item) => acc + item.jumlah, 0);
  const ppnPersen = companySettings.ppnPersenDefault || 11;
  const ppnNominal = Math.round((subtotal * ppnPersen) / 100);
  const grandTotal = subtotal + ppnNominal + (Number(ongkosKirim) || 0);

  const handleSave = (andCreatePOV = false) => {
    setErrorMessage('');
    if (!currentCustomer) {
      setErrorMessage('Pilih Customer terlebih dahulu.');
      return;
    }
    if (items.some((i) => !i.productId || i.qty <= 0)) {
      setErrorMessage('Mohon lengkapi barang dan kuantitas valid (kuantitas harus lebih dari 0).');
      return;
    }

    if (editData) {
      updatePOCustomer(editData.id, {
        nomorReferensi: nomorReferensi || nomorPO,
        customerId: currentCustomer.id,
        customerName: currentCustomer.namaCustomer,
        customerAddress: currentCustomer.alamat + ', ' + currentCustomer.kota,
        tanggalPO,
        terminPembayaran,
        rencanaPengiriman,
        items,
        subtotal,
        diskonTotal: 0,
        ppnPersen,
        ppnNominal,
        ongkosKirim: Number(ongkosKirim) || 0,
        grandTotal,
        shipTo: shipTo.trim() || undefined,
        catatan,
      });

      onClose();

      if (andCreatePOV && onSuccessSaveAndCreatePOV) {
        onSuccessSaveAndCreatePOV(editData.id);
      }
    } else {
      const createdPOC = createPOCustomer({
        nomorPO,
        nomorReferensi: nomorReferensi || nomorPO,
        customerId: currentCustomer.id,
        customerName: currentCustomer.namaCustomer,
        customerAddress: currentCustomer.alamat + ', ' + currentCustomer.kota,
        tanggalPO,
        terminPembayaran,
        rencanaPengiriman,
        items,
        subtotal,
        diskonTotal: 0,
        ppnPersen,
        ppnNominal,
        ongkosKirim: Number(ongkosKirim) || 0,
        grandTotal,
        shipTo: shipTo.trim() || undefined,
        catatan,
      });

      onClose();

      if (andCreatePOV && onSuccessSaveAndCreatePOV) {
        onSuccessSaveAndCreatePOV(createdPOC.id);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-5xl w-full my-8 overflow-hidden">
        {/* HEADER */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${editData ? 'bg-amber-500' : 'bg-blue-600'}`}>
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-blue-300 uppercase tracking-wider">
                {editData ? 'Mode Edit Dokumen' : 'Dokumen Pertama (Master Trigger)'}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold">
                {editData ? `Edit PO Customer: ${editData.nomorReferensi || editData.nomorPO}` : 'Form Input PO Customer'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ERROR NOTIFICATION */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* FORM CONTENT */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* SECTION 1: CUSTOMER & PO INFO */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor PO Internal</label>
              <input
                type="text"
                value={nomorPO}
                readOnly
                className="w-full bg-slate-200/80 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nomor Referensi PO Customer <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={nomorReferensi}
                onChange={(e) => setNomorReferensi(e.target.value)}
                placeholder="Contoh: PO-2026/08-00033"
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-blue-700 focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Customer <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.namaCustomer} ({c.kodeCustomer})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal PO</label>
                <input
                  type="date"
                  value={tanggalPO}
                  onChange={(e) => setTanggalPO(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Termin Pembayaran</label>
                <select
                  value={terminPembayaran}
                  onChange={(e) => setTerminPembayaran(e.target.value as PaymentTerm)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="tempo_30_hari">Tempo 30 Hari (Net 30)</option>
                  <option value="tempo_14_hari">Tempo 14 Hari</option>
                  <option value="tempo_45_hari">Tempo 45 Hari</option>
                  <option value="tempo_60_hari">Tempo 60 Hari</option>
                  <option value="cash">Cash / Tunai</option>
                  <option value="cbd">Cash Before Delivery (CBD)</option>
                  <option value="cod">Cash On Delivery (COD)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Rencana Pengiriman</label>
                <input
                  type="date"
                  value={rencanaPengiriman}
                  onChange={(e) => setRencanaPengiriman(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {currentCustomer && (
              <div className="sm:col-span-3 text-xs text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200">
                <span className="font-semibold text-slate-700">Alamat Kirim: </span>
                {currentCustomer.alamat}, {currentCustomer.kota} • Telp: {currentCustomer.telepon} • PIC: {currentCustomer.kontakPerson}
              </div>
            )}
          </div>

          {/* SECTION 2: DETAIL BARANG */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <Calculator className="w-4 h-4 text-blue-600" /> Detail Barang Pesanan
              </h3>
              <button
                type="button"
                onClick={addItemRow}
                className="flex items-center gap-1 text-xs px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Baris Barang
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3 w-48">Barang</th>
                    <th className="p-3 w-28 text-right">Qty</th>
                    <th className="p-3 w-20">Satuan</th>
                    <th className="p-3 w-28 text-right">Harga (Rp)</th>
                    <th className="p-3 w-20 text-right">Diskon %</th>
                    <th className="p-3 w-32 text-right">Jumlah (Rp)</th>
                    <th className="p-3">Keterangan</th>
                    <th className="p-3 w-10 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-2.5">
                        <select
                          value={item.productId}
                          onChange={(e) => handleProductChange(idx, e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-semibold focus:ring-1 focus:ring-blue-500"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.namaBarang} ({p.kodeBarang})
                            </option>
                          ))}
                        </select>
                        <div className="text-[10px] text-slate-400 mt-0.5 truncate">{item.spesifikasi}</div>
                      </td>
                      <td className="p-2.5 text-right">
                        <input
                          type="number"
                          value={item.qty}
                          onChange={(e) => handleItemFieldChange(idx, 'qty', e.target.value)}
                          min="1"
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-mono font-bold text-right focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-2.5">
                        <select
                          value={item.satuan}
                          onChange={(e) => handleItemFieldChange(idx, 'satuan', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs focus:ring-1 focus:ring-blue-500"
                        >
                          {units.map((u) => (
                            <option key={u.id} value={u.kodeSatuan}>
                              {u.kodeSatuan}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-2.5 text-right">
                        <input
                          type="number"
                          value={item.harga}
                          onChange={(e) => handleItemFieldChange(idx, 'harga', e.target.value)}
                          min="0"
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-mono text-right focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-2.5 text-right">
                        <input
                          type="number"
                          value={item.diskonPersen}
                          onChange={(e) => handleItemFieldChange(idx, 'diskonPersen', e.target.value)}
                          min="0"
                          max="100"
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs font-mono text-right focus:ring-1 focus:ring-blue-500"
                        />
                      </td>
                      <td className="p-2.5 text-right font-mono font-extrabold text-slate-800">
                        {item.jumlah.toLocaleString()}
                      </td>
                      <td className="p-2.5">
                        <input
                          type="text"
                          value={item.keterangan || ''}
                          onChange={(e) => handleItemFieldChange(idx, 'keterangan', e.target.value)}
                          placeholder="Catatan..."
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-xs"
                        />
                      </td>
                      <td className="p-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          disabled={items.length <= 1}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg disabled:opacity-30"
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

          {/* SECTION 3: SUMMARY & TOTAL CALCULATIONS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ship To / Alamat Pengiriman (Manual - Opsional)
                </label>
                <textarea
                  rows={2}
                  value={shipTo}
                  onChange={(e) => setShipTo(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-blue-100"
                  placeholder="Ketik alamat Ship To secara manual (kosongkan jika tidak perlu)..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Keterangan / Catatan Tambahan PO (Manual)
                </label>
                <textarea
                  rows={3}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800 focus:ring-2 focus:ring-blue-100"
                  placeholder="Ketik keterangan/catatan surat secara manual..."
                />
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-mono font-semibold">Rp {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>PPN ({ppnPersen}%):</span>
                <span className="font-mono font-semibold">Rp {ppnNominal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span>Ongkos Kirim:</span>
                <input
                  type="number"
                  value={ongkosKirim}
                  onChange={(e) => setOngkosKirim(Number(e.target.value) || 0)}
                  className="w-28 bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-mono text-right"
                />
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-extrabold text-slate-900">
                <span>Grand Total:</span>
                <span className="text-blue-700 font-mono text-base">Rp {grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* FOOTER ACTIONS (3 BUTTONS AS REQUESTED IN SPEC) */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
          >
            Batal
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* [Simpan] */}
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editData ? 'Simpan Perubahan' : 'Simpan PO'}</span>
            </button>

            {/* [Simpan & Buat PO Vendor] */}
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{editData ? 'Perbarui & Lanjut PO Vendor' : 'Simpan & Buat PO Vendor'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
