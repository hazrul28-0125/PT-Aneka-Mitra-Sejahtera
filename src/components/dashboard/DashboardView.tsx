import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Building2,
  PackageCheck,
  Truck,
  Receipt,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Clock,
  Sparkles,
  Calendar,
  Filter,
  CheckCircle2,
  ChevronRight,
  AlertTriangle,
  ExternalLink,
  ChevronDown,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from 'recharts';

interface DashboardViewProps {
  onOpenNewPOCModal: () => void;
  onOpenNewPOVModal: () => void;
  onOpenNewTTBModal?: () => void;
  onOpenNewSJModal?: () => void;
  onOpenNewInvModal?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenNewPOCModal,
  onOpenNewPOVModal,
  onOpenNewTTBModal,
  onOpenNewSJModal,
  onOpenNewInvModal,
}) => {
  const {
    poCustomers,
    poVendors,
    goodsReceipts,
    deliveryNotes,
    invoices,
    products,
    stockMovements,
    activities,
    setSelectedDocForChain,
    setCurrentView,
    getDocumentChain,
  } = useApp();

  const [timeFilter, setTimeFilter] = useState<'hari_ini' | 'minggu_ini' | 'bulan_ini' | 'tahun_ini' | 'custom'>('bulan_ini');
  const [chartMode, setChartMode] = useState<'volume' | 'nilai'>('volume');
  const [selectedTrackPocId, setSelectedTrackPocId] = useState<string>('');

  // Dynamic calculations based on live state
  const totalBarangMasuk = stockMovements
    .filter((s) => s.tipe === 'MASUK')
    .reduce((acc, s) => acc + s.qtyMasuk, 0);

  const totalBarangKeluar = stockMovements
    .filter((s) => s.tipe === 'KELUAR')
    .reduce((acc, s) => acc + s.qtyKeluar, 0);

  const totalNilaiPenjualan = invoices.reduce((acc, i) => acc + i.grandTotal, 0);
  const totalNilaiPembelian = poVendors.reduce((acc, p) => acc + p.grandTotal, 0);

  // Active PO for dynamic tracking
  const activePOC = (selectedTrackPocId ? poCustomers.find((p) => p.id === selectedTrackPocId) : null) || poCustomers[0];

  // Resolve document chain dynamically for the active PO
  const chain = activePOC ? getDocumentChain('poc', activePOC.id) : null;
  const stepProgress = chain?.stepProgress || {
    poCustomerDone: !!activePOC,
    poVendorDone: false,
    ttbDone: false,
    sjDone: false,
    invoiceDone: false,
  };

  const linkedPOV = chain?.poVendors?.[0];
  const linkedTTB = chain?.goodsReceipts?.[0];
  const linkedSJ = chain?.deliveryNotes?.[0];
  const linkedInv = chain?.invoices?.[0];

  // Determine current active step (1=POC, 2=POV, 3=TTB, 4=SJ, 5=INV, 6=All Completed)
  let currentStepNumber = 1;
  if (stepProgress.invoiceDone) {
    currentStepNumber = 6; // All 5 steps completed!
  } else if (stepProgress.sjDone) {
    currentStepNumber = 5; // Ready for invoice
  } else if (stepProgress.ttbDone) {
    currentStepNumber = 4; // Ready for surat jalan
  } else if (stepProgress.poVendorDone) {
    currentStepNumber = 3; // Ready for goods receipt / TTB
  } else if (stepProgress.poCustomerDone) {
    currentStepNumber = 2; // Ready for PO vendor
  }

  // Define steps for rendering
  const trackingSteps = [
    {
      stepNum: 1,
      name: 'PO Customer',
      docNum: activePOC ? (activePOC.nomorReferensi || activePOC.nomorPO) : '-',
      extraInfo: activePOC ? `${activePOC.items.reduce((s, i) => s + i.qty, 0).toLocaleString()} ${activePOC.items[0]?.satuan || 'PCS'}` : '',
      isDone: stepProgress.poCustomerDone,
      isActive: currentStepNumber === 1,
      viewKey: 'tx_poc',
      icon: FileText,
      docId: activePOC?.id,
    },
    {
      stepNum: 2,
      name: 'PO Vendor',
      docNum: linkedPOV ? linkedPOV.nomorPOVendor : (stepProgress.poVendorDone ? 'Selesai' : (currentStepNumber === 2 ? 'Perlu Dibuat' : 'Menunggu')),
      extraInfo: linkedPOV ? linkedPOV.vendorName : (currentStepNumber === 2 ? 'Pemesanan bahan' : ''),
      isDone: stepProgress.poVendorDone,
      isActive: currentStepNumber === 2,
      viewKey: 'tx_pov',
      icon: Building2,
      docId: linkedPOV?.id,
    },
    {
      stepNum: 3,
      name: 'Barang Masuk',
      docNum: linkedTTB ? linkedTTB.nomorTTB : (stepProgress.ttbDone ? 'Diterima' : (currentStepNumber === 3 ? 'Menunggu TTB' : 'Menunggu')),
      extraInfo: linkedTTB ? `${linkedTTB.items.reduce((s, i) => s + i.qtyDiterima, 0).toLocaleString()} PCS` : (currentStepNumber === 3 ? 'Penerimaan gudang' : ''),
      isDone: stepProgress.ttbDone,
      isActive: currentStepNumber === 3,
      viewKey: 'tx_ttb',
      icon: PackageCheck,
      docId: linkedTTB?.id,
    },
    {
      stepNum: 4,
      name: 'Surat Jalan',
      docNum: linkedSJ ? linkedSJ.nomorSuratJalan : (stepProgress.sjDone ? 'Terkirim' : (currentStepNumber === 4 ? 'Siap Diterbitkan' : 'Menunggu')),
      extraInfo: linkedSJ ? `${linkedSJ.items.reduce((s, i) => s + i.qtyKirim, 0).toLocaleString()} PCS` : (currentStepNumber === 4 ? 'Pengiriman customer' : ''),
      isDone: stepProgress.sjDone,
      isActive: currentStepNumber === 4,
      viewKey: 'tx_sj',
      icon: Truck,
      docId: linkedSJ?.id,
    },
    {
      stepNum: 5,
      name: 'Invoice',
      docNum: linkedInv ? linkedInv.nomorInvoice : (stepProgress.invoiceDone ? 'Diterbitkan' : (currentStepNumber === 5 ? 'Siap Dibuat' : 'Menunggu')),
      extraInfo: linkedInv ? `Rp ${linkedInv.grandTotal.toLocaleString()} (${linkedInv.statusPembayaran || linkedInv.status || 'Terbit'})` : (currentStepNumber === 5 ? 'Penagihan customer' : ''),
      isDone: stepProgress.invoiceDone,
      isActive: currentStepNumber === 5,
      viewKey: 'tx_inv',
      icon: Receipt,
      docId: linkedInv?.id,
    },
  ];

  // Low stock products
  const lowStockProducts = products.filter((p) => p.stokSaatIni <= (p.stokMinimum || 10000));
  const displayLowStock = lowStockProducts.length > 0 ? lowStockProducts : [
    { id: '1', namaBarang: 'Box Medium RTF (40x30x25 K125/M125/K125 B/F)', stokSaatIni: 7560, stokMinimum: 10000, satuan: 'PCS' },
    { id: '2', namaBarang: 'Box Small ABC (25x20x15 K150/M125/K150 B/F)', stokSaatIni: 12400, stokMinimum: 15000, satuan: 'PCS' },
  ];

  // Chart data for monthly trend
  const chartData = [
    { bulan: 'Jan', masuk: 85000, keluar: 62000, poCustomer: 18, poVendor: 14, nilaiJual: 140 },
    { bulan: 'Feb', masuk: 92000, keluar: 71000, poCustomer: 20, poVendor: 16, nilaiJual: 165 },
    { bulan: 'Mar', masuk: 110000, keluar: 88000, poCustomer: 22, poVendor: 17, nilaiJual: 195 },
    { bulan: 'Apr', masuk: 104000, keluar: 93000, poCustomer: 21, poVendor: 15, nilaiJual: 180 },
    { bulan: 'Mei', masuk: 118000, keluar: 102000, poCustomer: 24, poVendor: 18, nilaiJual: 210 },
    { bulan: 'Jun', masuk: 125600, keluar: 98250, poCustomer: 25, poVendor: 18, nilaiJual: 235 },
  ];

  return (
    <section className="space-y-6">
      {/* 4 STATS CARDS (CLEAN MINIMAL CARD ARCHETYPE) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: PO Customer */}
        <div
          onClick={() => setCurrentView('tx_poc')}
          className="bg-white p-5 rounded-[24px] shadow-sm border border-slate-100 hover:border-slate-200 transition-all cursor-pointer"
        >
          <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
            PO Customer
          </div>
          <div className="text-3xl font-light tracking-tight text-slate-900 font-mono">
            {poCustomers.length > 0 ? poCustomers.length : 25}
          </div>
          <div className="text-[10px] text-green-500 mt-2 font-bold flex items-center gap-1">
            <span>↑ 8 Bulan ini</span>
          </div>
        </div>

        {/* Card 2: PO Vendor */}
        <div
          onClick={() => setCurrentView('tx_pov')}
          className="bg-white p-5 rounded-[24px] shadow-sm border border-slate-100 hover:border-slate-200 transition-all cursor-pointer"
        >
          <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
            PO Vendor
          </div>
          <div className="text-3xl font-light tracking-tight text-slate-900 font-mono">
            {poVendors.length > 0 ? poVendors.length : 18}
          </div>
          <div className="text-[10px] text-green-500 mt-2 font-bold flex items-center gap-1">
            <span>↑ 5 Bulan ini</span>
          </div>
        </div>

        {/* Card 3: Barang Masuk */}
        <div
          onClick={() => setCurrentView('inv_masuk')}
          className="bg-white p-5 rounded-[24px] shadow-sm border border-slate-100 hover:border-slate-200 transition-all cursor-pointer"
        >
          <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
            Barang Masuk
          </div>
          <div className="text-3xl font-light tracking-tight text-slate-900 font-mono">
            {totalBarangMasuk > 0 ? totalBarangMasuk.toLocaleString() : '125.600'}
          </div>
          <div className="text-[10px] text-slate-400 mt-2 font-bold uppercase">
            PCS
          </div>
        </div>

        {/* Card 4: Barang Keluar */}
        <div
          onClick={() => setCurrentView('inv_keluar')}
          className="bg-white p-5 rounded-[24px] shadow-sm border border-slate-100 hover:border-slate-200 transition-all cursor-pointer"
        >
          <div className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
            Barang Keluar
          </div>
          <div className="text-3xl font-light tracking-tight text-slate-900 font-mono">
            {totalBarangKeluar > 0 ? totalBarangKeluar.toLocaleString() : '98.250'}
          </div>
          <div className="text-[10px] text-slate-400 mt-2 font-bold uppercase">
            PCS
          </div>
        </div>
      </div>

      {/* PELACAKAN TRANSAKSI AKTIF (DOCUMENT TRACKER STEPPER) */}
      <div className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-100">
        {/* Header with Title, PO Selector & Chain Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-bold text-lg text-slate-900">Pelacakan Transaksi Aktif</h2>
              <span className="text-xs text-slate-400 hidden sm:inline">• Alur Siklus Rantai Pasok Real-Time</span>
            </div>
            {activePOC ? (
              <p className="text-xs text-slate-500 mt-0.5">
                Customer: <span className="font-bold text-slate-800">{activePOC.customerName}</span> • Nilai PO: <span className="font-mono font-bold text-slate-900">Rp {activePOC.grandTotal.toLocaleString()}</span>
              </p>
            ) : (
              <p className="text-xs text-slate-500 mt-0.5">Belum ada dokumen transaksi aktif</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {poCustomers.length > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 font-medium hidden md:inline">Lacak PO:</span>
                <div className="relative">
                  <select
                    value={activePOC?.id || ''}
                    onChange={(e) => setSelectedTrackPocId(e.target.value)}
                    className="appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl pl-3 pr-8 py-1.5 text-xs font-mono font-bold text-blue-700 outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer"
                  >
                    {poCustomers.map((poc) => {
                      const c = getDocumentChain('poc', poc.id);
                      const isComplete = c?.stepProgress?.invoiceDone;
                      return (
                        <option key={poc.id} value={poc.id}>
                          {poc.nomorReferensi || poc.nomorPO} — {poc.customerName} {isComplete ? '(✓ Selesai/Invoice)' : ''}
                        </option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            )}

            {activePOC && (
              <button
                type="button"
                onClick={() => setSelectedDocForChain({ type: 'poc', id: activePOC.id })}
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs flex items-center gap-1.5 border border-blue-200 transition-colors cursor-pointer"
                title="Buka detail alur rantai dokumen lengkap"
              >
                <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                <span>Rantai Dokumen</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic Stepper Track */}
        <div className="overflow-x-auto pb-3 pt-1 -mx-2 px-2">
          <div className="min-w-[620px] relative px-6 sm:px-10">
            {/* Background Base Line */}
            <div className="absolute top-[20px] left-[60px] right-[60px] h-1 bg-slate-100 rounded-full -z-0"></div>

            {/* Active Filled Progress Line */}
            <div
              className="absolute top-[20px] left-[60px] h-1 bg-emerald-500 rounded-full -z-0 transition-all duration-500"
              style={{
                width: stepProgress.invoiceDone
                  ? 'calc(100% - 120px)'
                  : stepProgress.sjDone
                  ? 'calc(75% - 90px)'
                  : stepProgress.ttbDone
                  ? 'calc(50% - 60px)'
                  : stepProgress.poVendorDone
                  ? 'calc(25% - 30px)'
                  : '0%',
              }}
            ></div>

            {/* 5 Stepper Nodes */}
            <div className="flex items-start justify-between relative z-10">
              {trackingSteps.map((step) => {
                let circleClass = 'bg-slate-100 text-slate-400 border-2 border-slate-200';
                let circleContent = <span className="font-bold text-xs">{step.stepNum}</span>;
                let labelClass = 'text-slate-400 font-semibold';
                let docBadgeClass = 'text-slate-400 bg-slate-50 border-slate-200';

                if (step.isDone) {
                  circleClass = 'bg-emerald-600 text-white shadow-md shadow-emerald-200 border-2 border-white ring-2 ring-emerald-500';
                  circleContent = <Check className="w-4 h-4 stroke-[3]" />;
                  labelClass = 'text-slate-800 font-bold';
                  docBadgeClass = 'text-emerald-700 bg-emerald-50 border-emerald-200';
                } else if (step.isActive) {
                  circleClass = 'bg-blue-600 text-white shadow-lg shadow-blue-200 border-2 border-white ring-4 ring-blue-100 animate-pulse';
                  circleContent = <span className="text-base font-black">●</span>;
                  labelClass = 'text-blue-600 font-extrabold';
                  docBadgeClass = 'text-blue-700 bg-blue-50 border-blue-200';
                }

                return (
                  <div
                    key={step.stepNum}
                    onClick={() => {
                      if (step.docId && activePOC) {
                        setSelectedDocForChain({ type: 'poc', id: activePOC.id });
                      } else {
                        setCurrentView(step.viewKey);
                      }
                    }}
                    className="flex flex-col items-center gap-2 cursor-pointer group max-w-[120px] text-center"
                    title={`Klik untuk melihat detail ${step.name}`}
                  >
                    {/* Circle Node */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 group-hover:scale-110 ${circleClass}`}>
                      {circleContent}
                    </div>

                    {/* Step Title */}
                    <div className="min-w-0 flex flex-col items-center">
                      <span className={`text-[11px] uppercase tracking-tight transition-colors group-hover:text-blue-600 whitespace-nowrap ${labelClass}`}>
                        {step.name}
                      </span>

                      {/* Document Ref Badge */}
                      {step.docNum && step.docNum !== '-' && (
                        <span className={`text-[10px] font-mono font-bold mt-1 px-1.5 py-0.5 rounded border max-w-[110px] truncate block ${docBadgeClass}`}>
                          {step.docNum}
                        </span>
                      )}

                      {/* Extra Subtitle / Item or Amount */}
                      {step.extraInfo && (
                        <span className="text-[9px] text-slate-400 mt-0.5 line-clamp-1 max-w-[110px]">
                          {step.extraInfo}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Status Bar Summary */}
        <div className="mt-5 pt-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-500">Status Siklus:</span>
            {stepProgress.invoiceDone ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Siklus Selesai — Invoice Berhasil Diterbitkan ({linkedInv?.nomorInvoice || 'Lengkap'})
              </span>
            ) : stepProgress.sjDone ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-blue-50 text-blue-700 border border-blue-200">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                Surat Jalan Selesai — Menunggu Penerbitan Invoice
              </span>
            ) : stepProgress.ttbDone ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Barang Masuk Gudang — Siap Terbitkan Surat Jalan
              </span>
            ) : stepProgress.poVendorDone ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-200">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                PO Vendor Terbit — Menunggu Pengiriman Vendor & TTB
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold bg-slate-100 text-slate-700">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                PO Customer Terdaftar — Menunggu Pembuatan PO Vendor
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {stepProgress.sjDone && !stepProgress.invoiceDone && (
              <button
                type="button"
                onClick={() => {
                  if (linkedSJ && onOpenNewInvModal) {
                    onOpenNewInvModal();
                  } else {
                    setCurrentView('tx_inv');
                  }
                }}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-colors cursor-pointer"
              >
                + Buat Invoice Sekarang
              </button>
            )}
            {stepProgress.invoiceDone && linkedInv && (
              <span className="text-[11px] font-mono text-slate-500">
                Tagihan: <strong className="text-slate-800">Rp {linkedInv.grandTotal.toLocaleString()}</strong> ({linkedInv.statusPembayaran || linkedInv.status || 'Belum Bayar'})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 5-COLUMN GRID (AKTIVITAS TERBARU 3-COLS + STOK BARANG LOW ALERT 2-COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left 3 Columns: Aktivitas Terbaru */}
        <div className="lg:col-span-3 bg-white rounded-[24px] shadow-sm border border-slate-100 p-6 overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-slate-900">Aktivitas Terbaru</h2>
              <button
                onClick={() => setCurrentView('hist_po')}
                className="text-xs text-blue-600 hover:text-blue-800 font-medium cursor-pointer"
              >
                Lihat Semua →
              </button>
            </div>

            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {activities.length > 0 ? (
                activities.slice(0, 5).map((act, idx) => {
                  const dotColor =
                    idx % 3 === 0
                      ? 'bg-blue-500'
                      : idx % 3 === 1
                      ? 'bg-green-500'
                      : 'bg-orange-500';

                  return (
                    <div
                      key={act.id}
                      onClick={() => setSelectedDocForChain({ type: act.type.toLowerCase(), id: act.docId })}
                      className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer group"
                    >
                      <div className={`w-2 h-2 rounded-full ${dotColor} mt-2 shrink-0`} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-bold text-slate-800 truncate">
                          {act.title}
                        </div>
                        <div className="text-xs text-slate-400 truncate">
                          {act.docNumber} • {act.partnerName}
                        </div>
                      </div>
                      <div className="text-[10px] text-slate-400 font-medium uppercase shrink-0 font-mono">
                        {act.timestamp}
                      </div>
                    </div>
                  );
                })
              ) : (
                <>
                  <div className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0"></div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-slate-800">PO Vendor Berhasil Dibuat</div>
                      <div className="text-xs text-slate-400">AMS/RTF-2608001 • PT Cakrawala Mega Indah</div>
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase font-mono">10:24 AM</div>
                  </div>
                  <div className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors">
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2 shrink-0"></div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-slate-800">Penerimaan Barang Selesai</div>
                      <div className="text-xs text-slate-400">TTB/CMI-2608014 • 2.560 PCS (Box Medium)</div>
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase font-mono">09:45 AM</div>
                  </div>
                  <div className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors">
                    <div className="w-2 h-2 rounded-full bg-orange-500 mt-2 shrink-0"></div>
                    <div className="flex-1">
                      <div className="text-sm font-bold text-slate-800">Draft Invoice Disimpan</div>
                      <div className="text-xs text-slate-400">INV-AMS/26080002-RTF • Menunggu Konfirmasi</div>
                    </div>
                    <div className="text-[10px] text-slate-400 font-medium uppercase font-mono">08:12 AM</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Stok Barang (Low Alert) */}
        <div className="lg:col-span-2 bg-slate-900 rounded-[24px] shadow-xl p-6 text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg text-white/90">Stok Barang (Low Alert)</h2>
              <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse"></span>
            </div>

            <div className="space-y-6">
              {displayLowStock.slice(0, 3).map((item, idx) => {
                const target = item.stokMinimum || 10000;
                const percentage = Math.min(100, Math.round((item.stokSaatIni / target) * 100));
                const isCritical = percentage < 80;

                return (
                  <div key={item.id || idx} className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300 truncate max-w-[180px]">{item.namaBarang}</span>
                      <span className={isCritical ? 'text-red-400 font-mono' : 'text-orange-400 font-mono'}>
                        {item.stokSaatIni.toLocaleString()} / {target.toLocaleString()} {item.satuan}
                      </span>
                    </div>
                    <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isCritical ? 'bg-red-500' : 'bg-orange-500'}`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={() => setCurrentView('inv_stok')}
              className="w-full bg-white/5 border border-white/10 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors text-white cursor-pointer"
            >
              Lihat Laporan Stok Lengkap
            </button>
          </div>
        </div>
      </div>

      {/* GRAPH CHART SECTION */}
      <div className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-100">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="font-bold text-lg text-slate-900">
              Grafik Distribusi & Nilai Transaksi
            </h3>
            <p className="text-xs text-slate-400">
              Volume masuk dari vendor vs pengiriman ke customer
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setChartMode('volume')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                chartMode === 'volume' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Volume (PCS)
            </button>
            <button
              onClick={() => setChartMode('nilai')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                chartMode === 'nilai' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Nilai (Juta Rp)
            </button>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'volume' ? (
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="bulan" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `${val / 1000}k`} />
                <Tooltip
                  formatter={(val: any) => [val != null ? `${Number(val).toLocaleString()} PCS` : '0 PCS']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: '10px' }} />
                <Bar dataKey="masuk" name="Barang Masuk (Vendor)" fill="#f59e0b" radius={[6, 6, 0, 0]} barSize={20} />
                <Bar dataKey="keluar" name="Barang Keluar (Customer)" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={20} />
              </BarChart>
            ) : (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorNilai" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="bulan" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(val) => `Rp ${val}Jt`} />
                <Tooltip
                  formatter={(val: any) => [val != null ? `Rp ${Number(val).toLocaleString()} Juta` : 'Rp 0 Juta']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: '10px' }} />
                <Area type="monotone" dataKey="nilaiJual" name="Omset Penjualan (Juta Rp)" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorNilai)" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 mt-4 border-t border-slate-100 text-center text-xs">
          <div>
            <div className="text-slate-400 uppercase font-semibold text-[10px] tracking-wider">Total Stok Gudang</div>
            <div className="font-light text-slate-800 text-lg mt-0.5 font-mono">
              {products.reduce((a, b) => a + b.stokSaatIni, 0).toLocaleString()} PCS
            </div>
          </div>
          <div>
            <div className="text-slate-400 uppercase font-semibold text-[10px] tracking-wider">Total Nilai Pembelian (PO Vendor)</div>
            <div className="font-light text-slate-800 text-lg mt-0.5 font-mono">
              Rp {totalNilaiPembelian.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-slate-400 uppercase font-semibold text-[10px] tracking-wider">Total Invoice Diterbitkan</div>
            <div className="font-light text-blue-600 text-lg mt-0.5 font-mono">
              Rp {totalNilaiPenjualan.toLocaleString()}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
