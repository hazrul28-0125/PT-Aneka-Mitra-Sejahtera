import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Invoice, InvoiceItem, PaymentStatus, PaymentTerm } from '../../types';
import {
  X,
  Sparkles,
  Receipt,
  Save,
  Printer,
  Calendar,
  Building2,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  editData?: Invoice | null;
  prefillDeliveryNoteId?: string | null;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  editData,
  prefillDeliveryNoteId,
}) => {
  const {
    deliveryNotes,
    poCustomers,
    customers,
    createInvoice,
    updateInvoice,
    getNextInvoiceNumber,
    companySettings,
    setSelectedDocForPrint,
  } = useApp();

  const [deliveryNoteId, setDeliveryNoteId] = useState<string>(prefillDeliveryNoteId || (deliveryNotes[0]?.id || ''));
  const currentSJ = deliveryNotes.find((s) => s.id === deliveryNoteId);
  const currentPOC = currentSJ ? poCustomers.find((p) => p.id === currentSJ.poCustomerId) : poCustomers[0];
  const currentCustomer = currentSJ ? customers.find((c) => c.id === currentSJ.customerId) : customers[0];

  const custCode = currentCustomer?.kodeCustomer || 'RTF';
  const [nomorInvoice, setNomorInvoice] = useState<string>(() => getNextInvoiceNumber(custCode));
  const [tanggalInvoice, setTanggalInvoice] = useState<string>(new Date().toISOString().split('T')[0]);
  const [tanggalJatuhTempo, setTanggalJatuhTempo] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().split('T')[0];
  });
  const [termin, setTermin] = useState<PaymentTerm>('tempo_30_hari');
  const [bankInfo, setBankInfo] = useState<string>(
    `${companySettings.namaBank} Cabang ${companySettings.cabangBank} - No Rek: ${companySettings.nomorRekening} a/n ${companySettings.atasNamaRekening}`
  );
  const [catatan, setCatatan] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Items
  const [items, setItems] = useState<InvoiceItem[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMessage('');
    if (editData) {
      setNomorInvoice(editData.nomorInvoice);
      setDeliveryNoteId(editData.deliveryNoteId);
      setTanggalInvoice(editData.tanggalInvoice);
      setTanggalJatuhTempo(editData.tanggalJatuhTempo);
      setTermin(editData.terminPembayaran);
      setBankInfo(editData.bankInfo);
      setCatatan(editData.catatan || '');
      setItems(editData.items && editData.items.length > 0 ? [...editData.items] : []);
    } else if (currentSJ && currentPOC) {
      setNomorInvoice(getNextInvoiceNumber(custCode));
      setCatatan('');

      const mapped: InvoiceItem[] = currentSJ.items.map((sjItem) => {
        // Find price from original PO Customer
        const pocItem = currentPOC.items.find((i) => i.productId === sjItem.productId);
        const unitPrice = pocItem ? pocItem.harga : 6771;
        const total = sjItem.qtyKirim * unitPrice;
        return {
          id: `invi-${Date.now()}-${sjItem.productId}`,
          productId: sjItem.productId,
          kodeBarang: sjItem.kodeBarang,
          namaBarang: sjItem.namaBarang,
          spesifikasi: sjItem.spesifikasi,
          satuan: sjItem.satuan,
          qty: sjItem.qtyKirim,
          hargaSatuan: unitPrice,
          jumlah: total,
          keterangan: '',
        };
      });
      setItems(mapped);
    }
  }, [deliveryNoteId, isOpen, editData]);

  if (!isOpen) return null;

  const subtotal = items.reduce((acc, i) => acc + i.jumlah, 0);
  const ppnPersen = companySettings.ppnPersenDefault || 11;
  const ppnNominal = Math.round((subtotal * ppnPersen) / 100);
  const grandTotal = subtotal + ppnNominal;

  const handleSave = () => {
    setErrorMessage('');
    if (!currentSJ || !currentCustomer) {
      setErrorMessage('Pilih Surat Jalan terlebih dahulu.');
      return;
    }

    if (items.some((i) => !i.productId || i.qty <= 0)) {
      setErrorMessage('Mohon pastikan kuantitas tagihan valid (lebih dari 0).');
      return;
    }

    if (editData) {
      updateInvoice(editData.id, {
        tanggalInvoice,
        tanggalJatuhTempo,
        terminPembayaran: termin,
        items,
        subtotal,
        ppnPersen,
        ppnNominal,
        grandTotal,
        bankInfo,
        catatan,
      });

      onClose();
    } else {
      const createdInv = createInvoice({
        nomorInvoice,
        deliveryNoteId: currentSJ.id,
        nomorSuratJalan: currentSJ.nomorSuratJalan,
        poCustomerId: currentSJ.poCustomerId,
        poCustomerNomorRef: currentSJ.poCustomerNomorRef,
        customerId: currentCustomer.id,
        customerName: currentCustomer.namaCustomer,
        customerAddress: currentCustomer.alamat + ', ' + currentCustomer.kota,
        tanggalInvoice,
        tanggalJatuhTempo,
        terminPembayaran: termin,
        items,
        subtotal,
        ppnPersen,
        ppnNominal,
        grandTotal,
        sisaTagihan: grandTotal,
        bankInfo,
        catatan,
      });

      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full my-8 overflow-hidden">
        {/* HEADER */}
        <div className="bg-violet-950 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl ${editData ? 'bg-amber-500' : 'bg-violet-600'}`}>
              <Receipt className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-[11px] font-bold text-violet-300 uppercase tracking-wider">
                {editData ? 'Mode Edit Dokumen' : 'Dokumen Tahap 5: Otomatis Penagihan & PPN'}
              </div>
              <h2 className="text-base sm:text-lg font-extrabold">
                {editData ? `Edit Invoice: ${editData.nomorInvoice}` : 'Generate Invoice Penagihan'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-violet-900 rounded-xl transition-colors cursor-pointer"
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

        {/* ZERO RETYPING PROMPT BANNER */}
        <div className="bg-violet-50 px-6 py-3 border-b border-violet-100 flex items-center justify-between text-xs text-violet-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-violet-600" />
            <span>
              Harga Jual diambil dari <strong>PO Customer</strong>, kuantitas diambil dari <strong>Surat Jalan</strong>. Perhitungan PPN & Grand Total akurat otomatis.
            </span>
          </div>
          <span className="font-mono font-bold bg-violet-200 text-violet-900 px-2 py-0.5 rounded">
            Auto Calculated
          </span>
        </div>

        {/* FORM CONTENT */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* SECTION 1: REFERENCES */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Pilih Surat Jalan Referensi <span className="text-violet-600 font-normal">(Auto Fill)</span>
              </label>
              <select
                value={deliveryNoteId}
                onChange={(e) => setDeliveryNoteId(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-violet-100"
              >
                {deliveryNotes.map((sj) => (
                  <option key={sj.id} value={sj.id}>
                    {sj.nomorSuratJalan} — {sj.customerName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nomor Invoice Otomatis</label>
              <input
                type="text"
                value={nomorInvoice}
                onChange={(e) => setNomorInvoice(e.target.value)}
                className="w-full bg-violet-50 border border-violet-300 rounded-xl px-3 py-2 text-xs font-mono font-extrabold text-violet-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Invoice</label>
              <input
                type="date"
                value={tanggalInvoice}
                onChange={(e) => setTanggalInvoice(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
              />
            </div>

            <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Termin Pembayaran</label>
                <select
                  value={termin}
                  onChange={(e) => setTermin(e.target.value as PaymentTerm)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-800"
                >
                  <option value="tempo_30_hari">Tempo 30 Hari (Net 30)</option>
                  <option value="tempo_14_hari">Tempo 14 Hari</option>
                  <option value="tempo_45_hari">Tempo 45 Hari</option>
                  <option value="cash">Tunai / CBD</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tanggal Jatuh Tempo</label>
                <input
                  type="date"
                  value={tanggalJatuhTempo}
                  onChange={(e) => setTanggalJatuhTempo(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-violet-700"
                />
              </div>
            </div>

            {currentCustomer && (
              <div className="sm:col-span-3 text-xs text-slate-500 bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-slate-700">Ditagihkan Kepada: </span>
                  {currentCustomer.namaCustomer} • {currentCustomer.alamat}, {currentCustomer.kota}
                </div>
                <div className="font-mono text-blue-600 font-bold">Ref PO: {currentSJ?.poCustomerNomorRef}</div>
              </div>
            )}
          </div>

          {/* SECTION 2: ITEMS TABLE */}
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-violet-600" /> Detail Tagihan Barang Terkirim
            </h3>

            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="p-3">Deskripsi Barang</th>
                    <th className="p-3 w-28 text-right">Qty Terkirim</th>
                    <th className="p-3 w-20">Satuan</th>
                    <th className="p-3 w-32 text-right">Harga Jual (Rp)</th>
                    <th className="p-3 w-36 text-right">Jumlah (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((it) => (
                    <tr key={it.id} className="hover:bg-slate-50">
                      <td className="p-3">
                        <div className="font-bold text-slate-800">{it.namaBarang}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{it.spesifikasi}</div>
                      </td>
                      <td className="p-3 text-right font-mono font-bold text-slate-800">
                        {it.qty.toLocaleString()}
                      </td>
                      <td className="p-3 font-semibold text-slate-600">{it.satuan}</td>
                      <td className="p-3 text-right font-mono font-semibold text-slate-700">
                        {it.hargaSatuan.toLocaleString()}
                      </td>
                      <td className="p-3 text-right font-mono font-extrabold text-slate-900">
                        {it.jumlah.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION 3: REK BANK & KALKULASI TOTAL */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                  Rekening Pembayaran Perusahaan
                </label>
                <textarea
                  rows={2}
                  value={bankInfo}
                  onChange={(e) => setBankInfo(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs text-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Invoice</label>
                <textarea
                  rows={2}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="bg-violet-50/60 p-4 rounded-2xl border border-violet-200 space-y-2.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (DPP):</span>
                <span className="font-mono font-semibold">Rp {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>PPN ({ppnPersen}%):</span>
                <span className="font-mono font-semibold text-violet-700">Rp {ppnNominal.toLocaleString()}</span>
              </div>
              <div className="pt-2.5 border-t border-violet-200 flex justify-between text-sm font-extrabold text-slate-900">
                <span>Grand Total Tagihan:</span>
                <span className="text-violet-800 font-mono text-lg">Rp {grandTotal.toLocaleString()}</span>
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

          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white rounded-xl text-xs font-extrabold shadow-md shadow-violet-600/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{editData ? 'SIMPAN PERUBAHAN INVOICE' : 'GENERATE INVOICE SEKARANG'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
