import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { GoodsReceipt } from '../../types';
import { GoodsReceiptModal } from './GoodsReceiptModal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  PackageCheck,
  Plus,
  Printer,
  GitMerge,
  Truck,
  TrendingUp,
  Edit2,
  Trash2,
} from 'lucide-react';

interface GoodsReceiptViewProps {
  onOpenNewTTBModal: () => void;
  onOpenNewSJFromPOC?: (pocId: string) => void;
  onProceedToSJ?: (pocId: string) => void;
}

export const GoodsReceiptView: React.FC<GoodsReceiptViewProps> = ({
  onOpenNewTTBModal,
  onOpenNewSJFromPOC,
  onProceedToSJ,
}) => {
  const {
    goodsReceipts,
    setSelectedDocForChain,
    setSelectedDocForPrint,
    deleteGoodsReceipt,
  } = useApp();

  const [editingTTB, setEditingTTB] = useState<GoodsReceipt | null>(null);
  const [deletingTTB, setDeletingTTB] = useState<GoodsReceipt | null>(null);

  const handleCreateSJ = (pocId: string) => {
    if (onOpenNewSJFromPOC) onOpenNewSJFromPOC(pocId);
    else if (onProceedToSJ) onProceedToSJ(pocId);
  };

  const handleDelete = (ttb: GoodsReceipt) => {
    setDeletingTTB(ttb);
  };

  const handleConfirmDelete = () => {
    if (deletingTTB) {
      deleteGoodsReceipt(deletingTTB.id);
      setDeletingTTB(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Title & Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              Dokumen Tahap 3
            </span>
            <span className="text-xs text-slate-400">Penerimaan Gudang & Penambahan Stok</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            Data Tanda Terima Barang (TTB)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Mencatat barang yang benar-benar masuk ke gudang dari Vendor. Stok inventaris langsung bertambah secara otomatis.
          </p>
        </div>

        <button
          onClick={onOpenNewTTBModal}
          className="px-4 py-2.5 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Input Penerimaan Barang (TTB)</span>
        </button>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Daftar TTB ({goodsReceipts.length})
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Nomor TTB</th>
                <th className="p-3.5">Vendor Pengirim</th>
                <th className="p-3.5">Ref PO Vendor</th>
                <th className="p-3.5">Detail Barang & Qty Masuk</th>
                <th className="p-3.5">Kondisi & Packaging</th>
                <th className="p-3.5">Tgl Terima / Penerima</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {goodsReceipts.map((ttb) => {
                return (
                  <tr key={ttb.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-extrabold text-amber-800">
                      {ttb.nomorTTB}
                    </td>
                    <td className="p-3.5 font-bold text-slate-800">
                      {ttb.vendorName}
                    </td>
                    <td className="p-3.5">
                      <div className="font-mono text-emerald-700 font-semibold">{ttb.nomorPOVendor}</div>
                      <div className="text-[10px] text-slate-400">Ref: {ttb.poCustomerNomorRef || '-'}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="space-y-0.5">
                        {ttb.items.map((it, idx) => (
                          <div key={it.id ? `${it.id}-${idx}` : `it-${idx}`} className="font-medium text-slate-700 flex items-center gap-1.5">
                            <span className="font-bold text-emerald-700">+{it.qtyDiterima.toLocaleString()} {it.satuan}</span>
                            <span>{it.namaBarang}</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5">
                      {ttb.items.map((it, idx) => (
                        <div key={it.id ? `${it.id}-cond-${idx}` : `cond-${idx}`}>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {it.kondisi}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">{it.keteranganPackaging}</div>
                        </div>
                      ))}
                    </td>
                    <td className="p-3.5">
                      <div className="text-slate-800 font-semibold">{ttb.tanggalPenerimaan}</div>
                      <div className="text-[10px] text-slate-400">{ttb.penerima}</div>
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'ttb', id: ttb.id })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer border border-amber-200"
                      >
                        <GitMerge className="w-3 h-3" />
                        <span>{ttb.status}</span>
                      </button>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {ttb.poCustomerId && (
                          <button
                            onClick={() => handleCreateSJ(ttb.poCustomerId!)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition-colors cursor-pointer"
                            title="Lanjut buat Surat Jalan ke customer"
                          >
                            <Truck className="w-3 h-3" />
                            <span>+ Surat Jalan</span>
                          </button>
                        )}

                        <button
                          onClick={() => setSelectedDocForPrint({ type: 'ttb', id: ttb.id })}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Cetak Tanda Terima Barang"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setEditingTTB(ttb)}
                          className="p-1.5 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit TTB"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(ttb)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus TTB"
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

      {editingTTB && (
        <GoodsReceiptModal
          isOpen={!!editingTTB}
          onClose={() => setEditingTTB(null)}
          editData={editingTTB}
        />
      )}

      <ConfirmModal
        isOpen={!!deletingTTB}
        onClose={() => setDeletingTTB(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Tanda Terima Barang (TTB)"
        message={`Yakin ingin menghapus TTB "${deletingTTB?.nomorTTB}" dari "${deletingTTB?.vendorName}"? Stok barang yang ditambahkan dari TTB ini akan dikurangi kembali.`}
        confirmText="Hapus TTB"
        isDanger={true}
      />
    </div>
  );
};
