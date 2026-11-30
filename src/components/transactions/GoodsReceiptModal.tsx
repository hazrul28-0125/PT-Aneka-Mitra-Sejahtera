import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { GoodsReceipt, GoodsReceiptItem, ItemCondition } from '../../types';
import {
  X,
  Sparkles,
  PackageCheck,
  Save,
  Printer,
  Calendar,
  Layers,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

interface GoodsReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: GoodsReceipt | null;
  prefillPOVendorId?: string | null;
  onSuccessSaveAndCreateSJ?: (pocId: string) => void;
}

export const GoodsReceiptModal: React.FC<GoodsReceiptModalProps> = ({
  isOpen,
  onClose,
  editData,
  prefillPOVendorId,
  onSuccessSaveAndCreateSJ,
}) => {
  const {
    poVendors,
    vendors,
    products,
    createGoodsReceipt,
    updateGoodsReceipt,
    getNextTTBNumber,
    companySettings,
  } = useApp();

  const [poVendorId, setPOVendorId] = useState<string>(prefillPOVendorId || (poVendors[0]?.id || ''));
  const currentPOV = poVendors.find((p) => p.id === poVendorId);
  const currentVendor = currentPOV ? vendors.find((v) => v.id === currentPOV.vendorId) : vendors[0];

  const [nomorTTB, setNomorTTB] = useState<string>(() => getNextTTBNumber(currentVendor?.kodeVendor || 'VND'));
  const [tanggalPenerimaan, setTanggalPenerimaan] = useState<string>(new Date().toISOString().split('T')[0]);
  const [penerima, setPenerima] = useState<string>('Opie');
  const [gudangTujuan, setGudangTujuan] = useState<string>('Gudang Utama AMS - Cikarang Blok B2');
  const [nomorSuratJalanVendor, setNomorSuratJalanVendor] = useState<string>('64834');
  const [driver, setDriver] = useState<string>('Udin');
  const [ekspedisi, setEkspedisi] = useState<string>('Indah Berlian Utama');
  const [nopol, setNopol] = useState<string>('BE 8275 AUE');
  const [catatan, setCatatan] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Items
  const [items, setItems] = useState<GoodsReceiptItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    if (editData) {
      setNomorTTB(editData.nomorTTB);
      setPOVendorId(editData.poVendorId);
      setTanggalPenerimaan(editData.tanggalPenerimaan);
      setPenerima(editData.penerima);
      setGudangTujuan(editData.gudangTujuan);
      setNomorSuratJalanVendor(editData.nomorSuratJalanVendor || '');
      setDriver(editData.driver || '');
      setEkspedisi(editData.ekspedisi || '');
      setNopol(editData.nopol || '');
      setCatatan(editData.catatan || '');
      setItems(editData.items && editData.items.length > 0 ? [...editData.items] : []);
    } else if (currentPOV) {
      const vend = vendors.find((v) => v.id === currentPOV.vendorId);
      setNomorTTB(getNextTTBNumber(vend?.kodeVendor || 'VND'));
      setCatatan('');

      const mapped: GoodsReceiptItem[] = currentPOV.items.map((povItem, idx) => {
        // Default received qty: if 10.000 suggest 2.560 or full qty
        const defaultRecQty = povItem.qty === 10000 ? 2560 : povItem.qty;
        return {
          id: `gri-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}-${povItem.productId}`,
          productId: povItem.productId,
          kodeBarang: povItem.kodeBarang,
          namaBarang: povItem.namaBarang,
          satuan: povItem.satuan,
          qtyPO: povItem.qty,
          qtyDiterima: defaultRecQty,
          kondisi: 'Baik',
          keteranganPackaging: '',
        };
      });
      setItems(mapped);
    }
  }, [poVendorId, isOpen, editData]);

  if (!isOpen) return null;

  const handleQtyReceivedChange = (index: number, val: number) => {
    setItems((prev) => {
      const updated = [...prev];
      const it = { ...updated[index], qtyDiterima: val };
      updated[index] = it;
      return updated;
    });
  };

  const handleConditionChange = (index: number, cond: ItemCondition) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], kondisi: cond };
      return updated;
    });
  };

  const handlePackagingChange = (index: number, pkg: string) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], keteranganPackaging: pkg };
      return updated;
    });
  };

  const handleSave = (andCreateSJ = false) => {
    setErrorMessage('');
    if (!currentPOV) {
      setErrorMessage('Pilih PO Vendor terlebih dahulu.');
      return;
    }

    if (items.some((i) => !i.productId || i.qtyDiterima < 0)) {
      setErrorMessage('Mohon pastikan kuantitas diterima valid.');
      return;
    }

    if (editData) {
      updateGoodsReceipt(editData.id, {
        tanggalPenerimaan,
        penerima,
        gudangTujuan,
        nomorSuratJalanVendor,
        driver,
        ekspedisi,
        nopol,
        items,
        catatan,
      });

      onClose();

      if (andCreateSJ && currentPOV.poCustomerId && onSuccessSaveAndCreateSJ) {
        onSuccessSaveAndCreateSJ(currentPOV.poCustomerId);
      }
    } else {
      const createdTTB = createGoodsReceipt({
        nomorTTB,
        poVendorId: currentPOV.id,
        nomorPOVendor: currentPOV.nomorPOVendor,
        poCustomerId: currentPOV.poCustomerId,
        poCustomerNomorRef: currentPOV.poCustomerNomorRef,
        vendorId: currentPOV.vendorId,
        vendorName: currentPOV.vendorName,
        tanggalPenerimaan,
        penerima,
        gudangTujuan,
        nomorSuratJalanVendor,
        driver,
        ekspedisi,
        nopol,
        items,
        catatan,
      });

      onClose();

      if (andCreateSJ && currentPOV.poCustomerId && onSuccessSaveAndCreateSJ) {
        onSuccessSaveAndCreateSJ(currentPOV.poCustomerId);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full my-8 overflow-hidden">
        {/* HEADER */}
        <div className="bg-amber-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${editData ? 'bg-amber-500' : 'bg-amber-600'}`}>
              <PackageCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                {editData ? 'Mode Edit Dokumen' : 'Dokumen Tahap 3: Penerimaan Barang & Update Stok'}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold">
                {editData ? `Edit Tanda Terima Barang: ${editData.nomorTTB}` : 'Form Tanda Terima Barang (TTB)'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-amber-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ERROR NOTIFICATION */}
        {errorMessage && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        {/* STOK PREVIEW BANNER */}
        <div className="bg-amber-50 px-6 py-3 border-b border-amber-100 flex flex-wrap items-center justify-between text-xs text-amber-900 gap-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-600" />
            <span>
              {editData
                ? 'Perubahan kuantitas diterima akan menyesuaikan stok fisik barang.'
                : 'Menyimpan TTB akan otomatis menambah stok barang di gudang secara real-time.'}
            </span>
          </div>
          <span className="font-mono font-bold bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded">
            Stock Movement
          </span>
        </div>

        {/* FORM CONTENT */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* SECTION 1: HEADER INFO */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilih PO Vendor Referensi <span className="text-emerald-600 font-normal">(Auto Fill)</span>
              </label>
              <select
                value={poVendorId}
                onChange={(e) => setPOVendorId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-amber-100"
              >
                {poVendors.map((pov) => (
                  <option key={pov.id} value={pov.id}>
                    {pov.nomorPOVendor} — {pov.vendorName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor TTB Otomatis</label>
              <input
                type="text"
                value={nomorTTB}
                onChange={(e) => setNomorTTB(e.target.value)}
                className="w-full bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-xs font-mono font-extrabold text-amber-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Penerimaan</label>
              <input
                type="date"
                value={tanggalPenerimaan}
                onChange={(e) => setTanggalPenerimaan(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
              />
            </div>

            <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Number SJ (Vendor)</label>
                <input
                  type="text"
                  value={nomorSuratJalanVendor}
                  onChange={(e) => setNomorSuratJalanVendor(e.target.value)}
                  placeholder="Contoh: 64834"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Driver / Supir</label>
                <input
                  type="text"
                  value={driver}
                  onChange={(e) => setDriver(e.target.value)}
                  placeholder="Contoh: Udin"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ekspedisi</label>
                <input
                  type="text"
                  value={ekspedisi}
                  onChange={(e) => setEkspedisi(e.target.value)}
                  placeholder="Contoh: Indah Berlian Utama"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">NOPOL Kendaraan</label>
                <input
                  type="text"
                  value={nopol}
                  onChange={(e) => setNopol(e.target.value)}
                  placeholder="Contoh: BE 8275 AUE"
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800 font-mono"
                />
              </div>
            </div>

            <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Staff / Petugas Penerima Gudang</label>
                <input
                  type="text"
                  value={penerima}
                  onChange={(e) => setPenerima(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gudang Tujuan Masuk</label>
                <input
                  type="text"
                  value={gudangTujuan}
                  onChange={(e) => setGudangTujuan(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: DETAIL PENERIMAAN FISIK */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-amber-600" /> Detail Kuantitas Aktual Diterima & Kondisi
            </h3>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3">Barang (Auto)</th>
                    <th className="p-3 w-28 text-right">Qty PO</th>
                    <th className="p-3 w-32 text-right">Qty Diterima Aktual</th>
                    <th className="p-3 w-36">Kondisi Barang</th>
                    <th className="p-3">Keterangan Kemasan / Packing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((it, idx) => {
                    const prod = products.find((p) => p.id === it.productId);
                    const currentStock = prod ? prod.stokSaatIni : 5000;
                    const stockAfter = currentStock + (Number(it.qtyDiterima) || 0);

                    return (
                      <tr key={it.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <div className="font-bold text-slate-800">{it.namaBarang}</div>
                          <div className="text-[10px] text-slate-400 font-mono">Kode: {it.kodeBarang}</div>
                          {/* Live Stock preview badge */}
                          <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 bg-blue-50 text-blue-800 text-[10px] rounded-md font-medium">
                            <span>Stok sekarang: {currentStock.toLocaleString()}</span>
                            <span>→</span>
                            <span className="font-bold text-emerald-700">Setelah TTB: {stockAfter.toLocaleString()} PCS</span>
                          </div>
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-500">
                          {it.qtyPO.toLocaleString()} {it.satuan}
                        </td>
                        <td className="p-3 text-right">
                          <input
                            type="number"
                            value={it.qtyDiterima}
                            onChange={(e) => handleQtyReceivedChange(idx, Number(e.target.value) || 0)}
                            min="1"
                            className="w-full bg-white border border-amber-300 rounded-lg p-1.5 text-xs font-mono font-bold text-amber-900 text-right focus:ring-2 focus:ring-amber-200"
                          />
                        </td>
                        <td className="p-3">
                          <select
                            value={it.kondisi}
                            onChange={(e) => handleConditionChange(idx, e.target.value as ItemCondition)}
                            className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs font-semibold focus:ring-1 focus:ring-amber-500"
                          >
                            <option value="Baik">Baik (Sesuai Standar)</option>
                            <option value="Rusak Sebagian">Rusak Sebagian</option>
                            <option value="Rusak Total">Rusak Total (Tolak)</option>
                            <option value="Perlu Sortir">Perlu Sortir Ulang</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={it.keteranganPackaging || ''}
                            onChange={(e) => handlePackagingChange(idx, e.target.value)}
                            placeholder="Contoh: 256 ikat @10pcs..."
                            className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 3: CATATAN */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Penerimaan Gudang</label>
            <textarea
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800"
              placeholder="Catatan fisik, nomor segel kontainer, kondisi armada pengirim..."
            />
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
          >
            Batal
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editData ? 'Simpan Perubahan' : 'Simpan TTB & Update Stok'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSave(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
              <span>{editData ? 'Perbarui & Lanjut Surat Jalan' : 'Simpan & Buat Surat Jalan'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
