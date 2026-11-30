import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { POVendor } from '../../types';
import { POVendorModal } from './POVendorModal';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Building2,
  Plus,
  Printer,
  PackageCheck,
  GitMerge,
  ChevronRight,
  ExternalLink,
  Edit2,
  Trash2,
} from 'lucide-react';

interface POVendorViewProps {
  onOpenNewPOVModal: () => void;
  onOpenNewTTBFromPOV?: (povId: string) => void;
  onProceedToTTB?: (povId: string) => void;
}

export const POVendorView: React.FC<POVendorViewProps> = ({
  onOpenNewPOVModal,
  onOpenNewTTBFromPOV,
  onProceedToTTB,
}) => {
  const {
    poVendors,
    setSelectedDocForChain,
    setSelectedDocForPrint,
    deletePOVendor,
  } = useApp();

  const [editingPOV, setEditingPOV] = useState<POVendor | null>(null);
  const [deletingPOV, setDeletingPOV] = useState<POVendor | null>(null);

  const handleCreateTTB = (povId: string) => {
    if (onOpenNewTTBFromPOV) {
      onOpenNewTTBFromPOV(povId);
    } else if (onProceedToTTB) {
      onProceedToTTB(povId);
    }
  };

  const handleDelete = (pov: POVendor) => {
    setDeletingPOV(pov);
  };

  const handleConfirmDelete = () => {
    if (deletingPOV) {
      deletePOVendor(deletingPOV.id);
      setDeletingPOV(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Title & Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              Dokumen Tahap 2
            </span>
            <span className="text-xs text-slate-400">Pemesanan ke Pabrik / Vendor</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
            Data Purchase Order Vendor (PO Vendor)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Dibuat langsung dari PO Customer dengan nomor dokumen otomatis sesuai standar perusahaan.
          </p>
        </div>

        <button
          onClick={onOpenNewPOVModal}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>+ Buat PO Vendor Baru</span>
        </button>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Daftar PO Vendor ({poVendors.length})
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-3.5">Nomor PO Vendor</th>
                <th className="p-3.5">Vendor / Supplier</th>
                <th className="p-3.5">Ref PO Customer</th>
                <th className="p-3.5">Detail Barang & Harga Beli</th>
                <th className="p-3.5 text-right">Grand Total (Rp)</th>
                <th className="p-3.5">Tgl PO / RDD</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-right">Aksi Cepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {poVendors.map((pov) => {
                const hasTTB = pov.goodsReceiptIds && pov.goodsReceiptIds.length > 0;

                return (
                  <tr key={pov.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-mono font-extrabold text-emerald-700">
                      {pov.nomorPOVendor}
                    </td>
                    <td className="p-3.5 font-bold text-slate-800">
                      <div>{pov.vendorName}</div>
                      <div className="text-[10px] text-slate-400 font-normal truncate max-w-xs">{pov.vendorAddress}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-mono text-blue-600 font-semibold">{pov.poCustomerNomorRef || '-'}</div>
                      <div className="text-[10px] text-slate-400">{pov.customerName || '-'}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="space-y-0.5">
                        {pov.items.map((it, idx) => (
                          <div key={it.id ? `${it.id}-${idx}` : `it-${idx}`} className="font-medium text-slate-700">
                            {it.namaBarang} ({it.qty.toLocaleString()} {it.satuan} @ Rp {it.hargaBeli.toLocaleString()})
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5 text-right font-mono font-extrabold text-slate-900">
                      {pov.grandTotal.toLocaleString()}
                    </td>
                    <td className="p-3.5">
                      <div className="text-slate-700">{pov.tanggalPO}</div>
                      <div className="text-[10px] font-semibold text-emerald-600">RDD: {pov.rdd}</div>
                    </td>
                    <td className="p-3.5 text-center">
                      <button
                        onClick={() => setSelectedDocForChain({ type: 'pov', id: pov.id })}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer border border-emerald-200"
                      >
                        <GitMerge className="w-3 h-3" />
                        <span>{pov.status}</span>
                      </button>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleCreateTTB(pov.id)}
                          className="flex items-center gap-1 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] shadow-xs transition-colors cursor-pointer"
                          title="Input penerimaan barang fisik di gudang"
                        >
                          <PackageCheck className="w-3 h-3" />
                          <span>+ TTB</span>
                        </button>

                        <button
                          onClick={() => setSelectedDocForPrint({ type: 'pov', id: pov.id })}
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Cetak / Preview PO Vendor"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setEditingPOV(pov)}
                          className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit PO Vendor"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(pov)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus PO Vendor"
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

      {editingPOV && (
        <POVendorModal
          isOpen={!!editingPOV}
          onClose={() => setEditingPOV(null)}
          editData={editingPOV}
        />
      )}

      <ConfirmModal
        isOpen={!!deletingPOV}
        onClose={() => setDeletingPOV(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus PO Vendor"
        message={`Yakin ingin menghapus PO Vendor "${deletingPOV?.nomorPOVendor}" kepada "${deletingPOV?.vendorName}"? Tindakan ini tidak dapat dibatalkan.`}
        confirmText="Hapus PO Vendor"
        isDanger={true}
      />
    </div>
  );
};
