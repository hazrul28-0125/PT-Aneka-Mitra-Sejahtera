import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { POCustomer, POVendor, GoodsReceipt, DeliveryNote, Invoice } from '../../types';
import { POCustomerModal } from '../transactions/POCustomerModal';
import { POVendorModal } from '../transactions/POVendorModal';
import { GoodsReceiptModal } from '../transactions/GoodsReceiptModal';
import { DeliveryNoteModal } from '../transactions/DeliveryNoteModal';
import { InvoiceModal } from '../transactions/InvoiceModal';
import {
  History,
  TrendingUp,
  Settings,
  Printer,
  FileSpreadsheet,
  Calendar,
  Filter,
  Building2,
  CheckCircle2,
  Save,
  Sparkles,
  Download,
  Loader2,
  Edit2,
  Trash2,
  GitMerge,
  Database,
  Server,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { AMSLogo } from '../common/AMSLogo';
import { LogoUploader } from '../settings/LogoUploader';
import { ConfirmModal } from '../common/ConfirmModal';
import { exportElementToPDF, printElement } from '../../utils/pdfGenerator';

/* =========================================================================
 * 1. RIWAYAT TRANSAKSI VIEW (PO, TTB, SJ, INVOICE)
 * ========================================================================= */
export const RiwayatView: React.FC<{ activeTabDefault?: 'po' | 'pov' | 'terima' | 'kirim' | 'inv' }> = ({
  activeTabDefault = 'po',
}) => {
  const {
    poCustomers,
    poVendors,
    goodsReceipts,
    deliveryNotes,
    invoices,
    setSelectedDocForChain,
    setSelectedDocForPrint,
    deletePOCustomer,
    deletePOVendor,
    deleteGoodsReceipt,
    deleteDeliveryNote,
    deleteInvoice,
  } = useApp();

  const [tab, setTab] = useState<'po' | 'pov' | 'terima' | 'kirim' | 'inv'>(activeTabDefault);
  const [editingPOC, setEditingPOC] = useState<POCustomer | null>(null);
  const [editingPOV, setEditingPOV] = useState<POVendor | null>(null);
  const [editingTTB, setEditingTTB] = useState<GoodsReceipt | null>(null);
  const [editingSJ, setEditingSJ] = useState<DeliveryNote | null>(null);
  const [editingInv, setEditingInv] = useState<Invoice | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<{
    type: 'poc' | 'pov' | 'ttb' | 'sj' | 'inv';
    id: string;
    title: string;
    message: string;
  } | null>(null);

  const handleConfirmDelete = () => {
    if (!deletingDoc) return;
    if (deletingDoc.type === 'poc') deletePOCustomer(deletingDoc.id);
    else if (deletingDoc.type === 'pov') deletePOVendor(deletingDoc.id);
    else if (deletingDoc.type === 'ttb') deleteGoodsReceipt(deletingDoc.id);
    else if (deletingDoc.type === 'sj') deleteDeliveryNote(deletingDoc.id);
    else if (deletingDoc.type === 'inv') deleteInvoice(deletingDoc.id);
    setDeletingDoc(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
              Audit & Tracking
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Riwayat Transaksi Terpadu</h1>
          <p className="text-xs text-slate-500 mt-1">
            Riwayat lengkap seluruh siklus order, penerimaan dari supplier, pengiriman driver, dan invoice.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1.5 rounded-2xl">
          <button
            onClick={() => setTab('po')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === 'po' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Riwayat PO Customer ({poCustomers.length})
          </button>
          <button
            onClick={() => setTab('pov')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === 'pov' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Riwayat PO Vendor ({poVendors.length})
          </button>
          <button
            onClick={() => setTab('terima')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === 'terima' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Riwayat Penerimaan ({goodsReceipts.length})
          </button>
          <button
            onClick={() => setTab('kirim')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === 'kirim' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Riwayat Pengiriman ({deliveryNotes.length})
          </button>
          <button
            onClick={() => setTab('inv')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              tab === 'inv' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Riwayat Invoice ({invoices.length})
          </button>
        </div>
      </div>

      {/* Content Table based on Tab */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        {tab === 'po' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Tanggal</th>
                <th className="p-3.5">Nomor PO Customer</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5 text-right">Nilai Transaksi (Rp)</th>
                <th className="p-3.5 text-center">Status Rantai</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {poCustomers.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-3.5 font-mono text-slate-600">{p.tanggalPO}</td>
                  <td className="p-3.5 font-mono font-bold text-blue-600">{p.nomorReferensi}</td>
                  <td className="p-3.5 font-bold text-slate-800">{p.customerName}</td>
                  <td className="p-3.5 text-right font-mono font-extrabold text-slate-900">
                    {(p.grandTotal ?? 0).toLocaleString()}
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'poc', id: p.id })}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Detail Rantai Dokumen"
                      >
                        <GitMerge className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedDocForPrint({ type: 'poc', id: p.id })}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Cetak PO Customer"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingPOC(p)}
                        className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit PO Customer"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setDeletingDoc({
                            type: 'poc',
                            id: p.id,
                            title: 'Hapus PO Customer',
                            message: `Yakin ingin menghapus PO Customer "${p.nomorReferensi || p.nomorPO}" dari "${p.customerName}"?`,
                          })
                        }
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus PO Customer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'pov' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Tanggal</th>
                <th className="p-3.5">Nomor PO Vendor</th>
                <th className="p-3.5">Vendor / Supplier</th>
                <th className="p-3.5 text-right">Estimasi Total (Rp)</th>
                <th className="p-3.5 text-center">Status PO</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {poVendors.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50">
                  <td className="p-3.5 font-mono text-slate-600">{v.tanggalPOVendor}</td>
                  <td className="p-3.5 font-mono font-bold text-emerald-700">{v.nomorPOVendor}</td>
                  <td className="p-3.5 font-bold text-slate-800">{v.vendorName}</td>
                  <td className="p-3.5 text-right font-mono font-extrabold text-slate-900">
                    {(v.grandTotal ?? 0).toLocaleString()}
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {v.status || 'Diterbitkan'}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'pov', id: v.id })}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Detail Rantai Dokumen"
                      >
                        <GitMerge className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedDocForPrint({ type: 'pov', id: v.id })}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Cetak PO Vendor"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingPOV(v)}
                        className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit PO Vendor"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setDeletingDoc({
                            type: 'pov',
                            id: v.id,
                            title: 'Hapus PO Vendor',
                            message: `Yakin ingin menghapus PO Vendor "${v.nomorPOVendor}" kepada "${v.vendorName}"?`,
                          })
                        }
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus PO Vendor"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'terima' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Tgl Terima</th>
                <th className="p-3.5">Nomor TTB</th>
                <th className="p-3.5">Vendor</th>
                <th className="p-3.5">Barang & Qty</th>
                <th className="p-3.5">Penerima Gudang</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {goodsReceipts.map((g) => (
                <tr key={g.id} className="hover:bg-slate-50">
                  <td className="p-3.5 font-mono text-slate-600">{g.tanggalPenerimaan}</td>
                  <td className="p-3.5 font-mono font-bold text-amber-800">{g.nomorTTB}</td>
                  <td className="p-3.5 font-bold text-slate-800">{g.vendorName}</td>
                  <td className="p-3.5 font-semibold text-slate-700">
                    {(g.items || []).map((i) => `${(i.qtyDiterima ?? 0).toLocaleString()} ${i.satuan} ${i.namaBarang}`).join(', ')}
                  </td>
                  <td className="p-3.5 text-slate-600">{g.penerima}</td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'ttb', id: g.id })}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Detail Rantai Dokumen"
                      >
                        <GitMerge className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedDocForPrint({ type: 'ttb', id: g.id })}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Cetak TTB"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingTTB(g)}
                        className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit TTB"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setDeletingDoc({
                            type: 'ttb',
                            id: g.id,
                            title: 'Hapus Tanda Terima Barang (TTB)',
                            message: `Yakin ingin menghapus TTB "${g.nomorTTB}" dari "${g.vendorName}"? Stok barang yang bertambah akan dikurangi kembali.`,
                          })
                        }
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus TTB"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'kirim' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Tgl Kirim</th>
                <th className="p-3.5">Nomor Surat Jalan</th>
                <th className="p-3.5">Customer Tujuan</th>
                <th className="p-3.5">Driver & Armada</th>
                <th className="p-3.5">Barang & Qty</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deliveryNotes.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="p-3.5 font-mono text-slate-600">{d.tanggalKirim}</td>
                  <td className="p-3.5 font-mono font-bold text-indigo-700">{d.nomorSuratJalan}</td>
                  <td className="p-3.5 font-bold text-slate-800">{d.customerName}</td>
                  <td className="p-3.5 text-slate-700">{d.namaDriver} • {d.noPolisi}</td>
                  <td className="p-3.5 font-semibold text-slate-700">
                    {(d.items || []).map((i) => `${(i.qtyKirim ?? 0).toLocaleString()} ${i.satuan} ${i.namaBarang}`).join(', ')}
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'sj', id: d.id })}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Detail Rantai Dokumen"
                      >
                        <GitMerge className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedDocForPrint({ type: 'sj', id: d.id })}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Cetak Surat Jalan"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingSJ(d)}
                        className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Surat Jalan"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setDeletingDoc({
                            type: 'sj',
                            id: d.id,
                            title: 'Hapus Surat Jalan',
                            message: `Yakin ingin menghapus Surat Jalan "${d.nomorSuratJalan}" ke "${d.customerName}"? Stok barang yang dikirim akan dikembalikan ke gudang.`,
                          })
                        }
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Surat Jalan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'inv' && (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Tgl Invoice</th>
                <th className="p-3.5">Nomor Invoice</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5 text-right">Total Tagihan (Rp)</th>
                <th className="p-3.5 text-center">Status Bayar</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="p-3.5 font-mono text-slate-600">{inv.tanggalInvoice}</td>
                  <td className="p-3.5 font-mono font-bold text-violet-800">{inv.nomorInvoice}</td>
                  <td className="p-3.5 font-bold text-slate-800">{inv.customerName}</td>
                  <td className="p-3.5 text-right font-mono font-extrabold text-slate-900">
                    {(inv.grandTotal ?? 0).toLocaleString()}
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {inv.statusPembayaran}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'inv', id: inv.id })}
                        className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                        title="Detail Rantai Dokumen"
                      >
                        <GitMerge className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setSelectedDocForPrint({ type: 'inv', id: inv.id })}
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                        title="Cetak Invoice"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingInv(inv)}
                        className="p-1.5 text-violet-600 hover:text-violet-800 hover:bg-violet-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Invoice"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setDeletingDoc({
                            type: 'inv',
                            id: inv.id,
                            title: 'Hapus Invoice',
                            message: `Yakin ingin menghapus Invoice "${inv.nomorInvoice}" untuk "${inv.customerName}"?`,
                          })
                        }
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Invoice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Edit Modals in Riwayat */}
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

      <ConfirmModal
        isOpen={!!deletingDoc}
        onClose={() => setDeletingDoc(null)}
        onConfirm={handleConfirmDelete}
        title={deletingDoc?.title || 'Hapus Dokumen'}
        message={deletingDoc?.message || 'Yakin ingin menghapus dokumen transaksi ini?'}
        confirmText="Hapus Dokumen"
        isDanger={true}
      />
    </div>
  );
};

