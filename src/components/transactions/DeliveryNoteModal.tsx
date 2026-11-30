import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { DeliveryNote, DeliveryNoteItem } from '../../types';
import {
  X,
  Sparkles,
  Truck,
  Save,
  Printer,
  Calendar,
  Layers,
  ArrowRight,
  TrendingDown,
  UserCheck,
} from 'lucide-react';

interface DeliveryNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: DeliveryNote | null;
  prefillPOCustomerId?: string | null;
  onSuccessSaveAndCreateInvoice?: (sjId: string) => void;
}

export const DeliveryNoteModal: React.FC<DeliveryNoteModalProps> = ({
  isOpen,
  onClose,
  editData,
  prefillPOCustomerId,
  onSuccessSaveAndCreateInvoice,
}) => {
  const {
    poCustomers,
    customers,
    products,
    drivers,
    vehicles,
    createDeliveryNote,
    updateDeliveryNote,
    getNextSJNumber,
    companySettings,
  } = useApp();

  const [poCustomerId, setPOCustomerId] = useState<string>(prefillPOCustomerId || (poCustomers[0]?.id || ''));
  const currentPOC = poCustomers.find((p) => p.id === poCustomerId);
  const currentCustomer = currentPOC ? customers.find((c) => c.id === currentPOC.customerId) : customers[0];

  const custCode = currentCustomer?.kodeCustomer || 'RTF';
  const [nomorSuratJalan, setNomorSuratJalan] = useState<string>(() => getNextSJNumber(custCode));
  const [tanggalKirim, setTanggalKirim] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedDriverId, setSelectedDriverId] = useState<string>(drivers[0]?.id || '');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id || '');
  const [catatan, setCatatan] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Items
  const [items, setItems] = useState<DeliveryNoteItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    if (editData) {
      setNomorSuratJalan(editData.nomorSuratJalan);
      setPOCustomerId(editData.poCustomerId);
      setTanggalKirim(editData.tanggalKirim);
      setSelectedDriverId(editData.driverId);
      setSelectedVehicleId(editData.vehicleId);
      setCatatan(editData.catatan || '');
      setItems(editData.items && editData.items.length > 0 ? [...editData.items] : []);
    } else if (currentPOC) {
      setNomorSuratJalan(getNextSJNumber(custCode));
      setCatatan('');
      const mapped: DeliveryNoteItem[] = currentPOC.items.map((pocItem, idx) => {
        const defaultQtyKirim = pocItem.qty === 10000 ? 2560 : pocItem.qty;
        return {
          id: `dni-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}-${pocItem.productId}`,
          productId: pocItem.productId,
          kodeBarang: pocItem.kodeBarang,
          namaBarang: pocItem.namaBarang,
          spesifikasi: pocItem.spesifikasi,
          satuan: pocItem.satuan,
          qtyKirim: defaultQtyKirim,
          keterangan: '',
        };
      });
      setItems(mapped);
    }
  }, [poCustomerId, isOpen, editData]);

  if (!isOpen) return null;

  const currentDriver = drivers.find((d) => d.id === selectedDriverId);
  const currentVehicle = vehicles.find((v) => v.id === selectedVehicleId);

  const handleQtyKirimChange = (index: number, val: number) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], qtyKirim: val };
      return updated;
    });
  };

  const handleSave = (andCreateInv = false) => {
    setErrorMessage('');
    if (!currentPOC || !currentCustomer) {
      setErrorMessage('Pilih PO Customer terlebih dahulu.');
      return;
    }
    if (!currentDriver || !currentVehicle) {
      setErrorMessage('Pilih Driver dan Kendaraan Armada.');
      return;
    }
    if (items.some((i) => !i.productId || i.qtyKirim <= 0)) {
      setErrorMessage('Mohon pastikan kuantitas kirim barang valid (lebih dari 0).');
      return;
    }

    if (editData) {
      updateDeliveryNote(editData.id, {
        tanggalKirim,
        driverId: currentDriver.id,
        namaDriver: currentDriver.namaDriver,
        vehicleId: currentVehicle.id,
        noPolisi: currentVehicle.noPolisi,
        jenisKendaraan: currentVehicle.jenisKendaraan,
        items,
        catatan,
      });

      onClose();

      if (andCreateInv && onSuccessSaveAndCreateInvoice) {
        onSuccessSaveAndCreateInvoice(editData.id);
      }
    } else {
      const createdSJ = createDeliveryNote({
        nomorSuratJalan,
        poCustomerId: currentPOC.id,
        poCustomerNomorRef: currentPOC.nomorReferensi,
        customerId: currentCustomer.id,
        customerName: currentCustomer.namaCustomer,
        alamatKirim: currentCustomer.alamat + ', ' + currentCustomer.kota,
        tanggalKirim,
        driverId: currentDriver.id,
        namaDriver: currentDriver.namaDriver,
        vehicleId: currentVehicle.id,
        noPolisi: currentVehicle.noPolisi,
        jenisKendaraan: currentVehicle.jenisKendaraan,
        items,
        catatan,
      });

      onClose();

      if (andCreateInv && onSuccessSaveAndCreateInvoice) {
        onSuccessSaveAndCreateInvoice(createdSJ.id);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full my-8 overflow-hidden">
        {/* HEADER */}
        <div className="bg-indigo-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${editData ? 'bg-amber-500' : 'bg-indigo-600'}`}>
              <Truck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">
                {editData ? 'Mode Edit Dokumen' : 'Dokumen Tahap 4: Pengiriman & Pengurangan Stok'}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold">
                {editData ? `Edit Surat Jalan: ${editData.nomorSuratJalan}` : 'Form Pembuatan Surat Jalan (SJ)'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-indigo-800 rounded-xl transition-colors cursor-pointer"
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

        {/* STOCK DEDUCTION WARNING BANNER */}
        <div className="bg-indigo-50 px-6 py-3 border-b border-indigo-100 flex flex-wrap items-center justify-between text-xs text-indigo-900 gap-2">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-indigo-600" />
            <span>
              {editData
                ? 'Perubahan kuantitas kirim pada Surat Jalan akan menyesuaikan stok fisik barang.'
                : 'Customer, Alamat Kirim, dan PO terisi otomatis. Menyimpan SJ otomatis mengurangi stok gudang.'}
            </span>
          </div>
          <span className="font-mono font-bold bg-indigo-200/70 text-indigo-900 px-2 py-0.5 rounded">
            Stock Deduction
          </span>
        </div>

        {/* FORM CONTENT */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* SECTION 1: HEADER & LOGISTICS SELECTION */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilih PO Customer Referensi <span className="text-blue-600 font-normal">(Auto Fill)</span>
              </label>
              <select
                value={poCustomerId}
                onChange={(e) => setPOCustomerId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-100"
              >
                {poCustomers.map((poc) => (
                  <option key={poc.id} value={poc.id}>
                    {poc.nomorReferensi} — {poc.customerName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Surat Jalan Otomatis</label>
              <input
                type="text"
                value={nomorSuratJalan}
                onChange={(e) => setNomorSuratJalan(e.target.value)}
                className="w-full bg-indigo-50 border border-indigo-300 rounded-xl px-3 py-2 text-xs font-mono font-extrabold text-indigo-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Pengiriman</label>
              <input
                type="date"
                value={tanggalKirim}
                onChange={(e) => setTanggalKirim(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
              />
            </div>

            <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pilih Driver / Sopir <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100"
                >
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.namaDriver} ({d.telepon}) - SIM {d.noSIM}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Pilih Armada Kendaraan <span className="text-red-500">*</span>
                </label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.noPolisi} — {v.jenisKendaraan} ({v.merkModel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {currentCustomer && (
              <div className="sm:col-span-3 text-xs text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200">
                <span className="font-semibold text-slate-700">Tujuan Pengiriman: </span>
                {currentCustomer.namaCustomer} • {currentCustomer.alamat}, {currentCustomer.kota} • PIC: {currentCustomer.kontakPerson} ({currentCustomer.telepon})
              </div>
            )}
          </div>

          {/* SECTION 2: DETAIL BARANG DIKIRIM */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Truck className="w-4 h-4 text-indigo-600" /> Detail Kuantitas Barang Dikirim
            </h3>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3">Barang (Auto)</th>
                    <th className="p-3 w-36 text-right">Kuantitas Dikirim</th>
                    <th className="p-3 w-20">Satuan</th>
                    <th className="p-3">Keterangan Pengiriman</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((it, idx) => {
                    const prod = products.find((p) => p.id === it.productId);
                    const currentStock = prod ? prod.stokSaatIni : 7560;
                    const stockAfter = currentStock - (Number(it.qtyKirim) || 0);

                    return (
                      <tr key={it.id} className="hover:bg-slate-50">
                        <td className="p-3">
                          <div className="font-bold text-slate-800">{it.namaBarang}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{it.spesifikasi}</div>
                          {/* Live stock deduction preview */}
                          <div className="mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 bg-indigo-50 text-indigo-900 text-[10px] rounded-md font-medium">
                            <span>Stok sebelum: {currentStock.toLocaleString()}</span>
                            <span>→</span>
                            <span className="font-bold text-red-600">Sisa setelah kirim: {stockAfter.toLocaleString()} PCS</span>
                          </div>
                        </td>
                        <td className="p-3 text-right">
                          <input
                            type="number"
                            value={it.qtyKirim}
                            onChange={(e) => handleQtyKirimChange(idx, Number(e.target.value) || 0)}
                            min="1"
                            className="w-full bg-white border border-indigo-300 rounded-lg p-1.5 text-xs font-mono font-bold text-indigo-900 text-right focus:ring-2 focus:ring-indigo-200"
                          />
                        </td>
                        <td className="p-3 font-semibold text-slate-600">{it.satuan}</td>
                        <td className="p-3">
                          <input
                            type="text"
                            value={it.keterangan || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setItems((prev) => {
                                const u = [...prev];
                                u[idx] = { ...u[idx], keterangan: val };
                                return u;
                              });
                            }}
                            placeholder="Catatan pengiriman..."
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Tambahan Surat Jalan</label>
            <textarea
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800"
              placeholder="Instruksi bongkar muat..."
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
              <span>{editData ? 'Simpan Perubahan' : 'Simpan Surat Jalan'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleSave(true)}
              className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-md shadow-violet-600/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{editData ? 'Perbarui & Lanjut Invoice' : 'Simpan & Buat Invoice Otomatis'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
