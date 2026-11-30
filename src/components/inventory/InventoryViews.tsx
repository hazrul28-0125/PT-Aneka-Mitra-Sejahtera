import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Layers,
  ArrowDownToLine,
  ArrowUpFromLine,
  Search,
  Filter,
  PackageCheck,
  Truck,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  FileSpreadsheet,
} from 'lucide-react';

/* =========================================================================
 * 1. STOK BARANG & KARTU STOK
 * ========================================================================= */
export const StokBarangView: React.FC = () => {
  const { products, stockMovements, setSelectedDocForChain } = useApp();
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id || '');
  const [search, setSearch] = useState('');

  const selectedProduct = products.find((p) => p.id === selectedProductId) || products[0];

  // Stock card movements for the selected product
  const movements = stockMovements
    .filter((s) => s.productId === selectedProduct?.id)
    .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              Inventory Module
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Kartu Stok & Posisi Gudang</h1>
          <p className="text-xs text-slate-500 mt-1">
            Tracking mutasi barang real-time: Tanda Terima Barang (+Stok) dan Surat Jalan Pengiriman (-Stok).
          </p>
        </div>
      </div>

      {/* Product Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {products.map((p) => {
          const isSelected = p.id === selectedProduct?.id;
          return (
            <div
              key={p.id}
              onClick={() => setSelectedProductId(p.id)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-mono font-bold uppercase ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>
                  {p.kodeBarang}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isSelected ? 'bg-white/20' : 'bg-slate-100 text-slate-600'}`}>
                  {p.satuan}
                </span>
              </div>
              <h3 className="font-extrabold text-sm mt-1">{p.namaBarang}</h3>
              <div className={`text-xs mt-0.5 truncate ${isSelected ? 'text-blue-100' : 'text-slate-400'}`}>
                {p.spesifikasi}
              </div>
              <div className="mt-3 pt-2 border-t border-current/20 flex items-center justify-between">
                <span className="text-xs">Stok Gudang:</span>
                <span className="text-base font-extrabold font-mono">{p.stokSaatIni.toLocaleString()}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Product Stock Card History */}
      {selectedProduct && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-600" />
                Buku Mutasi / Kartu Stok: {selectedProduct.namaBarang} ({selectedProduct.kodeBarang})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Spesifikasi: {selectedProduct.spesifikasi} • Lokasi: Gudang Utama AMS Cikarang
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-[10px] text-slate-400 font-bold uppercase">Posisi Stok Saat Ini</div>
                <div className="text-xl font-extrabold font-mono text-blue-600">
                  {selectedProduct.stokSaatIni.toLocaleString()} {selectedProduct.satuan}
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Tanggal & Jam</th>
                  <th className="p-3.5">Tipe Mutasi</th>
                  <th className="p-3.5">Nomor Referensi Dokumen</th>
                  <th className="p-3.5">Pihak Terkait (Customer/Vendor)</th>
                  <th className="p-3.5 text-right text-emerald-700">Masuk (+)</th>
                  <th className="p-3.5 text-right text-rose-700">Keluar (-)</th>
                  <th className="p-3.5 text-right font-bold text-slate-900">Saldo Akhir</th>
                  <th className="p-3.5">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {movements.map((mov, idx) => {
                  const isMasuk = mov.tipe === 'MASUK';
                  return (
                    <tr key={mov.id ? `${mov.id}-${idx}` : `mov-${idx}`} className="hover:bg-slate-50">
                      <td className="p-3.5 font-mono text-slate-600">{mov.tanggal}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isMasuk ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {isMasuk ? <ArrowDownToLine className="w-3 h-3" /> : <ArrowUpFromLine className="w-3 h-3" />}
                          <span>{isMasuk ? 'BARANG MASUK' : 'BARANG KELUAR'}</span>
                        </span>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-blue-600">{mov.referensiDokumen}</td>
                      <td className="p-3.5 font-medium text-slate-800">{mov.partnerName}</td>
                      <td className="p-3.5 text-right font-mono font-extrabold text-emerald-700">
                        {mov.qtyMasuk > 0 ? `+${mov.qtyMasuk.toLocaleString()}` : '-'}
                      </td>
                      <td className="p-3.5 text-right font-mono font-extrabold text-rose-700">
                        {mov.qtyKeluar > 0 ? `-${mov.qtyKeluar.toLocaleString()}` : '-'}
                      </td>
                      <td className="p-3.5 text-right font-mono font-extrabold text-slate-900 text-sm">
                        {mov.saldoAkhir.toLocaleString()} {selectedProduct.satuan}
                      </td>
                      <td className="p-3.5 text-slate-500 text-[11px]">{mov.keterangan}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
 * 2. BARANG MASUK VIEW (INBOUND)
 * ========================================================================= */
export const BarangMasukView: React.FC = () => {
  const { stockMovements, setSelectedDocForPrint } = useApp();
  const masukMovements = stockMovements.filter((s) => s.tipe === 'MASUK');

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            Log Barang Masuk
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Daftar Penerimaan Barang (Masuk)</h1>
        <p className="text-xs text-slate-500 mt-1">
          Rekap seluruh barang yang telah diterima di gudang berdasarkan Tanda Terima Barang (TTB).
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="p-3.5">Tanggal</th>
              <th className="p-3.5">Nomor TTB</th>
              <th className="p-3.5">Vendor Pengirim</th>
              <th className="p-3.5">Nama Barang</th>
              <th className="p-3.5 text-right text-emerald-700">Jumlah Masuk</th>
              <th className="p-3.5 text-right">Saldo Gudang</th>
              <th className="p-3.5">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {masukMovements.map((m, idx) => (
              <tr key={m.id ? `${m.id}-${idx}` : `masuk-${idx}`} className="hover:bg-slate-50">
                <td className="p-3.5 font-mono text-slate-600">{m.tanggal}</td>
                <td className="p-3.5 font-mono font-bold text-amber-800">{m.referensiDokumen}</td>
                <td className="p-3.5 font-bold text-slate-800">{m.partnerName}</td>
                <td className="p-3.5 font-semibold text-slate-700">{m.namaBarang}</td>
                <td className="p-3.5 text-right font-mono font-extrabold text-emerald-700 text-sm">
                  +{m.qtyMasuk.toLocaleString()}
                </td>
                <td className="p-3.5 text-right font-mono font-bold text-slate-900">
                  {m.saldoAkhir.toLocaleString()}
                </td>
                <td className="p-3.5 text-slate-500">{m.keterangan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* =========================================================================
 * 3. BARANG KELUAR VIEW (OUTBOUND)
 * ========================================================================= */
export const BarangKeluarView: React.FC = () => {
  const { stockMovements } = useApp();
  const keluarMovements = stockMovements.filter((s) => s.tipe === 'KELUAR');

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
            Log Barang Keluar
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">Daftar Pengiriman Barang (Keluar)</h1>
        <p className="text-xs text-slate-500 mt-1">
          Rekap seluruh barang yang dikirimkan ke Customer berdasarkan Surat Jalan (SJ).
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[10px] tracking-wider border-b border-slate-200">
            <tr>
              <th className="p-3.5">Tanggal</th>
              <th className="p-3.5">Nomor Surat Jalan</th>
              <th className="p-3.5">Customer Tujuan</th>
              <th className="p-3.5">Nama Barang</th>
              <th className="p-3.5 text-right text-rose-700">Jumlah Terkirim</th>
              <th className="p-3.5 text-right">Sisa Stok</th>
              <th className="p-3.5">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {keluarMovements.map((m, idx) => (
              <tr key={m.id ? `${m.id}-${idx}` : `keluar-${idx}`} className="hover:bg-slate-50">
                <td className="p-3.5 font-mono text-slate-600">{m.tanggal}</td>
                <td className="p-3.5 font-mono font-bold text-indigo-700">{m.referensiDokumen}</td>
                <td className="p-3.5 font-bold text-slate-800">{m.partnerName}</td>
                <td className="p-3.5 font-semibold text-slate-700">{m.namaBarang}</td>
                <td className="p-3.5 text-right font-mono font-extrabold text-rose-700 text-sm">
                  -{m.qtyKeluar.toLocaleString()}
                </td>
                <td className="p-3.5 text-right font-mono font-bold text-slate-900">
                  {m.saldoAkhir.toLocaleString()}
                </td>
                <td className="p-3.5 text-slate-500">{m.keterangan}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
