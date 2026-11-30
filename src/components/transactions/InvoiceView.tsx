import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Invoice } from '../../types';
import { InvoiceModal } from './InvoiceModal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Receipt,
  Plus,
  Printer,
  GitMerge,
  CreditCard,
  CheckCircle2,
  Clock,
  Edit2,
  Trash2,
} from 'lucide-react';
import { PaymentStatus } from '../../types';

interface InvoiceViewProps {
  onOpenNewInvModal: () => void;
}

export const InvoiceView: React.FC<InvoiceViewProps> = ({ onOpenNewInvModal }) => {
  const {
    invoices,
    updateInvoicePaymentStatus,
    setSelectedDocForChain,
    setSelectedDocForPrint,
    deleteInvoice,
  } = useApp();

  const [editingInv, setEditingInv] = useState<Invoice | null>(null);
  const [deletingInv, setDeletingInv] = useState<Invoice | null>(null);

  const handleStatusToggle = (invId: string, current: PaymentStatus) => {
    const nextStatus: PaymentStatus =
      current === 'LUNAS' ? 'BELUM_LUNAS' : current === 'BELUM_LUNAS' ? 'SEBAGIAN' : 'LUNAS';
    updateInvoicePaymentStatus(invId, nextStatus);
  };

  const handleDelete = (inv: Invoice) => {
    setDeletingInv(inv);
  };

  const handleConfirmDelete = () => {
    if (deletingInv) {
      deleteInvoice(deletingInv.id);
      setDeletingInv(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Title & Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-100 text-violet-800">
              Dokumen Tahap 5
            </span>
            <span className="text-xs text-slate-400">Tahap Akhir Siklus Rantai Distribusi</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            Data Invoice Tagihan Customer
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Menghitung otomatis harga jual dari PO Customer, kuantitas terkirim dari Surat Jalan, serta kalkulasi PPN 11%.
          </p>
        </div>

        <button
          onClick={onOpenNewInvModal}
          className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 active:bg-violet-800 text-white rounded-xl text-xs font-bold shadow-md shadow-violet-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Generate Invoice Baru</span>
        </button>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Daftar Invoice ({invoices.length})
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Nomor Invoice</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Ref Surat Jalan & PO</th>
                <th className="p-3.5 text-right">Subtotal (DPP)</th>
                <th className="p-3.5 text-right">PPN 11%</th>
                <th className="p-3.5 text-right">Grand Total (Rp)</th>
                <th className="p-3.5">Tgl Inv / Jatuh Tempo</th>
                <th className="p-3.5 text-center">Status Pembayaran</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => {
                const isLunas = inv.statusPembayaran === 'LUNAS';

                return (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-extrabold text-violet-800">
                      {inv.nomorInvoice}
                    </td>
                    <td className="p-3.5 font-bold text-slate-800">
                      <div>{inv.customerName}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-mono text-indigo-700 font-semibold">{inv.nomorSuratJalan}</div>
                      <div className="text-[10px] text-slate-400 font-mono">Ref PO: {inv.poCustomerNomorRef}</div>
                    </td>
                    <td className="p-3.5 text-right font-mono font-medium text-slate-700">
                      {inv.subtotal.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono font-medium text-violet-700">
                      {inv.ppnNominal.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono font-extrabold text-slate-900 text-sm">
                      {inv.grandTotal.toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      <div className="text-slate-800 font-semibold">{inv.tanggalInvoice}</div>
                      <div className="text-[10px] text-slate-500 font-semibold">Tempo: {inv.tanggalJatuhTempo}</div>
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => handleStatusToggle(inv.id, inv.statusPembayaran)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all cursor-pointer ${
                          isLunas
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                        }`}
                        title="Klik untuk mengubah status pembayaran"
                      >
                        {isLunas ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3 text-amber-600" />}
                        <span>{inv.statusPembayaran}</span>
                      </button>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedDocForChain({ type: 'inv', id: inv.id })}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Lihat Alur Rantai Dokumen"
                        >
                          <GitMerge className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setSelectedDocForPrint({ type: 'inv', id: inv.id })}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Cetak Invoice Tagihan"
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
                          onClick={() => handleDelete(inv)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Invoice"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {editingInv && (
        <InvoiceModal
          isOpen={!!editingInv}
          onClose={() => setEditingInv(null)}
          editData={editingInv}
        />
      )}

      <ConfirmModal
        isOpen={!!deletingInv}
        onClose={() => setDeletingInv(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Invoice Penagihan"
        message={`Yakin ingin menghapus Invoice "${deletingInv?.nomorInvoice}" untuk "${deletingInv?.customerName}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus Invoice"
        isDanger={true}
      />
    </div>
  );
};
