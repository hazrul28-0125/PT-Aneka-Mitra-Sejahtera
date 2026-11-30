import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { POCustomer } from '../../types';
import { POCustomerModal } from './POCustomerModal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  FileText,
  Plus,
  Printer,
  Sparkles,
  GitMerge,
  Truck,
  Edit2,
  Trash2,
} from 'lucide-react';

interface POCustomerViewProps {
  onOpenNewPOCModal: () => void;
  onOpenNewPOVFromPOC?: (pocId: string) => void;
  onProceedToPOV?: (pocId: string) => void;
  onOpenNewSJFromPOC?: (pocId: string) => void;
  onProceedToSJ?: (pocId: string) => void;
}

export const POCustomerView: React.FC<POCustomerViewProps> = ({
  onOpenNewPOCModal,
  onOpenNewPOVFromPOC,
  onProceedToPOV,
  onOpenNewSJFromPOC,
  onProceedToSJ,
}) => {
  const {
    poCustomers,
    setSelectedDocForChain,
    setSelectedDocForPrint,
    deletePOCustomer,
  } = useApp();

  const [editingPOC, setEditingPOC] = useState<POCustomer | null>(null);
  const [deletingPOC, setDeletingPOC] = useState<POCustomer | null>(null);

  const handleCreatePOV = (pocId: string) => {
    if (onOpenNewPOVFromPOC) onOpenNewPOVFromPOC(pocId);
    else if (onProceedToPOV) onProceedToPOV(pocId);
  };

  const handleCreateSJ = (pocId: string) => {
    if (onOpenNewSJFromPOC) onOpenNewSJFromPOC(pocId);
    else if (onProceedToSJ) onProceedToSJ(pocId);
  };

  const handleDelete = (poc: POCustomer) => {
    setDeletingPOC(poc);
  };

  const handleConfirmDelete = () => {
    if (deletingPOC) {
      deletePOCustomer(deletingPOC.id);
      setDeletingPOC(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Title & Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              Dokumen Tahap 1
            </span>
            <span className="text-xs text-slate-400">Pemicu Rantai Dokumen</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            Data Purchase Order Customer (PO Customer)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Input PO Customer sekali saja. Sistem akan meneruskan data customer, produk, dan kuantitas ke PO Vendor, Surat Jalan, dan Invoice.
          </p>
        </div>

        <button
          onClick={onOpenNewPOCModal}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Input PO Customer Baru</span>
        </button>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Daftar PO Customer ({poCustomers.length})
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Nomor PO & Ref</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">Detail Barang</th>
                <th className="p-3.5 text-right">Qty Total</th>
                <th className="p-3.5 text-right">Grand Total (Rp)</th>
                <th className="p-3.5">Tgl PO / Rencana Kirim</th>
                <th className="p-3.5 text-center">Status Rantai</th>
                <th className="p-3.5 text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {poCustomers.map((poc) => {
                const totalQty = poc.items.reduce((acc, i) => acc + i.qty, 0);
                const hasPOVendor = poc.poVendorIds && poc.poVendorIds.length > 0;
                const hasSJ = poc.deliveryNoteIds && poc.deliveryNoteIds.length > 0;

                return (
                  <tr key={poc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5">
                      <div className="font-mono font-bold text-blue-600">{poc.nomorReferensi}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{poc.nomorPO}</div>
                    </td>
                    <td className="p-3.5 font-bold text-slate-800">
                      <div>{poc.customerName}</div>
                      <div className="text-[10px] text-slate-400 font-normal truncate max-w-xs">{poc.customerAddress}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="space-y-0.5">
                        {poc.items.map((it, idx) => (
                          <div key={it.id ? `${it.id}-${idx}` : `it-${idx}`} className="font-medium text-slate-700">
                            {it.namaBarang} ({it.qty.toLocaleString()} {it.satuan})
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5 text-right font-mono font-bold text-slate-800">
                      {totalQty.toLocaleString()}
                    </td>
                    <td className="p-3.5 text-right font-mono font-extrabold text-slate-900">
                      {poc.grandTotal.toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      <div className="text-slate-700">{poc.tanggalPO}</div>
                      <div className="text-[10px] text-slate-400">Kirim: {poc.rencanaPengiriman}</div>
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'poc', id: poc.id })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer border border-blue-200"
                      >
                        <GitMerge className="w-3 h-3" />
                        <span>{poc.status}</span>
                      </button>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Auto Generate Next Action */}
                        {!hasPOVendor ? (
                          <button
                            onClick={() => handleCreatePOV(poc.id)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition-colors cursor-pointer"
                            title="Buat PO Vendor otomatis tanpa ketik ulang"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>+ PO Vendor</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => handleCreateSJ(poc.id)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition-colors cursor-pointer"
                            title="Buat Surat Jalan pengiriman"
                          >
                            <Truck className="w-3 h-3" />
                            <span>+ Surat Jalan</span>
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedDocForPrint({ type: 'poc', id: poc.id })}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Cetak / Preview PO Customer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setEditingPOC(poc)}
                          className="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit PO Customer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(poc)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus PO Customer"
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

      {editingPOC && (
        <POCustomerModal
          isOpen={!!editingPOC}
          onClose={() => setEditingPOC(null)}
          editData={editingPOC}
        />
      )}

      <ConfirmModal
        isOpen={!!deletingPOC}
        onClose={() => setDeletingPOC(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus PO Customer"
        message={`Yakin ingin menghapus PO Customer "${deletingPOC?.nomorReferensi || deletingPOC?.nomorPO}" dari "${deletingPOC?.customerName}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus PO Customer"
        isDanger={true}
      />
    </div>
  );
};
