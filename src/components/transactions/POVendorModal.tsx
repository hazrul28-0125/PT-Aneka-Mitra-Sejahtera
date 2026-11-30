import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { POVendor, POVendorItem, PaymentTerm } from '../../types';
import {
  X,
  Sparkles,
  Building2,
  Save,
  Printer,
  Calendar,
  ArrowRight,
  PackageCheck,
  CheckCircle2,
} from 'lucide-react';

interface POVendorModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: POVendor | null;
  prefillPOCustomerId?: string | null;
  onSuccessSaveAndCreateTTB?: (povId: string) => void;
}

export const POVendorModal: React.FC<POVendorModalProps> = ({
  isOpen,
  onClose,
  editData,
  prefillPOCustomerId,
  onSuccessSaveAndCreateTTB,
}) => {
  const {
    vendors,
    customers,
    products,
    poCustomers,
    createPOVendor,
    updatePOVendor,
    getNextPOVendorNumber,
    companySettings,
  } = useApp();

  const prefillPOC = prefillPOCustomerId ? poCustomers.find((p) => p.id === prefillPOCustomerId) : null;
  const prefillCustomer = prefillPOC ? customers.find((c) => c.id === prefillPOC.customerId) : customers[0];

  const [selectedVendorId, setSelectedVendorId] = useState<string>(vendors[0]?.id || '');
  const [poCustomerId, setPOCustomerId] = useState<string>(prefillPOCustomerId || (poCustomers[0]?.id || ''));
  const [tanggalPO, setTanggalPO] = useState<string>(new Date().toISOString().split('T')[0]);
  const [rdd, setRdd] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 6);
    return d.toISOString().split('T')[0];
  });
  const [termin, setTermin] = useState<PaymentTerm>('tempo_30_hari');
  const [selectedAddressIdx, setSelectedAddressIdx] = useState<number>(0);
  const [shipTo, setShipTo] = useState<string>('');
  const [catatan, setCatatan] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Auto generated number based on customer code
  const currentCust = poCustomerId ? poCustomers.find((p) => p.id === poCustomerId) : null;
  const custCode = currentCust ? customers.find((c) => c.id === currentCust.customerId)?.kodeCustomer || 'GEN' : 'RTF';
  const [nomorPOVendor, setNomorPOVendor] = useState<string>(() => getNextPOVendorNumber(custCode));

  // Items
  const [items, setItems] = useState<POVendorItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    if (editData) {
      setSelectedVendorId(editData.vendorId);
      setPOCustomerId(editData.poCustomerId || '');
      setTanggalPO(editData.tanggalPO);
      setRdd(editData.rdd);
      setTermin(editData.termin);
      setShipTo(editData.shipTo || '');
      setCatatan(editData.catatan || '');
      setNomorPOVendor(editData.nomorPOVendor);
      setSelectedAddressIdx(0);
      setItems(editData.items && editData.items.length > 0 ? [...editData.items] : []);
    } else if (currentCust) {
      setNomorPOVendor(getNextPOVendorNumber(custCode));
      setShipTo('');
      setCatatan('');
      setSelectedAddressIdx(0);
      // Auto populate items from PO Customer with product default buy prices
      const mappedItems: POVendorItem[] = currentCust.items.map((pocItem) => {
        const prod = products.find((p) => p.id === pocItem.productId);
        const buyPrice = prod ? prod.hargaBeliDefault : 4883;
        return {
          id: `povi-${Date.now()}-${pocItem.productId}`,
          productId: pocItem.productId,
          kodeBarang: pocItem.kodeBarang,
          namaBarang: pocItem.namaBarang,
          spesifikasi: pocItem.spesifikasi,
          satuan: pocItem.satuan,
          qty: pocItem.qty,
          hargaBeli: buyPrice,
          jumlah: pocItem.qty * buyPrice,
          keterangan: '',
        };
      });
      setItems(mappedItems);
    } else {
      const firstProd = products[0];
      setItems([
        {
          id: `povi-1`,
          productId: firstProd?.id || '',
          kodeBarang: firstProd?.kodeBarang || '',
          namaBarang: firstProd?.namaBarang || 'Box Medium',
          spesifikasi: firstProd?.spesifikasi || '',
          satuan: firstProd?.satuan || 'PCS',
          qty: 10000,
          hargaBeli: firstProd?.hargaBeliDefault || 4883,
          jumlah: 10000 * (firstProd?.hargaBeliDefault || 4883),
        },
      ]);
    }
  }, [poCustomerId, isOpen, editData]);

  if (!isOpen) return null;

  const currentVendor = vendors.find((v) => v.id === selectedVendorId);

  const vendorAddressOptions = currentVendor
    ? [
        {
          label: 'Alamat Utama',
          alamat: currentVendor.alamat,
          kota: currentVendor.kota,
        },
        ...(currentVendor.daftarAlamat || []).map((a, i) => ({
          label: a.label || `Alamat ${i + 2}`,
          alamat: a.alamat,
          kota: a.kota,
        })),
      ]
    : [];

  const chosenVendorAddr = vendorAddressOptions[selectedAddressIdx] || vendorAddressOptions[0];

  const handleItemKeteranganChange = (index: number, val: string) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], keterangan: val };
      return updated;
    });
  };

  const handlePriceChange = (index: number, newPrice: number) => {
    setItems((prev) => {
      const updated = [...prev];
      const it = { ...updated[index], hargaBeli: newPrice, jumlah: updated[index].qty * newPrice };
      updated[index] = it;
      return updated;
    });
  };

  const handleQtyChange = (index: number, newQty: number) => {
    setItems((prev) => {
      const updated = [...prev];
      const it = { ...updated[index], qty: newQty, jumlah: newQty * updated[index].hargaBeli };
      updated[index] = it;
      return updated;
    });
  };

  const subtotal = items.reduce((acc, i) => acc + i.jumlah, 0);
  const ppnNominal = Math.round((subtotal * 11) / 100);
  const grandTotal = subtotal + ppnNominal;

  const handleSave = (andCreateTTB = false) => {
    setErrorMessage('');
    if (!currentVendor) {
      setErrorMessage('Pilih Vendor terlebih dahulu.');
      return;
    }

    if (items.some((i) => !i.productId || i.qty <= 0)) {
      setErrorMessage('Mohon pastikan kuantitas barang valid.');
      return;
    }

    if (editData) {
      updatePOVendor(editData.id, {
        vendorId: currentVendor.id,
        vendorName: currentVendor.namaVendor,
        vendorAddress: chosenVendorAddr ? chosenVendorAddr.alamat : currentVendor.alamat,
        vendorCity: chosenVendorAddr ? chosenVendorAddr.kota : currentVendor.kota,
        shipTo: shipTo.trim() || undefined,
        tanggalPO,
        rdd,
        items,
        subtotal,
        ppnNominal,
        grandTotal,
        termin,
        catatan,
      });

      onClose();

      if (andCreateTTB && onSuccessSaveAndCreateTTB) {
        onSuccessSaveAndCreateTTB(editData.id);
      }
    } else {
      const createdPOV = createPOVendor({
        nomorPOVendor,
        poCustomerId: currentCust?.id,
        poCustomerNomorRef: currentCust?.nomorReferensi,
        customerId: currentCust?.customerId,
        customerName: currentCust?.customerName,
        vendorId: currentVendor.id,
        vendorName: currentVendor.namaVendor,
        vendorAddress: chosenVendorAddr ? chosenVendorAddr.alamat : currentVendor.alamat,
        vendorCity: chosenVendorAddr ? chosenVendorAddr.kota : currentVendor.kota,
        shipTo: shipTo.trim() || undefined,
        tanggalPO,
        rdd,
        items,
        subtotal,
        ppnNominal,
        grandTotal,
        termin,
        catatan,
      });

      onClose();

      if (andCreateTTB && onSuccessSaveAndCreateTTB) {
        onSuccessSaveAndCreateTTB(createdPOV.id);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full my-8 overflow-hidden">
        {/* HEADER */}
        <div className="bg-emerald-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${editData ? 'bg-amber-500' : 'bg-emerald-600'}`}>
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
                {editData ? 'Mode Edit Dokumen' : 'Dokumen Tahap 2: Otomatis dari PO Customer'}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold">
                {editData ? `Edit PO Vendor: ${editData.nomorPOVendor}` : 'Form Pembuatan PO Vendor'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-emerald-800 rounded-xl transition-colors cursor-pointer"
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

        {/* AUTO PULL BANNER */}
        {!editData && (
          <div className="bg-emerald-50 px-6 py-3 border-b border-emerald-100 flex items-center justify-between text-xs text-emerald-800">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>
                Customer, Barang, Spesifikasi & Qty <strong>terisi otomatis</strong> dari PO Customer. Anda tidak perlu mengetik ulang.
              </span>
            </div>
            <span className="font-mono font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
              Zero Re-typing
            </span>
          </div>
        )}

        {/* FORM CONTENT */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* SECTION 1: AUTO FILLED REFERENCES & VENDOR SELECTION */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilih PO Customer Sumber <span className="text-blue-600 font-normal">(Auto Fill)</span>
              </label>
              <select
                value={poCustomerId}
                onChange={(e) => setPOCustomerId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-100"
              >
                {poCustomers.map((poc) => (
                  <option key={poc.id} value={poc.id}>
                    {poc.nomorReferensi} — {poc.customerName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor PO Vendor Otomatis</label>
              <input
                type="text"
                value={nomorPOVendor}
                onChange={(e) => setNomorPOVendor(e.target.value)}
                className="w-full bg-emerald-50 border border-emerald-300 rounded-xl px-3 py-2 text-xs font-mono font-extrabold text-emerald-800 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilih Vendor / Pabrik <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedVendorId}
                onChange={(e) => {
                  setSelectedVendorId(e.target.value);
                  setSelectedAddressIdx(0);
                }}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-emerald-100"
              >
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.namaVendor} ({v.kodeVendor})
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
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  RDD (Required Delivery Date) <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={rdd}
                  onChange={(e) => setRdd(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-emerald-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Termin Pembayaran</label>
                <select
                  value={termin}
                  onChange={(e) => setTermin(e.target.value as PaymentTerm)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                >
                  <option value="tempo_30_hari">Tempo 30 Hari</option>
                  <option value="tempo_14_hari">Tempo 14 Hari</option>
                  <option value="tempo_45_hari">Tempo 45 Hari</option>
                  <option value="cash">Tunai / CBD</option>
                </select>
              </div>
            </div>

            {currentVendor && (
              <div className="sm:col-span-3 space-y-2">
                {vendorAddressOptions.length > 1 && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Pilih Alamat / Kota Tujuan Vendor ({vendorAddressOptions.length} Lokasi Tersedia)
                    </label>
                    <select
                      value={selectedAddressIdx}
                      onChange={(e) => setSelectedAddressIdx(Number(e.target.value))}
                      className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-100"
                    >
                      {vendorAddressOptions.map((opt, idx) => (
                        <option key={idx} value={idx}>
                          [{opt.label}] {opt.alamat} — {opt.kota}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="text-xs text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200">
                  <span className="font-semibold text-slate-700">Info Vendor: </span>
                  {chosenVendorAddr?.alamat}, {chosenVendorAddr?.kota} • Telp: {currentVendor.telepon} • PIC: {currentVendor.kontakPerson}
                </div>
              </div>
            )}
          </div>

          {/* SECTION 2: DETAIL BARANG & HARGA BELI */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600" /> Detail Barang & Harga Beli Pabrik
            </h3>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3">Barang & Spesifikasi (Auto)</th>
                    <th className="p-3 w-28 text-right">Qty Pesanan</th>
                    <th className="p-3 w-20">Satuan</th>
                    <th className="p-3 w-36 text-right">Harga Beli Pabrik (Rp)</th>
                    <th className="p-3 w-36 text-right">Jumlah (Rp)</th>
                    <th className="p-3">Keterangan (Manual)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((it, idx) => (
                    <tr key={it.id} className="hover:bg-slate-50">
                      <td className="p-3">
                        <div className="font-bold text-slate-800">{it.namaBarang}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{it.spesifikasi}</div>
                      </td>
                      <td className="p-3 text-right">
                        <input
                          type="number"
                          value={it.qty}
                          onChange={(e) => handleQtyChange(idx, Number(e.target.value) || 0)}
                          className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs font-mono font-bold text-right"
                        />
                      </td>
                      <td className="p-3 font-semibold text-slate-600">{it.satuan}</td>
                      <td className="p-3 text-right">
                        <input
                          type="number"
                          value={it.hargaBeli}
                          onChange={(e) => handlePriceChange(idx, Number(e.target.value) || 0)}
                          className="w-full bg-white border border-emerald-300 rounded-lg p-1.5 text-xs font-mono font-bold text-emerald-800 text-right focus:ring-2 focus:ring-emerald-200"
                        />
                      </td>
                      <td className="p-3 text-right font-mono font-extrabold text-slate-800">
                        {it.jumlah.toLocaleString()}
                      </td>
                      <td className="p-3">
                        <input
                          type="text"
                          value={it.keterangan || ''}
                          onChange={(e) => handleItemKeteranganChange(idx, e.target.value)}
                          placeholder="Ketik keterangan manual..."
                          className="w-full bg-white border border-slate-300 rounded-lg p-1.5 text-xs"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 3: TOTAL, SHIP TO & CATATAN */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Ship To / Alamat Pengiriman (Manual - Kosongkan jika tidak perlu)
                </label>
                <textarea
                  rows={2}
                  value={shipTo}
                  onChange={(e) => setShipTo(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800"
                  placeholder="Ketik alamat Ship To secara manual (opsional)..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Keterangan / Catatan Surat PO Vendor (Manual)
                </label>
                <textarea
                  rows={3}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800"
                  placeholder="Ketik keterangan/catatan surat secara manual..."
                />
              </div>
            </div>

            <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal Pembelian:</span>
                <span className="font-mono font-semibold">Rp {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>PPN 11%:</span>
                <span className="font-mono font-semibold">Rp {ppnNominal.toLocaleString()}</span>
              </div>
              <div className="pt-2 border-t border-emerald-200 flex justify-between text-sm font-extrabold text-slate-900">
                <span>Grand Total PO Vendor:</span>
                <span className="text-emerald-800 font-mono text-base">Rp {grandTotal.toLocaleString()}</span>
              </div>
            </div>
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
            {/* [Simpan PO Vendor] */}
            <button
              type="button"
              onClick={() => handleSave(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editData ? 'Simpan Perubahan' : 'Simpan PO Vendor'}</span>
            </button>

            {/* [Simpan & Terima Barang (TTB)] */}
            <button
              type="button"
              onClick={() => handleSave(true)}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <PackageCheck className="w-3.5 h-3.5" />
              <span>{editData ? 'Perbarui & Lanjut TTB' : 'Simpan & Terima Barang (TTB)'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
