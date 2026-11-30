import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DeliveryNote } from '../../types';
import { DeliveryNoteModal } from './DeliveryNoteModal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Truck,
  Plus,
  Printer,
  GitMerge,
  Receipt,
  UserCheck,
  Edit2,
  Trash2,
} from 'lucide-react';

interface DeliveryNoteViewProps {
  onOpenNewSJModal: () => void;
  onOpenNewInvFromSJ?: (sjId: string) => void;
  onProceedToInvoice?: (sjId: string) => void;
}

export const DeliveryNoteView: React.FC<DeliveryNoteViewProps> = ({
  onOpenNewSJModal,
  onOpenNewInvFromSJ,
  onProceedToInvoice,
}) => {
  const {
    deliveryNotes,
    setSelectedDocForChain,
    setSelectedDocForPrint,
    deleteDeliveryNote,
  } = useApp();

  const [editingSJ, setEditingSJ] = useState<DeliveryNote | null>(null);
  const [deletingSJ, setDeletingSJ] = useState<DeliveryNote | null>(null);

  const handleCreateInv = (sjId: string) => {
    if (onOpenNewInvFromSJ) onOpenNewInvFromSJ(sjId);
    else if (onProceedToInvoice) onProceedToInvoice(sjId);
  };

  const handleDelete = (sj: DeliveryNote) => {
    setDeletingSJ(sj);
  };

  const handleConfirmDelete = () => {
    if (deletingSJ) {
      deleteDeliveryNote(deletingSJ.id);
      setDeletingSJ(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Title & Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
              Dokumen Tahap 4
            </span>
            <span className="text-xs text-slate-400">Pengiriman Barang ke Customer</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            Data Surat Jalan Pengiriman (SJ)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Surat jalan resmi pengiriman barang. Mengurangi stok gudang secara otomatis dan menjadi dasar terbitnya Invoice.
          </p>
        </div>

        <button
          onClick={onOpenNewSJModal}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Buat Surat Jalan Baru</span>
        </button>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Daftar Surat Jalan ({deliveryNotes.length})
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Nomor Surat Jalan</th>
                <th className="p-3.5">Customer Tujuan</th>
                <th className="p-3.5">Ref PO Customer</th>
                <th className="p-3.5">Detail Barang & Qty Kirim</th>
                <th className="p-3.5">Driver & Armada</th>
                <th className="p-3.5">Tgl Kirim</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deliveryNotes.map((sj) => {
                const hasInvoice = sj.invoiceId;

                return (
                  <tr key={sj.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-extrabold text-indigo-700">
                      {sj.nomorSuratJalan}
                    </td>
                    <td className="p-3.5 font-bold text-slate-800">
                      <div>{sj.customerName}</div>
                      <div className="text-[10px] text-slate-400 font-normal truncate max-w-xs">{sj.alamatKirim}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-mono text-blue-600 font-semibold">{sj.poCustomerNomorRef}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="space-y-0.5">
                        {sj.items.map((it, idx) => (
                          <div key={it.id ? `${it.id}-${idx}` : `it-${idx}`} className="font-medium text-slate-700 flex items-center gap-1.5">
                            <span className="font-bold text-indigo-700">{it.qtyKirim.toLocaleString()} {it.satuan}</span>
                            <span>{it.namaBarang}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-800 flex items-center gap-1">
                        <UserCheck className="w-3 h-3 text-slate-400" />
                        <span>{sj.namaDriver}</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono">{sj.noPolisi} ({sj.jenisKendaraan})</div>
                    </td>
                    <td className="p-3.5 font-semibold text-slate-700">
                      {sj.tanggalKirim}
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'sj', id: sj.id })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-900 hover:bg-indigo-100 transition-colors cursor-pointer border border-indigo-200"
                      >
                        <GitMerge className="w-3 h-3" />
                        <span>{sj.status}</span>
                      </button>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!hasInvoice ? (
                          <button
                            onClick={() => handleCreateInv(sj.id)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition-colors cursor-pointer"
                            title="Generate invoice penagihan otomatis"
                          >
                            <Receipt className="w-3 h-3" />
                            <span>+ Invoice</span>
                          </button>
                        ) : null}

                        <button
                          onClick={() => setSelectedDocForPrint({ type: 'sj', id: sj.id })}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Cetak Surat Jalan"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setEditingSJ(sj)}
                          className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Surat Jalan"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(sj)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus Surat Jalan"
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

      {editingSJ && (
        <DeliveryNoteModal
          isOpen={!!editingSJ}
          onClose={() => setEditingSJ(null)}
          editData={editingSJ}
        />
      )}

      <ConfirmModal
        isOpen={!!deletingSJ}
        onClose={() => setDeletingSJ(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Surat Jalan (SJ)"
        message={`Yakin ingin menghapus Surat Jalan "${deletingSJ?.nomorSuratJalan}" ke "${deletingSJ?.customerName}"? Stok barang yang dikirim akan dikembalikan ke gudang.`}
        confirmText="Hapus Surat Jalan"
        isDanger={true}
      />
    </div>
  );
};