/* =========================================================================
 * 2. LAPORAN & ANALITIK VIEW
 * ========================================================================= */
export const LaporanView: React.FC<{ reportType?: 'stok' | 'pengiriman' | 'pembelian' | 'penjualan' }> = ({
  reportType = 'penjualan',
}) => {
  const { products, deliveryNotes, poVendors, invoices, companySettings } = useApp();
  const [activeReport, setActiveReport] = useState<'stok' | 'pengiriman' | 'pembelian' | 'penjualan'>(reportType);
  const [reportOrientation, setReportOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);
  const [pdfDownloaded, setPdfDownloaded] = useState<boolean>(false);

  const handlePrint = () => {
    const reportName =
      activeReport === 'stok'
        ? 'Laporan Stok Gudang'
        : activeReport === 'pengiriman'
        ? 'Laporan Pengiriman Surat Jalan'
        : activeReport === 'pembelian'
        ? 'Laporan Pembelian PO Vendor'
        : 'Laporan Penjualan Invoice';
    printElement('report-print-canvas', `${reportName} - PT AMS`, false, 'full', 6);
  };

  const handleDownloadPDF = async () => {
    setIsExportingPdf(true);
    setPdfDownloaded(false);
    try {
      const reportName =
        activeReport === 'stok'
          ? 'Laporan_Stok_Gudang'
          : activeReport === 'pengiriman'
          ? 'Laporan_Pengiriman_Surat_Jalan'
          : activeReport === 'pembelian'
          ? 'Laporan_Pembelian_PO_Vendor'
          : 'Laporan_Penjualan_Invoice';
      const dateStr = new Date().toISOString().split('T')[0];
      const filename = `${reportName}_${reportOrientation}_${dateStr}.pdf`;

      const success = await exportElementToPDF('report-print-canvas', {
        filename,
        orientation: reportOrientation,
        format: 'a4',
        isContinuousForm: false,
        quality: 2.5,
      });

      if (success) {
        setPdfDownloaded(true);
        setTimeout(() => setPdfDownloaded(false), 3000);
      }
    } catch (err) {
      console.error('Error downloading report PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs no-print">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              Modul Laporan
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              Ukuran: A4 (210 × 297 mm)
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Laporan Operasional & Keuangan</h1>
          <p className="text-xs text-slate-500 mt-1">
            Rekap eksekutif siap cetak dan ekspor format A4 untuk manajemen & audit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Orientation Toggle: Portrait vs Landscape (Both A4) */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setReportOrientation('portrait')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                reportOrientation === 'portrait'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              A4 Portrait
            </button>
            <button
              type="button"
              onClick={() => setReportOrientation('landscape')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                reportOrientation === 'landscape'
                  ? 'bg-white text-blue-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              A4 Landscape
            </button>
          </div>

          {/* Download Report as PDF */}
          <button
            onClick={handleDownloadPDF}
            disabled={isExportingPdf}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer ${
              pdfDownloaded
                ? 'bg-emerald-600 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            } disabled:opacity-50`}
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Membuat PDF A4...</span>
              </>
            ) : pdfDownloaded ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>PDF A4 Terunduh!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download PDF A4 ({reportOrientation === 'portrait' ? 'Tegak' : 'Mendatar'})</span>
              </>
            )}
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector Tabs */}
      <div className="flex flex-wrap gap-2 no-print">
        {[
          { key: 'stok', label: '1. Laporan Stok Gudang' },
          { key: 'pengiriman', label: '2. Laporan Pengiriman (Surat Jalan)' },
          { key: 'pembelian', label: '3. Laporan Pembelian (PO Vendor)' },
          { key: 'penjualan', label: '4. Laporan Penjualan (Invoice)' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveReport(t.key as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeReport === t.key
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Printable Report Paper */}
      <div
        id="report-print-canvas"
        className={`bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 print:border-none print:shadow-none print:p-2 transition-all mx-auto ${
          reportOrientation === 'portrait' ? 'w-full max-w-[210mm]' : 'w-full max-w-[297mm]'
        }`}
      >
        <div className="border-b-2 border-slate-900 pb-4 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <AMSLogo size="custom" height={70} maxWidth={220} showText={true} />
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">{companySettings.namaPerusahaan}</h2>
              <p className="text-xs text-slate-600 mt-0.5">{companySettings.alamat}</p>
              <p className="text-xs text-slate-500">Telp: {companySettings.telepon} • Email: {companySettings.email}</p>
            </div>
          </div>
          <div className="text-right">
            <h3 className="text-base font-extrabold uppercase text-blue-700 tracking-wider">
              {activeReport === 'stok' && 'Laporan Posisi Stok Gudang'}
              {activeReport === 'pengiriman' && 'Laporan Rekapitulasi Pengiriman'}
              {activeReport === 'pembelian' && 'Laporan Rekapitulasi Pembelian (PO Vendor)'}
              {activeReport === 'penjualan' && 'Laporan Rekapitulasi Penjualan (Invoice)'}
            </h3>
            <div className="text-xs text-slate-500 mt-1">
              Tanggal Cetak: <strong>{new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}</strong>
            </div>
          </div>
        </div>

        {/* 1. Laporan Stok */}
        {activeReport === 'stok' && (
          <div className="space-y-4">
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-100 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-3 border-b">Kode</th>
                  <th className="p-3 border-b">Nama Barang</th>
                  <th className="p-3 border-b">Spesifikasi</th>
                  <th className="p-3 border-b text-right">Stok Aktual</th>
                  <th className="p-3 border-b text-right">Harga Jual Standar</th>
                  <th className="p-3 border-b text-right">Valuasi Stok</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="p-3 font-mono font-bold">{p.kodeBarang}</td>
                    <td className="p-3 font-bold">{p.namaBarang}</td>
                    <td className="p-3 text-slate-500">{p.spesifikasi}</td>
                    <td className="p-3 text-right font-mono font-extrabold">{(p.stokSaatIni ?? 0).toLocaleString()} {p.satuan}</td>
                    <td className="p-3 text-right font-mono">Rp {(p.hargaJualDefault ?? 0).toLocaleString()}</td>
                    <td className="p-3 text-right font-mono font-extrabold text-blue-700">
                      Rp {((p.stokSaatIni ?? 0) * (p.hargaJualDefault ?? 0)).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. Laporan Pengiriman */}
        {activeReport === 'pengiriman' && (
          <div className="space-y-4">
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-100 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-3 border-b">No Surat Jalan</th>
                  <th className="p-3 border-b">Tanggal</th>
                  <th className="p-3 border-b">Customer</th>
                  <th className="p-3 border-b">Driver & Nopol</th>
                  <th className="p-3 border-b text-right">Total Qty Kirim</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deliveryNotes.map((sj) => {
                  const qty = (sj.items || []).reduce((a, b) => a + (b.qtyKirim ?? 0), 0);
                  return (
                    <tr key={sj.id}>
                      <td className="p-3 font-mono font-bold text-indigo-700">{sj.nomorSuratJalan}</td>
                      <td className="p-3 font-mono">{sj.tanggalKirim}</td>
                      <td className="p-3 font-bold">{sj.customerName}</td>
                      <td className="p-3">{sj.namaDriver} ({sj.noPolisi})</td>
                      <td className="p-3 text-right font-mono font-extrabold">{(qty ?? 0).toLocaleString()} PCS</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. Laporan Pembelian */}
        {activeReport === 'pembelian' && (
          <div className="space-y-4">
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-100 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-3 border-b">No PO Vendor</th>
                  <th className="p-3 border-b">Tanggal PO</th>
                  <th className="p-3 border-b">Vendor</th>
                  <th className="p-3 border-b text-right">Subtotal</th>
                  <th className="p-3 border-b text-right">PPN</th>
                  <th className="p-3 border-b text-right">Grand Total (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {poVendors.map((pov) => (
                  <tr key={pov.id}>
                    <td className="p-3 font-mono font-bold text-emerald-700">{pov.nomorPOVendor}</td>
                    <td className="p-3 font-mono">{pov.tanggalPO}</td>
                    <td className="p-3 font-bold">{pov.vendorName}</td>
                    <td className="p-3 text-right font-mono">{(pov.subtotal ?? 0).toLocaleString()}</td>
                    <td className="p-3 text-right font-mono">{(pov.ppnNominal ?? 0).toLocaleString()}</td>
                    <td className="p-3 text-right font-mono font-extrabold text-emerald-800">
                      {(pov.grandTotal ?? 0).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. Laporan Penjualan */}
        {activeReport === 'penjualan' && (
          <div className="space-y-4">
            <table className="w-full text-xs text-left border border-slate-200">
              <thead className="bg-slate-100 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-3 border-b">No Invoice</th>
                  <th className="p-3 border-b">Tanggal</th>
                  <th className="p-3 border-b">Customer</th>
                  <th className="p-3 border-b text-right">Subtotal (DPP)</th>
                  <th className="p-3 border-b text-right">PPN 11%</th>
                  <th className="p-3 border-b text-right">Grand Total (Rp)</th>
                  <th className="p-3 border-b text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="p-3 font-mono font-bold text-violet-800">{inv.nomorInvoice}</td>
                    <td className="p-3 font-mono">{inv.tanggalInvoice}</td>
                    <td className="p-3 font-bold">{inv.customerName}</td>
                    <td className="p-3 text-right font-mono">{(inv.subtotal ?? 0).toLocaleString()}</td>
                    <td className="p-3 text-right font-mono text-violet-700">{(inv.ppnNominal ?? 0).toLocaleString()}</td>
                    <td className="p-3 text-right font-mono font-extrabold text-slate-900 text-sm">
                      {(inv.grandTotal ?? 0).toLocaleString()}
                    </td>
                    <td className="p-3 text-center font-bold text-[10px] text-emerald-700">
                      {inv.statusPembayaran}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 font-extrabold">
                  <td colSpan={5} className="p-3 text-right">TOTAL OMSET PENJUALAN:</td>
                  <td className="p-3 text-right font-mono text-violet-800 text-sm">
                    Rp {invoices.reduce((a, b) => a + (b.grandTotal ?? 0), 0).toLocaleString()}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Signature Area for Printed Report */}
        <div className="pt-10 grid grid-cols-2 text-center text-xs text-slate-700">
          <div>
            <p>Dibuat Oleh,</p>
            <div className="h-16"></div>
            <p className="font-bold border-b border-slate-400 inline-block px-10">( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )</p>
            <p className="text-[10px] text-slate-400">Staff Administrasi Operasional</p>
          </div>
          <div>
            <p>Mengetahui,</p>
            <div className="h-16"></div>
            <p className="font-bold border-b border-slate-400 inline-block px-10">( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )</p>
            <p className="text-[10px] text-slate-400">Finance & Accounting Manager</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
 * 3. SETTINGS VIEW (PENGATURAN PERUSAHAAN)
 * ========================================================================= */
export const SettingsView: React.FC = () => {
  const {
    companySettings,
    updateCompanySettings,
    users,
    currentUser,
    updateAdminProfile,
    isDbConnected,
    dbInfo,
    apiUrl,
    setApiUrl,
    checkDbConnection,
    syncDataFromDb,
  } = useApp();

  const adminUser = users.find((u) => u.id === 'user-admin' || u.role === 'admin') || currentUser || users[0];

  const [settings, setSettings] = useState(companySettings);
  const [adminNama, setAdminNama] = useState(adminUser?.nama || '');
  const [adminJabatan, setAdminJabatan] = useState(adminUser?.jabatan || '');
  const [adminEmail, setAdminEmail] = useState(adminUser?.email || '');
  const [saved, setSaved] = useState(false);
  const [inputUrl, setInputUrl] = useState(apiUrl);
  const [isCheckingDb, setIsCheckingDb] = useState(false);
  const [dbMessage, setDbMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    setSettings(companySettings);
  }, [companySettings]);

  useEffect(() => {
    if (adminUser) {
      setAdminNama(adminUser.nama || '');
      setAdminJabatan(adminUser.jabatan || '');
      setAdminEmail(adminUser.email || '');
    }
  }, [adminUser]);

  useEffect(() => {
    setInputUrl(apiUrl);
  }, [apiUrl]);

  const handleTestDb = async () => {
    setIsCheckingDb(true);
    setDbMessage(null);
    try {
      const connected = await checkDbConnection();
      if (connected) {
        setDbMessage('Berhasil terhubung ke database MySQL localhost!');
      } else {
        setDbMessage('Tidak dapat terhubung. Pastikan MySQL pada XAMPP/Laragon sudah berjalan.');
      }
    } finally {
      setIsCheckingDb(false);
    }
  };

  const handleSyncDb = async () => {
    setIsSyncing(true);
    setDbMessage(null);
    try {
      const success = await syncDataFromDb();
      if (success) {
        setDbMessage('Seluruh data berhasil disinkronkan dari database MySQL!');
      } else {
        setDbMessage('Gagal mengambil data dari MySQL. Pastikan API PHP berjalan.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanySettings(settings);
    if (adminNama.trim()) {
      updateAdminProfile({
        nama: adminNama,
        jabatan: adminJabatan,
        email: adminEmail,
      });
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Pengaturan Sistem, Database & Template</h1>
        <p className="text-xs text-slate-500 mt-1">
          Koneksi Database MySQL Localhost, Profil Perusahaan (Kop Surat), Rekening Bank, dan Pejabat Penandatangan.
        </p>
      </div>

      {/* DATABASE MYSQL & BACKEND PHP CONFIGURATION CARD */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isDbConnected ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' : 'bg-amber-500 text-white shadow-md shadow-amber-500/20'}`}>
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Database MySQL (Localhost) & Backend PHP</h3>
              <p className="text-[11px] text-slate-500">Koneksi REST API PHP dan Database MySQL `ams_db` (XAMPP / Laragon)</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              isDbConnected 
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}>
              <span className={`w-2 h-2 rounded-full ${isDbConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
              {isDbConnected ? 'Terhubung (MySQL Aktif)' : 'Mode Standalone (LocalStorage)'}
            </span>
          </div>
        </div>

        {dbMessage && (
          <div className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
            isDbConnected ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' : 'bg-amber-50 border border-amber-200 text-amber-800'
          }`}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{dbMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1 text-xs">
          <div className="sm:col-span-2">
            <label className="font-bold text-slate-700 block mb-1">URL Endpoint REST API PHP</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="http://localhost:8000/api atau http://localhost/ams_api"
                className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono text-xs text-slate-800 outline-none focus:bg-white focus:ring-2 focus:ring-blue-500/20"
              />
              <button
                type="button"
                onClick={() => setApiUrl(inputUrl)}
                className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold cursor-pointer transition-colors shrink-0"
              >
                Set URL
              </button>
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Default: <code className="font-mono text-slate-600">http://localhost:8000/api</code> atau <code className="font-mono text-slate-600">http://localhost/ams_api</code>
            </p>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Status Informasi DB</label>
            <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl space-y-1 font-mono text-[11px] text-slate-600">
              <div className="flex justify-between">
                <span>Database:</span>
                <span className="font-bold text-slate-800">{dbInfo?.database || 'ams_db'}</span>
              </div>
              <div className="flex justify-between">
                <span>Host:</span>
                <span className="font-bold text-slate-800">{dbInfo?.host || 'localhost'}</span>
              </div>
              <div className="flex justify-between">
                <span>Tabel Aktif:</span>
                <span className="font-bold text-slate-800">{dbInfo?.tablesCount ?? (isDbConnected ? '15' : '-')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTestDb}
              disabled={isCheckingDb}
              className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCheckingDb ? 'animate-spin' : ''}`} />
              <span>{isCheckingDb ? 'Memeriksa...' : 'Test Koneksi MySQL'}</span>
            </button>

            {isDbConnected && (
              <button
                type="button"
                onClick={handleSyncDb}
                disabled={isSyncing}
                className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Data dari MySQL'}</span>
              </button>
            )}
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-slate-400" />
            <span>File Skema: <code className="font-mono text-blue-600 font-bold">database.sql</code></span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        {saved && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Pengaturan berhasil diperbarui dan disimpan!
          </div>
        )}

        {/* Logo Branding & Upload Component */}
        <LogoUploader
          currentLogoUrl={settings.logoUrl || '/logo-ams.svg'}
          logoScale={settings.logoScale || 100}
          companyName={settings.namaPerusahaan}
          tagline={settings.tagline}
          alamat={settings.alamat}
          telepon={settings.telepon}
          email={settings.email}
          onLogoChange={(newLogoUrl) => setSettings({ ...settings, logoUrl: newLogoUrl })}
          onLogoScaleChange={(newScale) => setSettings({ ...settings, logoScale: newScale })}
        />

        <div className="space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm border-b pb-2">Identitas & Kop Surat Perusahaan</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Nama Resmi Perusahaan</label>
              <input
                type="text"
                value={settings.namaPerusahaan}
                onChange={(e) => setSettings({ ...settings, namaPerusahaan: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Tagline / Slogan Perusahaan</label>
              <input
                type="text"
                value={settings.tagline || ''}
                placeholder="Packaging Supplier & Distribution Service"
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">Alamat Kantor & Gudang</label>
              <textarea
                rows={2}
                value={settings.alamat}
                onChange={(e) => setSettings({ ...settings, alamat: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Kota / Wilayah & Kode Pos</label>
              <input
                type="text"
                value={settings.kota || ''}
                placeholder="Pamulang - Tangerang Selatan Banten 15416"
                onChange={(e) => setSettings({ ...settings, kota: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Website Resmi</label>
              <input
                type="text"
                value={settings.website || ''}
                placeholder="www.anekamitrasejahtera.co.id"
                onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Nomor Telepon</label>
              <input
                type="text"
                value={settings.telepon}
                onChange={(e) => setSettings({ ...settings, telepon: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Email Resmi</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">NPWP Perusahaan</label>
              <input
                type="text"
                value={settings.npwp}
                onChange={(e) => setSettings({ ...settings, npwp: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Default Tarif PPN (%)</label>
              <input
                type="number"
                value={settings.ppnPersenDefault}
                onChange={(e) => setSettings({ ...settings, ppnPersenDefault: Number(e.target.value) || 11 })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono font-bold text-blue-700"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="font-extrabold text-slate-900 text-sm border-b pb-2">Rekening Bank Pembayaran Invoice</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Nama Bank</label>
              <input
                type="text"
                value={settings.namaBank}
                onChange={(e) => setSettings({ ...settings, namaBank: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Nomor Rekening</label>
              <input
                type="text"
                value={settings.nomorRekening}
                onChange={(e) => setSettings({ ...settings, nomorRekening: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-mono font-bold text-emerald-800"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Atas Nama Rekening</label>
              <input
                type="text"
                value={settings.atasNamaRekening}
                onChange={(e) => setSettings({ ...settings, atasNamaRekening: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="font-extrabold text-slate-900 text-sm border-b pb-2">Profil Akun Administrator</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Nama Lengkap Admin</label>
              <input
                type="text"
                value={adminNama}
                onChange={(e) => setAdminNama(e.target.value)}
                placeholder="Nama lengkap administrator..."
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Jabatan Admin</label>
              <input
                type="text"
                value={adminJabatan}
                onChange={(e) => setAdminJabatan(e.target.value)}
                placeholder="Contoh: Direktur Operasional"
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Email Admin</label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@ams.co.id"
                className="w-full bg-white border border-slate-300 rounded-xl p-2"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="font-extrabold text-slate-900 text-sm border-b pb-2">Penandatangan Dokumen Resmi</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Direktur Utama</label>
              <input
                type="text"
                value={settings.namaDirektur}
                onChange={(e) => setSettings({ ...settings, namaDirektur: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Finance & Penandatangan Invoice</label>
              <input
                type="text"
                value={settings.namaPenandatanganInvoice}
                onChange={(e) => setSettings({ ...settings, namaPenandatanganInvoice: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Kepala Gudang (TTB & SJ)</label>
              <input
                type="text"
                value={settings.bagianGudang}
                onChange={(e) => setSettings({ ...settings, bagianGudang: e.target.value })}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-bold"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button
            type="submit"
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Perubahan Pengaturan</span>
          </button>
        </div>
      </form>
    </div>
  );
};
