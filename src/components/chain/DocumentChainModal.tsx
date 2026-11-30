import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { POCustomer, POVendor, GoodsReceipt, DeliveryNote, Invoice } from '../../types';
import { POCustomerModal } from '../transactions/POCustomerModal';
import { POVendorModal } from '../transactions/POVendorModal';
import { GoodsReceiptModal } from '../transactions/GoodsReceiptModal';
import { DeliveryNoteModal } from '../transactions/DeliveryNoteModal';
import { InvoiceModal } from '../transactions/InvoiceModal';
import {
  FileText,
  Building2,
  PackageCheck,
  Truck,
  Receipt,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowDown,
  ExternalLink,
  Printer,
  Sparkles,
  X,
  AlertCircle,
  TrendingDown,
  Layers,
  Edit2,
  Trash2,
} from 'lucide-react';

interface DocumentChainModalProps {
  onOpenNewPOVFromPOC?: (pocId: string) => void;
  onOpenNewTTBFromPOV?: (povId: string) => void;
  onOpenNewSJFromPOC?: (pocId: string) => void;
  onOpenNewInvFromSJ?: (sjId: string) => void;
}

export const DocumentChainModal: React.FC<DocumentChainModalProps> = ({
  onOpenNewPOVFromPOC,
  onOpenNewTTBFromPOV,
  onOpenNewSJFromPOC,
  onOpenNewInvFromSJ,
}) => {
  const {
    selectedDocForChain,
    setSelectedDocForChain,
    getDocumentChain,
    setSelectedDocForPrint,
    deletePOCustomer,
    deletePOVendor,
    deleteGoodsReceipt,
    deleteDeliveryNote,
    deleteInvoice,
  } = useApp();

  const [editingPOC, setEditingPOC] = useState<POCustomer | null>(null);
  const [editingPOV, setEditingPOV] = useState<POVendor | null>(null);
  const [editingTTB, setEditingTTB] = useState<GoodsReceipt | null>(null);
  const [editingSJ, setEditingSJ] = useState<DeliveryNote | null>(null);
  const [editingInv, setEditingInv] = useState<Invoice | null>(null);

  if (!selectedDocForChain) return null;

  const chain = getDocumentChain(selectedDocForChain.type, selectedDocForChain.id);

  const handleDeletePOC = (poc: POCustomer) => {
    if (window.confirm(`Hapus PO Customer "${poc.nomorReferensi || poc.nomorPO}"? Menghapus dokumen ini akan menutup tampilan rantai.`)) {
      deletePOCustomer(poc.id);
      setSelectedDocForChain(null);
    }
  };

  const handleDeletePOV = (pov: POVendor) => {
    if (window.confirm(`Hapus PO Vendor "${pov.nomorPOVendor}" dari rantai dokumen?`)) {
      deletePOVendor(pov.id);
    }
  };

  const handleDeleteTTB = (ttb: GoodsReceipt) => {
    if (window.confirm(`Hapus Tanda Terima Barang (TTB) "${ttb.nomorTTB}" dari rantai dokumen?`)) {
      deleteGoodsReceipt(ttb.id);
    }
  };

  const handleDeleteSJ = (sj: DeliveryNote) => {
    if (window.confirm(`Hapus Surat Jalan "${sj.nomorSuratJalan}" dari rantai dokumen?`)) {
      deleteDeliveryNote(sj.id);
    }
  };

  const handleDeleteInv = (inv: Invoice) => {
    if (window.confirm(`Hapus Invoice "${inv.nomorInvoice}" dari rantai dokumen?`)) {
      deleteInvoice(inv.id);
    }
  };

  if (!chain || !chain.poCustomer) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
        <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full text-center">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800">Rantai Dokumen Belum Lengkap</h3>
          <p className="text-xs text-slate-500 mt-2">
            Dokumen ini belum memiliki relasi hulu-hilir lengkap (PO Customer). Silakan buat transaksi dari PO Customer untuk melacak alur rantai dokumen.
          </p>
          <button
            onClick={() => setSelectedDocForChain(null)}
            className="mt-5 w-full py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-900 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  const { poCustomer, poVendors, goodsReceipts, deliveryNotes, invoices, stepProgress } = chain;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-slate-50 rounded-3xl shadow-2xl border border-slate-200 max-w-5xl w-full my-8 overflow-hidden">
        {/* MODAL HEADER */}
        <div className="bg-white px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-600" /> Rantai Dokumen Terhubung
              </span>
              <span className="text-xs font-mono font-bold text-slate-500">
                {poCustomer.nomorReferensi || poCustomer.nomorPO}
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 mt-1">
              Traceability Alur Distribusi & Transaksi
            </h2>
          </div>
          <button
            onClick={() => setSelectedDocForChain(null)}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PROGRESS TRACKER BAR */}
        <div className="bg-white/80 px-6 py-3 border-b border-slate-200">
          <div className="grid grid-cols-5 gap-2 text-center">
            {/* Step 1 */}
            <div className="space-y-1">
              <div className={`h-1.5 rounded-full ${stepProgress.poCustomerDone ? 'bg-blue-600' : 'bg-slate-200'}`} />
              <span className="text-[11px] font-bold text-slate-700 flex items-center justify-center gap-1">
                {stepProgress.poCustomerDone ? <CheckCircle2 className="w-3 h-3 text-blue-600" /> : <Clock className="w-3 h-3 text-slate-400" />}
                1. PO Customer
              </span>
            </div>

            {/* Step 2 */}
            <div className="space-y-1">
              <div className={`h-1.5 rounded-full ${stepProgress.poVendorDone ? 'bg-emerald-600' : 'bg-slate-200'}`} />
              <span className="text-[11px] font-bold text-slate-700 flex items-center justify-center gap-1">
                {stepProgress.poVendorDone ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3 text-slate-400" />}
                2. PO Vendor
              </span>
            </div>

            {/* Step 3 */}
            <div className="space-y-1">
              <div className={`h-1.5 rounded-full ${stepProgress.ttbDone ? 'bg-amber-600' : 'bg-slate-200'}`} />
              <span className="text-[11px] font-bold text-slate-700 flex items-center justify-center gap-1">
                {stepProgress.ttbDone ? <CheckCircle2 className="w-3 h-3 text-amber-600" /> : <Clock className="w-3 h-3 text-slate-400" />}
                3. Tanda Terima
              </span>
            </div>

            {/* Step 4 */}
            <div className="space-y-1">
              <div className={`h-1.5 rounded-full ${stepProgress.sjDone ? 'bg-indigo-600' : 'bg-slate-200'}`} />
              <span className="text-[11px] font-bold text-slate-700 flex items-center justify-center gap-1">
                {stepProgress.sjDone ? <CheckCircle2 className="w-3 h-3 text-indigo-600" /> : <Clock className="w-3 h-3 text-slate-400" />}
                4. Surat Jalan
              </span>
            </div>

            {/* Step 5 */}
            <div className="space-y-1">
              <div className={`h-1.5 rounded-full ${stepProgress.invoiceDone ? 'bg-violet-600' : 'bg-slate-200'}`} />
              <span className="text-[11px] font-bold text-slate-700 flex items-center justify-center gap-1">
                {stepProgress.invoiceDone ? <CheckCircle2 className="w-3 h-3 text-violet-600" /> : <Clock className="w-3 h-3 text-slate-400" />}
                5. Invoice
              </span>
            </div>
          </div>
        </div>

        {/* MODAL BODY: DETAILED 5-STEP CHAIN CARDS */}
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          {/* STEP 1: PO CUSTOMER */}
          <div className="bg-white rounded-2xl p-4 border border-blue-200 shadow-xs relative">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                      Step 1: PO Customer
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {poCustomer.status}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 mt-0.5">
                    {poCustomer.nomorReferensi} <span className="text-slate-400 font-normal">({poCustomer.nomorPO})</span>
                  </h4>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setSelectedDocForPrint({ type: 'poc', id: poCustomer.id })}
                  className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors cursor-pointer"
                  title="Cetak PO Customer"
                >
                  <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Preview Cetak</span>
                </button>
                <button
                  onClick={() => setEditingPOC(poCustomer)}
                  className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl font-semibold transition-colors cursor-pointer"
                  title="Edit PO Customer"
                >
                  <Edit2 className="w-3.5 h-3.5" /> <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDeletePOC(poCustomer)}
                  className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl font-semibold transition-colors cursor-pointer"
                  title="Hapus PO Customer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> <span>Hapus</span>
                </button>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-xl text-xs">
              <div>
                <div className="text-slate-400 text-[10px]">Customer:</div>
                <div className="font-bold text-slate-800">{poCustomer.customerName}</div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">Tanggal PO & Rencana Kirim:</div>
                <div className="font-medium text-slate-700">{poCustomer.tanggalPO} → {poCustomer.rencanaPengiriman}</div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">Barang & Kuantitas:</div>
                <div className="font-bold text-blue-600">
                  {(poCustomer.items || []).map((i) => `${(i.qty ?? 0).toLocaleString()} ${i.satuan} ${i.namaBarang}`).join(', ')}
                </div>
              </div>
              <div>
                <div className="text-slate-400 text-[10px]">Grand Total:</div>
                <div className="font-extrabold text-slate-900">Rp {(poCustomer.grandTotal ?? 0).toLocaleString()}</div>
              </div>
            </div>
          </div>

          <div className="flex justify-center -my-2 text-slate-300">
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* STEP 2: PO VENDOR */}
          <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-xs relative">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                      Step 2: PO Vendor (Pemesanan ke Pabrik)
                    </span>
                    {poVendors.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {poVendors[0].status}
                      </span>
                    )}
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 mt-0.5">
                    {poVendors.length > 0 ? poVendors[0].nomorPOVendor : 'Belum Dibuat'}
                  </h4>
                </div>
              </div>

              {poVendors.length > 0 ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelectedDocForPrint({ type: 'pov', id: poVendors[0].id })}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Cetak PO Vendor"
                  >
                    <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Preview Cetak</span>
                  </button>
                  <button
                    onClick={() => setEditingPOV(poVendors[0])}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Edit PO Vendor"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeletePOV(poVendors[0])}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Hapus PO Vendor"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> <span>Hapus</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setSelectedDocForChain(null);
                    onOpenNewPOVFromPOC?.(poCustomer.id);
                  }}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Buat PO Vendor Otomatis
                </button>
              )}
            </div>

            {poVendors.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-emerald-50/40 p-3 rounded-xl text-xs">
                <div>
                  <div className="text-slate-400 text-[10px]">Vendor / Supplier:</div>
                  <div className="font-bold text-slate-800">{poVendors[0].vendorName}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Tanggal PO & RDD:</div>
                  <div className="font-medium text-slate-700">{poVendors[0].tanggalPO} (RDD: {poVendors[0].rdd})</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Harga Beli & Qty:</div>
                  <div className="font-bold text-emerald-700">
                    {(poVendors[0].items || []).map((i) => `${(i.qty ?? 0).toLocaleString()} ${i.satuan} @ Rp ${(i.hargaBeli ?? 0).toLocaleString()}`).join(', ')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Total Pembelian:</div>
                  <div className="font-extrabold text-slate-900">Rp {(poVendors[0].grandTotal ?? 0).toLocaleString()}</div>
                </div>
              </div>
            ) : (
              <div className="mt-2 text-xs text-slate-400 italic">
                Data Customer, Barang, dan Qty akan ditarik otomatis tanpa mengetik ulang saat PO Vendor dibuat.
              </div>
            )}
          </div>

          <div className="flex justify-center -my-2 text-slate-300">
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* STEP 3: TANDA TERIMA BARANG (TTB) */}
          <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-xs relative">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                  <PackageCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                      Step 3: Tanda Terima Barang (Penerimaan Gudang)
                    </span>
                    {goodsReceipts.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        {goodsReceipts[0].status} (+Stok)
                      </span>
                    )}
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 mt-0.5">
                    {goodsReceipts.length > 0 ? goodsReceipts[0].nomorTTB : 'Menunggu Kedatangan Barang'}
                  </h4>
                </div>
              </div>

              {goodsReceipts.length > 0 ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelectedDocForPrint({ type: 'ttb', id: goodsReceipts[0].id })}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Cetak TTB"
                  >
                    <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Preview Cetak</span>
                  </button>
                  <button
                    onClick={() => setEditingTTB(goodsReceipts[0])}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Edit TTB"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteTTB(goodsReceipts[0])}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Hapus TTB"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> <span>Hapus</span>
                  </button>
                </div>
              ) : poVendors.length > 0 ? (
                <button
                  onClick={() => {
                    setSelectedDocForChain(null);
                    onOpenNewTTBFromPOV?.(poVendors[0].id);
                  }}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <PackageCheck className="w-3.5 h-3.5" /> Terima Barang (TTB)
                </button>
              ) : null}
            </div>

            {goodsReceipts.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-amber-50/40 p-3 rounded-xl text-xs">
                <div>
                  <div className="text-slate-400 text-[10px]">Vendor Pengirim:</div>
                  <div className="font-bold text-slate-800">{goodsReceipts[0].vendorName}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Tgl Terima & Penerima:</div>
                  <div className="font-medium text-slate-700">{goodsReceipts[0].tanggalPenerimaan} ({goodsReceipts[0].penerima})</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Qty Aktual Diterima:</div>
                  <div className="font-bold text-amber-800">
                    {(goodsReceipts[0].items || []).map((i) => `${(i.qtyDiterima ?? 0).toLocaleString()} ${i.satuan} (${i.kondisi})`).join(', ')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Keterangan Kemasan:</div>
                  <div className="font-medium text-slate-600 truncate">{goodsReceipts[0].items[0]?.keteranganPackaging || '-'}</div>
                </div>
              </div>
            ) : (
              <div className="mt-2 text-xs text-slate-400 italic">
                Saat barang datang, admin cukup verifikasi jumlah fisik dan kondisi. Stok bertambah otomatis.
              </div>
            )}
          </div>

          <div className="flex justify-center -my-2 text-slate-300">
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* STEP 4: SURAT JALAN */}
          <div className="bg-white rounded-2xl p-4 border border-indigo-200 shadow-xs relative">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                      Step 4: Surat Jalan (Pengiriman ke Customer)
                    </span>
                    {deliveryNotes.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {deliveryNotes[0].status} (-Stok)
                      </span>
                    )}
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 mt-0.5">
                    {deliveryNotes.length > 0 ? deliveryNotes[0].nomorSuratJalan : 'Belum Ada Pengiriman'}
                  </h4>
                </div>
              </div>

              {deliveryNotes.length > 0 ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelectedDocForPrint({ type: 'sj', id: deliveryNotes[0].id })}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Cetak Surat Jalan"
                  >
                    <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Preview Cetak</span>
                  </button>
                  <button
                    onClick={() => setEditingSJ(deliveryNotes[0])}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Edit Surat Jalan"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteSJ(deliveryNotes[0])}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Hapus Surat Jalan"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> <span>Hapus</span>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setSelectedDocForChain(null);
                    onOpenNewSJFromPOC?.(poCustomer.id);
                  }}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5" /> Buat Surat Jalan
                </button>
              )}
            </div>

            {deliveryNotes.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-indigo-50/40 p-3 rounded-xl text-xs">
                <div>
                  <div className="text-slate-400 text-[10px]">Tujuan Pengiriman:</div>
                  <div className="font-bold text-slate-800">{deliveryNotes[0].customerName}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Driver & Kendaraan:</div>
                  <div className="font-medium text-slate-700">{deliveryNotes[0].namaDriver} • {deliveryNotes[0].noPolisi}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Kuantitas Dikirim:</div>
                  <div className="font-bold text-indigo-700">
                    {(deliveryNotes[0].items || []).map((i) => `${(i.qtyKirim ?? 0).toLocaleString()} ${i.satuan}`).join(', ')}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Tgl Pengiriman:</div>
                  <div className="font-bold text-slate-800">{deliveryNotes[0].tanggalKirim}</div>
                </div>
              </div>
            ) : (
              <div className="mt-2 text-xs text-slate-400 italic">
                Data customer, alamat kirim, dan PO ditarik otomatis. Tinggal pilih driver & armada.
              </div>
            )}
          </div>

          <div className="flex justify-center -my-2 text-slate-300">
            <ArrowDown className="w-5 h-5" />
          </div>

          {/* STEP 5: INVOICE */}
          <div className="bg-white rounded-2xl p-4 border border-violet-200 shadow-xs relative">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-violet-100 text-violet-700 rounded-xl">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-violet-600">
                      Step 5: Invoice (Penagihan Pembayaran)
                    </span>
                    {invoices.length > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-violet-700 border border-violet-200">
                        {invoices[0].status}
                      </span>
                    )}
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 mt-0.5">
                    {invoices.length > 0 ? invoices[0].nomorInvoice : 'Belum Ditagihkan'}
                  </h4>
                </div>
              </div>

              {invoices.length > 0 ? (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setSelectedDocForPrint({ type: 'inv', id: invoices[0].id })}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Cetak Invoice"
                  >
                    <Printer className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Preview Cetak</span>
                  </button>
                  <button
                    onClick={() => setEditingInv(invoices[0])}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-violet-50 hover:bg-violet-100 text-violet-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Edit Invoice"
                  >
                    <Edit2 className="w-3.5 h-3.5" /> <span>Edit</span>
                  </button>
                  <button
                    onClick={() => handleDeleteInv(invoices[0])}
                    className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl font-semibold transition-colors cursor-pointer"
                    title="Hapus Invoice"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> <span>Hapus</span>
                  </button>
                </div>
              ) : deliveryNotes.length > 0 ? (
                <button
                  onClick={() => {
                    setSelectedDocForChain(null);
                    onOpenNewInvFromSJ?.(deliveryNotes[0].id);
                  }}
                  className="flex items-center gap-1 text-xs px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Receipt className="w-3.5 h-3.5" /> Generate Invoice Otomatis
                </button>
              ) : null}
            </div>

            {invoices.length > 0 ? (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-violet-50/40 p-3 rounded-xl text-xs">
                <div>
                  <div className="text-slate-400 text-[10px]">Ref Surat Jalan:</div>
                  <div className="font-bold text-slate-800">{invoices[0].nomorSuratJalan}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Tgl Invoice & Jatuh Tempo:</div>
                  <div className="font-medium text-slate-700">{invoices[0].tanggalInvoice} → {invoices[0].tanggalJatuhTempo}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">PPN 11%:</div>
                  <div className="font-medium text-slate-700">Rp {(invoices[0].ppnNominal ?? 0).toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-slate-400 text-[10px]">Total Tagihan:</div>
                  <div className="font-extrabold text-violet-700 text-sm">Rp {(invoices[0].grandTotal ?? 0).toLocaleString()}</div>
                </div>
              </div>
            ) : (
              <div className="mt-2 text-xs text-slate-400 italic">
                Harga jual, kuantitas aktual terkirim, dan perhitungan pajak PPN terisi otomatis dari Surat Jalan dan PO Customer.
              </div>
            )}
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="bg-white px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            Status Keseluruhan: <strong className="text-slate-800">{chain.overallStatus}</strong>
          </div>
          <button
            onClick={() => setSelectedDocForChain(null)}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>

      {/* EDIT MODALS FOR CHAIN DOCUMENTS */}
      {editingPOC && (
        <POCustomerModal
          isOpen={!!editingPOC}
          onClose={() => setEditingPOC(null)}
          editData={editingPOC}
        />
      )}
      {editingPOV && (
        <POVendorModal
          isOpen={!!editingPOV}
          onClose={() => setEditingPOV(null)}
          editData={editingPOV}
        />
      )}
      {editingTTB && (
        <GoodsReceiptModal
          isOpen={!!editingTTB}
          onClose={() => setEditingTTB(null)}
          editData={editingTTB}
        />
      )}
      {editingSJ && (
        <DeliveryNoteModal
          isOpen={!!editingSJ}
          onClose={() => setEditingSJ(null)}
          editData={editingSJ}
        />
      )}
      {editingInv && (
        <InvoiceModal
          isOpen={!!editingInv}
          onClose={() => setEditingInv(null)}
          editData={editingInv}
        />
      )}
    </div>
  );
};
