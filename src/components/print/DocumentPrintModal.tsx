import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Printer,
  Download,
  CheckCircle2,
  Loader2,
  FileCheck,
  Layers,
  FileText,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { AMSLogo } from '../common/AMSLogo';
import { exportElementToPDF, printElement } from '../../utils/pdfGenerator';
import { InvoicePrintView } from './InvoicePrintView';
import { PurchaseOrderPrintView } from './PurchaseOrderPrintView';

function angkaKeKata(n: number): string {
  const bilangan = [
    '', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas'
  ];
  const num = Math.floor(Math.abs(n));
  if (num === 0) return 'Nol Rupiah';

  function convert(val: number): string {
    if (val < 12) return bilangan[val];
    if (val < 20) return convert(val - 10) + ' Belas';
    if (val < 100) return convert(Math.floor(val / 10)) + ' Puluh ' + convert(val % 10);
    if (val < 200) return 'Seratus ' + convert(val - 100);
    if (val < 1000) return convert(Math.floor(val / 100)) + ' Ratus ' + convert(val % 100);
    if (val < 2000) return 'Seribu ' + convert(val - 1000);
    if (val < 1000000) return convert(Math.floor(val / 1000)) + ' Ribu ' + convert(val % 1000);
    if (val < 1000000000) return convert(Math.floor(val / 1000000)) + ' Juta ' + convert(val % 1000000);
    if (val < 1000000000000) return convert(Math.floor(val / 1000000000)) + ' Milyar ' + convert(val % 1000000000);
    return '';
  }

  const hasil = convert(num).replace(/\s+/g, ' ').trim();
  return `${hasil} Rupiah`;
}

function formatIndonesianDate(dateStr?: string): string {
  if (!dateStr) return '';
  const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      if (!isNaN(day) && monthIdx >= 0 && monthIdx < 12) {
        return `${day} ${months[monthIdx]} ${year}`;
      }
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    }
  } catch (e) {
    // fallback
  }
  return dateStr;
}

function formatDotDate(dateStr?: string): string {
  if (!dateStr) return '';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const month = parts[1].padStart(2, '0');
      const day = parts[2].padStart(2, '0');
      return `${day}.${month}.${year}`;
    }
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}.${month}.${year}`;
    }
  } catch (e) {
    // fallback
  }
  return dateStr;
}

function formatTop(termin?: string): string {
  if (!termin) return '14 Days';
  if (termin === 'tempo_14_hari' || termin.includes('14')) return '14 Days';
  if (termin === 'tempo_30_hari' || termin.includes('30')) return '30 Days';
  if (termin === 'tempo_60_hari' || termin.includes('60')) return '60 Days';
  if (termin === 'tempo_7_hari' || termin.includes('7')) return '7 Days';
  if (termin.toLowerCase().includes('cash') || termin.toLowerCase().includes('tunai')) return 'Cash';
  return termin;
}

function splitCustomerAddress(address?: string): string[] {
  if (!address) return ['-'];
  if (address.includes('Millennium')) {
    return [
      'Millennium Raya Blok I2 No.1,',
      'Kaw. Industri Millennium, Peusar',
      'Panongan - Tangerang, Banten 15720',
    ];
  }
  const parts = address.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length <= 2) return parts;
  if (parts.length === 3) return parts;
  const line1 = parts[0] + (parts[1] ? `, ${parts[1]}` : '');
  const line2 = parts.slice(2, -1).join(', ');
  const line3 = parts[parts.length - 1];
  return [line1, line2, line3].filter(Boolean);
}

export const DocumentPrintModal: React.FC = () => {
  const {
    selectedDocForPrint,
    setSelectedDocForPrint,
    companySettings,
    customers,
    vendors,
    poCustomers,
    poVendors,
    goodsReceipts,
    deliveryNotes,
    invoices,
  } = useApp();

  const isEligibleForContinuous =
    selectedDocForPrint?.type === 'sj' ||
    selectedDocForPrint?.type === 'ttb' ||
    selectedDocForPrint?.type === 'inv';

  const [layoutMode, setLayoutMode] = useState<'continuous' | 'standard'>(
    isEligibleForContinuous ? 'continuous' : 'standard'
  );
  const [continuousSize, setContinuousSize] = useState<'half' | 'full'>('half');
  const [topMarginMm, setTopMarginMm] = useState<number>(6);
  const [sideMarginMm, setSideMarginMm] = useState<number>(12);
  const [fontFamilyChoice, setFontFamilyChoice] = useState<'century-gothic' | 'century' | 'system'>('century-gothic');
  const [selectedPly, setSelectedPly] = useState<1 | 2 | 3>(1);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  if (!selectedDocForPrint) return null;

  const { type, id } = selectedDocForPrint;
  const poc = type === 'poc' ? poCustomers.find((p) => p.id === id) : null;
  const pov = type === 'pov' ? poVendors.find((p) => p.id === id) : null;
  const linkedPOV = poc?.poVendorIds?.[0]
    ? poVendors.find((v) => v.id === poc.poVendorIds![0])
    : null;
  const linkedPOC = pov?.poCustomerId
    ? poCustomers.find((p) => p.id === pov.poCustomerId)
    : null;
  const ttb = type === 'ttb' ? goodsReceipts.find((p) => p.id === id) : null;
  const sj = type === 'sj' ? deliveryNotes.find((p) => p.id === id) : null;
  const inv = type === 'inv' ? invoices.find((p) => p.id === id) : null;

  // Resolve target customer or vendor for complete master data fallback
  const targetCustomer = sj
    ? customers.find((c) => c.id === sj.customerId || c.namaCustomer === sj.customerName)
    : inv
    ? customers.find((c) => c.id === inv.customerId || c.namaCustomer === inv.customerName)
    : poc
    ? customers.find((c) => c.id === poc.customerId || c.namaCustomer === poc.customerName)
    : null;

  const targetVendor = pov
    ? vendors.find((v) => v.id === pov.vendorId || v.namaVendor === pov.vendorName)
    : ttb
    ? vendors.find((v) => v.id === ttb.vendorId || v.namaVendor === ttb.vendorName)
    : null;

  // Full complete address resolver
  const fullSJAddress =
    (sj as any)?.alamatKirim ||
    (sj as any)?.alamatTujuan ||
    (targetCustomer ? `${targetCustomer.alamat}, ${targetCustomer.kota}` : 'Alamat Pengiriman');

  const fullInvAddress =
    inv?.customerAddress ||
    (targetCustomer ? `${targetCustomer.alamat}, ${targetCustomer.kota}` : 'Alamat Tagihan Customer');

  const invCustomerAddressLines = splitCustomerAddress(fullInvAddress);

  const fullPOCAddress =
    poc?.customerAddress ||
    (poc as any)?.alamatPengiriman ||
    (targetCustomer ? `${targetCustomer.alamat}, ${targetCustomer.kota}` : 'Alamat Pengiriman Customer');

  const fullPOVAddress =
    pov?.vendorAddress ||
    (pov as any)?.alamatVendor ||
    (targetVendor ? `${targetVendor.alamat}, ${targetVendor.kota}` : 'Alamat Rekanan Vendor');

  const docNumber =
    poc?.nomorReferensi ||
    pov?.nomorPOVendor ||
    ttb?.nomorTTB ||
    sj?.nomorSuratJalan ||
    inv?.nomorInvoice ||
    'DOKUMEN';

  const docTypeLabel =
    type === 'poc'
      ? 'PO-Customer'
      : type === 'pov'
      ? 'PO-Vendor'
      : type === 'ttb'
      ? 'Tanda-Terima-Barang'
      : type === 'sj'
      ? 'Surat-Jalan'
      : 'Invoice';

  const isContinuous = layoutMode === 'continuous';

  const handlePrint = () => {
    printElement('document-print-canvas', `${docTypeLabel} - ${docNumber}`, isContinuous, continuousSize, topMarginMm, sideMarginMm);
  };

  const handleDownloadPDF = async () => {
    setIsExporting(true);
    setExportSuccess(false);
    try {
      const cleanDocNum = docNumber.replace(/[\/\\]/g, '-');
      const sizeSuffix = isContinuous ? (continuousSize === 'half' ? '_Continuous_Bagi2' : '_Continuous_Full') : '_A4';
      const filename = `${docTypeLabel}_${cleanDocNum}${sizeSuffix}.pdf`;
      const success = await exportElementToPDF('document-print-canvas', {
        filename,
        orientation: 'portrait',
        isContinuousForm: isContinuous,
        continuousFormSize: continuousSize,
        quality: 2.5,
      });
      if (success) {
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to export PDF:', err);
    } finally {
      setIsExporting(false);
    }
  };

  // Ply sheet descriptions
  const plyLabels = {
    1: { name: 'LEMBAR 1: ASLI (PUTIH)', for: type === 'inv' ? 'CUSTOMER / PENAGIHAN' : type === 'sj' ? 'CUSTOMER / PEMBELI' : 'BAGIAN KEUANGAN' },
    2: { name: 'LEMBAR 2: MERAH', for: type === 'inv' ? 'ARSIP PAJAK & KEUANGAN' : type === 'sj' ? 'ARSIP GUDANG PENGIRIM' : 'ARSIP GUDANG' },
    3: { name: 'LEMBAR 3: KUNING', for: type === 'inv' ? 'ARSIP SALES / OPERASIONAL' : type === 'sj' ? 'LOGISTIK / SUPIR / EKSPEDISI' : 'PURCHASING / VENDOR' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-5xl w-full my-6 overflow-hidden print:w-full print:max-w-none print:shadow-none print:my-0 print:rounded-none print:border-0 print:bg-white">
        
        {/* MODAL CONTROL BAR (HIDDEN IN PRINT) */}
        <div className="bg-slate-900 text-white px-4 sm:px-6 py-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-600/30 flex items-center justify-center border border-blue-500/30 text-blue-400">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-white">
                  Preview Dokumen Siap Cetak & PDF
                </span>
                {isContinuous && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                    Continuous Form Mode
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {docNumber}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Format Toggle & Continuous Size Selector */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div className="bg-slate-800 p-1 rounded-xl flex items-center gap-1 border border-slate-700">
                <button
                  onClick={() => setLayoutMode('standard')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    layoutMode === 'standard'
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Ukuran Standar Kertas A4 (210 x 297 mm)"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>A4 (210x297mm)</span>
                </button>

                <button
                  onClick={() => setLayoutMode('continuous')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                    layoutMode === 'continuous'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Kertas Rangkap Continuous Form / Dot Matrix"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Continuous Form</span>
                </button>
              </div>

              {/* Specific Continuous Form Paper Size (Penuh 9.5"x11" vs Bagi 2 9.5"x5.5") */}
              {isContinuous && (
                <div className="bg-slate-800/90 p-1 rounded-xl flex items-center gap-1 border border-amber-500/40">
                  <button
                    onClick={() => setContinuousSize('full')}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                      continuousSize === 'full'
                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                        : 'text-slate-400 hover:text-amber-200'
                    }`}
                    title="Continuous Form Ukuran Penuh (9.5 x 11 in / 241 x 279 mm) - Ukuran Standar"
                  >
                    9.5"x11" (Utuh / 279mm)
                  </button>
                  <button
                    onClick={() => setContinuousSize('half')}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                      continuousSize === 'half'
                        ? 'bg-amber-400 text-slate-950 shadow-xs'
                        : 'text-slate-400 hover:text-amber-200'
                    }`}
                    title="Continuous Form Ukuran Bagi 2 (9.5 x 5.5 in / 241 x 140 mm)"
                  >
                    9.5"x5.5" (Bagi 2 / 140mm)
                  </button>
                </div>
              )}

              {/* Font Selector / Indicator */}
              <div className="hidden sm:flex bg-slate-800 p-1 rounded-xl items-center gap-1 border border-slate-700">
                <span className="text-[10.5px] font-bold text-slate-400 px-1.5 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  Font:
                </span>
                <button
                  onClick={() => setFontFamilyChoice('century')}
                  className={`px-2 py-1 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                    fontFamilyChoice === 'century'
                      ? 'bg-slate-100 text-slate-900 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Font Century Ukuran 11 - Sangat Jelas & Tajam"
                >
                  Century (11pt)
                </button>
                <button
                  onClick={() => setFontFamilyChoice('century-gothic')}
                  className={`px-2 py-1 text-[10.5px] font-bold rounded-lg transition-all cursor-pointer ${
                    fontFamilyChoice === 'century-gothic'
                      ? 'bg-slate-100 text-slate-900 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Font Century Gothic"
                >
                  Gothic
                </button>
              </div>

              {/* Margin Atas Selector - Only 6mm and 7mm as requested */}
              {isContinuous && (
                <div className="flex bg-slate-800/90 p-1 rounded-xl items-center gap-1 border border-slate-700">
                  <span className="text-[10.5px] font-bold text-slate-300 px-1.5">Margin Atas:</span>
                  {[6, 7].map((mm) => (
                    <button
                      key={mm}
                      onClick={() => setTopMarginMm(mm)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                        topMarginMm === mm
                          ? 'bg-amber-400 text-slate-950 shadow-xs'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title={`Jarak margin atas ${mm} mm`}
                    >
                      {mm}mm
                    </button>
                  ))}
                </div>
              )}

              {/* Margin Kanan-Kiri Selector - Rata Kanan Kiri Sama & Anti-Kepotong */}
              {isContinuous && (
                <div className="flex bg-slate-800/90 p-1 rounded-xl items-center gap-1 border border-slate-700">
                  <span className="text-[10.5px] font-bold text-slate-300 px-1.5">Margin Kanan-Kiri:</span>
                  {[10, 12, 14].map((mm) => (
                    <button
                      key={mm}
                      onClick={() => setSideMarginMm(mm)}
                      className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                        sideMarginMm === mm
                          ? 'bg-amber-400 text-slate-950 shadow-xs'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title={`Margin kanan dan kiri seimbang ${mm} mm (bebas kepotong)`}
                    >
                      {mm}mm{mm === 12 ? ' (Pas)' : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 active:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-blue-400" />
              <span>Print</span>
            </button>

            {/* Download PDF Button */}
            <button
              onClick={handleDownloadPDF}
              disabled={isExporting}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Render PDF...</span>
                </>
              ) : exportSuccess ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Tersimpan!</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            {/* Close Button */}
            <button
              onClick={() => setSelectedDocForPrint(null)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Tutup"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* CONTINUOUS FORM PLY SELECTOR BAR (FOR CONTINUOUS FORM MODE) */}
        {isContinuous && (
          <div className="bg-slate-850 px-4 sm:px-6 py-2 border-b border-slate-850 flex items-center justify-between no-print text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <span className="font-semibold text-slate-400">Pilih Lembar Rangkap:</span>
              <div className="flex gap-1.5">
                {([1, 2, 3] as const).map((ply) => (
                  <button
                    key={ply}
                    onClick={() => setSelectedPly(ply)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      selectedPly === ply
                        ? ply === 1
                          ? 'bg-slate-100 text-slate-900 shadow-sm'
                          : ply === 2
                          ? 'bg-rose-500 text-white shadow-sm'
                          : 'bg-amber-400 text-slate-900 shadow-sm'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Ply {ply}: {ply === 1 ? 'Putih' : ply === 2 ? 'Merah' : 'Kuning'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
              <span className="px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/60 font-bold hidden sm:inline">
                ✓ Full Margin (0 Margin) Aktif
              </span>
              <span className="hidden md:inline">
                {plyLabels[selectedPly].for}
              </span>
            </div>
          </div>
        )}

        {/* DOCUMENT PREVIEW CONTAINER */}
        <div className="p-3 sm:p-6 bg-slate-950/60 max-h-[80vh] overflow-y-auto overflow-x-auto flex justify-center print:p-0 print:max-h-none print:overflow-visible print:bg-white">
          
          <div className="relative shrink-0 print:block">
            {/* ========================================================================= */}
            {/* CANVAS TO PRINT / EXPORT (RATA KANAN KIRI SAMA & BEBAS TERPOTONG)         */}
            {/* ========================================================================= */}
            <div
              id="document-print-canvas"
              className={`bg-white text-black transition-all ${
                isContinuous
                  ? continuousSize === 'half'
                    ? 'continuous-form-container-half w-[241.3mm] max-w-[241.3mm] min-h-[139.7mm] continuous-form-paper border-2 border-black print:border-0 rounded-none relative shadow-xl flex flex-col justify-between shrink-0 overflow-hidden'
                    : 'continuous-form-container-full w-[241.3mm] max-w-[241.3mm] min-h-[279.4mm] continuous-form-paper border-2 border-black print:border-0 rounded-none relative shadow-xl flex flex-col justify-between shrink-0 overflow-hidden'
                  : 'a4-paper-container shadow-2xl p-5 sm:p-7 border border-slate-300 shrink-0 print:border-0 print:shadow-none print:p-0 print:m-0 print:max-w-none'
              }`}
              style={{
                fontFamily:
                  fontFamilyChoice === 'century-gothic'
                    ? "'Century Gothic', Arial, 'Segoe UI', system-ui, sans-serif"
                    : fontFamilyChoice === 'century'
                    ? "'Century', 'Century Gothic', 'Century Schoolbook', serif"
                    : "Arial, 'Segoe UI', system-ui, -apple-system, sans-serif",
              }}
            >
              {/* Continuous Form Visual Perforations & Tractor Pinfeed Holes (Screen Preview Only) */}
              {isContinuous && (
                <>
                  <div className="tractor-feed-strip print:hidden no-print absolute left-0 top-0 bottom-0 w-[12.7mm] bg-slate-50/80 border-r border-dashed border-slate-300 flex flex-col items-center justify-between py-2 sm:py-3 select-none pointer-events-none z-10">
                    {Array.from({ length: continuousSize === 'half' ? 9 : 18 }).map((_, i) => (
                      <div key={`left-pin-${i}`} className="w-2 h-2 rounded-full bg-white border border-slate-400"></div>
                    ))}
                  </div>
                  <div className="tractor-feed-strip print:hidden no-print absolute right-0 top-0 bottom-0 w-[12.7mm] bg-slate-50/80 border-l border-dashed border-slate-300 flex flex-col items-center justify-between py-2 sm:py-3 select-none pointer-events-none z-10">
                    {Array.from({ length: continuousSize === 'half' ? 9 : 18 }).map((_, i) => (
                      <div key={`right-pin-${i}`} className="w-2 h-2 rounded-full bg-white border border-slate-400"></div>
                    ))}
                  </div>
                </>
              )}

              {/* Inner Content with perfectly equal left & right margins to prevent clipping */}
              <div
                className={`continuous-content-inner ${
                  isContinuous
                    ? continuousSize === 'half'
                      ? 'py-2 flex flex-col justify-between h-full min-h-[139.7mm] print:min-h-0 print:h-full print:pt-0 print:pb-0.5 w-full m-0 flex-1 text-[9pt]'
                      : 'py-3 flex flex-col justify-between h-full min-h-[279.4mm] print:min-h-0 print:h-full print:pt-1 print:pb-1.5 w-full m-0 flex-1 text-[10.5pt]'
                    : 'p-0 flex flex-col justify-between flex-1 min-h-[240mm] sm:min-h-[248mm] print:pt-2'
                }`}
                style={{
                  paddingLeft: isContinuous ? `${sideMarginMm}mm` : undefined,
                  paddingRight: isContinuous ? `${sideMarginMm}mm` : undefined,
                }}
              >
              {(type === 'poc' || type === 'pov') && (poc || pov) ? (
                <PurchaseOrderPrintView
                  poc={poc || linkedPOC || undefined}
                  pov={pov || linkedPOV || undefined}
                  companySettings={companySettings}
                  targetCustomer={targetCustomer || undefined}
                  targetVendor={targetVendor || undefined}
                  isContinuous={isContinuous}
                  continuousSize={continuousSize}
                />
              ) : type === 'inv' && inv ? (
                <InvoicePrintView
                  inv={inv}
                  companySettings={companySettings}
                  poc={poc}
                  isContinuous={isContinuous}
                  continuousSize={continuousSize}
                  selectedPly={selectedPly}
                  plyLabels={plyLabels}
                  formatDotDate={formatDotDate}
                  formatTop={formatTop}
                  splitCustomerAddress={splitCustomerAddress}
                />
              ) : (
                <>
                  {/* Scaled logo sizing for Surat Jalan & Standard Kop Surat */}
                  {(() => {
                    const docLogoScale = (companySettings?.logoScale ? Number(companySettings.logoScale) : 100) / 100;
                    const cfLogoHeight = continuousSize === 'half'
                      ? Math.round(75 * Math.max(docLogoScale, 1))
                      : Math.round(95 * docLogoScale);
                    const cfLogoMaxWidth = continuousSize === 'half'
                      ? Math.round(240 * Math.max(docLogoScale, 1))
                      : Math.round(300 * docLogoScale);
                    const a4LogoHeight = Math.round(110 * docLogoScale);
                    const a4LogoMaxWidth = Math.round(340 * docLogoScale);

                    return (
                      <>
                        {/* TOP SECTION (HEADER + METADATA + ITEMS TABLE + NOTES) */}
                        <div className={isContinuous && continuousSize === 'half' ? 'space-y-1.5' : 'space-y-3'}>
                    {/* ========================================== */}
                    {/* CONTINUOUS FORM HEADER                     */}
                    {/* ========================================== */}
                    {isContinuous ? (
                      <div className={continuousSize === 'half' ? 'space-y-1' : 'space-y-3'}>
                        {/* Top Continuous Form Ply Badge */}
                        <div className={`flex items-start justify-between border-b-2 border-black ${continuousSize === 'half' ? 'pb-1' : 'pb-2.5'}`}>
                          <div className="flex items-start gap-2.5 sm:gap-3.5">
                            <div className="shrink-0 flex items-center justify-center pt-0.5">
                              <AMSLogo
                                size="custom"
                                showText={true}
                                height={cfLogoHeight}
                                maxWidth={cfLogoMaxWidth}
                              />
                            </div>
                      <div>
                        <div className={`${continuousSize === 'half' ? 'text-sm sm:text-base leading-tight' : 'text-base sm:text-lg leading-tight'} font-black tracking-tight text-black`}>
                          {companySettings.namaPerusahaan}
                        </div>
                        <div className={`${continuousSize === 'half' ? 'text-[8.5pt] mt-0.5' : 'text-[10pt] mt-1'} font-bold text-black leading-tight`}>
                          Packaging Supplier &amp; Distribution Service
                        </div>
                        <div className={`${continuousSize === 'half' ? 'text-[8.5pt] mt-0.5' : 'text-[10pt] mt-0.5'} font-bold text-black leading-tight`}>
                          {companySettings.alamat}
                        </div>
                        <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt]'} font-bold text-black leading-tight`}>
                          {companySettings.kota} • Telp: {companySettings.telepon}
                        </div>
                        <div className={`${continuousSize === 'half' ? 'text-[8pt]' : 'text-[9.5pt]'} font-bold text-black leading-tight`}>
                          email : {companySettings.email}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end">
                      <div className={`inline-block border-2 border-black ${continuousSize === 'half' ? 'px-2.5 py-0.5 text-[12pt] leading-tight' : 'px-3.5 py-1 text-[12pt] sm:text-[13pt] leading-tight'} bg-white font-black uppercase tracking-wider text-black shadow-xs`}>
                        {type === 'sj'
                          ? 'SURAT JALAN PENGIRIMAN'
                          : type === 'ttb'
                          ? 'TANDA TERIMA BARANG (TTB)'
                          : type === 'inv'
                          ? 'FAKTUR / INVOICE PENJUALAN'
                          : type === 'poc'
                          ? 'PURCHASE ORDER CUSTOMER'
                          : 'PURCHASE ORDER VENDOR'}
                      </div>
                      <div className={`${continuousSize === 'half' ? 'text-[9pt] mt-0.5' : 'text-[10.5pt] mt-1'} font-black text-black uppercase`}>
                        {plyLabels[selectedPly].name}
                      </div>
                      <div className={`${continuousSize === 'half' ? 'text-[8pt]' : 'text-[9.5pt]'} text-black font-bold`}>
                        UNTUK: {plyLabels[selectedPly].for}
                      </div>
                    </div>
                  </div>

                  {/* CONTINUOUS FORM METADATA BOX (GRID) */}
                  <div className={`grid grid-cols-2 gap-1.5 border-2 border-black ${continuousSize === 'half' ? 'p-1.5 text-[9pt]' : 'p-3 text-[11pt]'} bg-white`}>
                    {/* Left Column */}
                    <div className={`space-y-0.5 pr-1.5 border-r-2 border-black ${continuousSize === 'half' ? 'text-[8.5pt]' : ''}`}>
                      {type === 'sj' && sj && (
                        <div className="space-y-0.5">
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[9.5pt]'} font-bold text-black`}>
                            Kirim barang kepada :
                          </div>
                          <div className={`font-black uppercase ${continuousSize === 'half' ? 'text-[9.5pt]' : 'text-sm sm:text-base'} text-black`}>
                            {sj.customerName}
                          </div>
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt] sm:text-[10.5pt]'} font-bold text-black leading-snug break-words whitespace-normal`}>
                            {fullSJAddress}
                          </div>
                          {targetCustomer?.telepon && (
                            <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt] sm:text-[10.5pt]'} font-bold text-black leading-snug break-words whitespace-normal`}>
                              Telp: <strong>{targetCustomer.telepon}</strong> {targetCustomer.kontakPerson ? `(${targetCustomer.kontakPerson})` : ''}
                            </div>
                          )}
                        </div>
                      )}

                      {type === 'ttb' && ttb && (
                        <div className="space-y-0.5">
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[9.5pt]'} font-bold text-black`}>
                            Telah terima barang dari :
                          </div>
                          <div className={`font-black uppercase ${continuousSize === 'half' ? 'text-[9.5pt]' : 'text-sm sm:text-base'} text-black`}>
                            {ttb.vendorName || targetVendor?.namaVendor || 'PT CAKRAWALA MEGA INDAH'}
                          </div>
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt] sm:text-[10.5pt]'} font-bold text-black leading-snug break-words whitespace-normal`}>
                            {targetVendor?.alamat || 'Jl. Raya Serang KM. 76'}
                          </div>
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt] sm:text-[10.5pt]'} font-bold text-black leading-snug break-words whitespace-normal`}>
                            {targetVendor?.kota || 'Serang - Banten'}
                          </div>
                        </div>
                      )}

                      {type === 'inv' && inv && (
                        <div className="space-y-0.5">
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[9.5pt]'} font-bold text-black`}>
                            Tagihan kepada :
                          </div>
                          <div className={`font-black uppercase ${continuousSize === 'half' ? 'text-[9.5pt]' : 'text-sm sm:text-base'} text-black`}>
                            {inv.customerName}
                          </div>
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt] sm:text-[10.5pt]'} font-bold text-black leading-snug break-words whitespace-normal`}>
                            {fullInvAddress}
                          </div>
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt] sm:text-[10.5pt]'} font-bold text-black leading-snug break-words whitespace-normal`}>
                            NPWP: <strong>{poc?.npwp || targetCustomer?.npwp || '-'}</strong>
                          </div>
                        </div>
                      )}

                      {(type === 'poc' || type === 'pov') && (
                        <div className="space-y-0.5">
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[9.5pt]'} font-bold text-black`}>
                            {type === 'poc' ? 'Order dari customer :' : 'Pemesanan kepada vendor :'}
                          </div>
                          <div className={`font-black uppercase ${continuousSize === 'half' ? 'text-[9.5pt]' : 'text-sm sm:text-base'} text-black`}>
                            {poc?.customerName || pov?.vendorName}
                          </div>
                          <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt] sm:text-[10.5pt]'} font-bold text-black leading-snug break-words whitespace-normal`}>
                            {poc ? fullPOCAddress : fullPOVAddress}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Right Column */}
                    <div className={`space-y-0.5 pl-1.5 ${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10.5pt] sm:text-[11pt]'}`}>
                      {type === 'ttb' && ttb ? (
                        <div className="space-y-0.5">
                          <div className="flex justify-between">
                            <span className="text-black font-bold">TTB Number</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{ttb.nomorTTB}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Number SJ</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{ttb.nomorSuratJalanVendor || (ttb as any).noSJ || '64834'}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Delivery Date</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{formatIndonesianDate(ttb.tanggalPenerimaan) || ttb.tanggalPenerimaan}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Driver</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{ttb.driver || (ttb as any).namaDriver || 'Udin'}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Ekspedisi</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{ttb.ekspedisi || 'Indah Berlian Utama'}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">NOPOL</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right font-mono">{ttb.nopol || (ttb as any).noPolisi || 'BE 8275 AUE'}</strong>
                          </div>
                        </div>
                      ) : type === 'sj' && sj ? (
                        <div className="space-y-0.5">
                          <div className="flex justify-between">
                            <span className="text-black font-bold">SJ Number</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{sj.nomorSuratJalan}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Number PO</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{sj.poCustomerNomorRef || '-'}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Delivery Date</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{formatIndonesianDate(sj.tanggalKirim) || sj.tanggalKirim}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Driver</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{sj.namaDriver || '-'}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Ekspedisi</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{sj.armada || sj.ekspedisi || 'Internal AMS'}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">NOPOL</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right font-mono">{sj.noPolisi || '-'}</strong>
                          </div>
                        </div>
                      ) : type === 'inv' && inv ? (
                        <div className="space-y-0.5">
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Invoice Number</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{inv.nomorInvoice}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Number SJ</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{inv.nomorSuratJalan}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Invoice Date</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{formatIndonesianDate(inv.tanggalInvoice) || inv.tanggalInvoice}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Due Date</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{formatIndonesianDate(inv.tanggalJatuhTempo) || inv.tanggalJatuhTempo}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">PO Customer</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{inv.poCustomerNomorRef || '-'}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Term</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{inv.syaratPembayaran || '30 Hari'}</strong>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-0.5">
                          <div className="flex justify-between">
                            <span className="text-black font-bold">PO Number</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{poc?.nomorPOCustomer || pov?.nomorPOVendor}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">PO Date</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{formatIndonesianDate(poc?.tanggalPO || pov?.tanggalPO) || poc?.tanggalPO || pov?.tanggalPO}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Payment Term</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{poc?.syaratPembayaran || pov?.syaratPembayaran || '30 Hari'}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-bold">Target Kirim</span>
                            <span className="text-black font-bold px-1">:</span>
                            <strong className="text-black font-black flex-1 text-right">{formatIndonesianDate(poc?.targetTanggalKirim || pov?.targetTanggalKirim) || '-'}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* ========================================== */
                /* STANDARD A4 HEADER (FORMAL KOP SURAT)      */
                /* ========================================== */
                <div className="space-y-4">
                  {/* Formal Corporate Letterhead */}
                  <div className="flex items-center justify-between pb-4 border-b-2 border-slate-900">
                    <div className="flex items-center gap-4">
                      <div className="shrink-0 flex items-center justify-center">
                        <AMSLogo
                          size="custom"
                          showText={true}
                          height={a4LogoHeight}
                          maxWidth={a4LogoMaxWidth}
                        />
                      </div>
                      <div>
                        <h1 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight uppercase">
                          {companySettings.namaPerusahaan}
                        </h1>
                        <p className="text-[11px] text-slate-600 mt-0.5 leading-tight">
                          {companySettings.alamat}, {companySettings.kota}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                          Telp: {companySettings.telepon} • NPWP: {companySettings.npwp} • Web: {companySettings.website}
                        </p>
                      </div>
                    </div>

                    <div className="text-right pl-3">
                      <div className="inline-block px-3 py-1 bg-slate-900 text-white font-black text-xs sm:text-sm tracking-wider uppercase rounded-xs">
                        {type === 'poc'
                          ? 'PURCHASE ORDER CUSTOMER'
                          : type === 'pov'
                          ? 'PURCHASE ORDER VENDOR'
                          : type === 'ttb'
                          ? 'TANDA TERIMA BARANG (TTB)'
                          : type === 'sj'
                          ? 'SURAT JALAN PENGIRIMAN'
                          : 'FAKTUR / INVOICE PENJUALAN'}
                      </div>
                      <div className="text-base font-black text-slate-900 font-mono mt-1">
                        {docNumber}
                      </div>
                      <div className="text-[10px] text-slate-600 mt-0.5">
                        Status Dokumen: <span className="font-bold text-blue-800 uppercase">{poc?.status || pov?.status || ttb?.status || sj?.status || inv?.status || 'RESMI'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Standard Metadata Grid */}
                  <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-lg text-xs border border-slate-300">
                    <div>
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        {type === 'sj' ? 'KEPADA YTH (TUJUAN KIRIM):' : type === 'ttb' ? 'PENGIRIM / VENDOR:' : type === 'inv' ? 'DITUJUKAN KEPADA:' : 'REKANAN:'}
                      </div>
                      <div className="font-black text-slate-900 text-sm mt-0.5">
                        {poc?.customerName || pov?.vendorName || ttb?.vendorName || sj?.customerName || inv?.customerName}
                      </div>
                      <div className="text-slate-600 text-[11px] mt-1 leading-relaxed break-words whitespace-normal">
                        {type === 'sj'
                          ? fullSJAddress
                          : type === 'inv'
                          ? fullInvAddress
                          : type === 'poc'
                          ? fullPOCAddress
                          : type === 'pov'
                          ? fullPOVAddress
                          : ttb?.gudangTujuan || 'Gudang Utama'}
                      </div>
                      {sj && (
                        <div className="text-[11px] text-slate-700 mt-1 font-medium">
                          Driver: <strong className="text-slate-900">{sj.namaDriver}</strong> • No. Pol: <strong className="font-mono text-slate-900">{sj.noPolisi}</strong>
                        </div>
                      )}
                    </div>

                    <div className="text-right space-y-1 font-mono text-[11px]">
                      <div className="flex justify-between sm:justify-end sm:gap-4">
                        <span className="text-slate-500 font-sans text-[10px] uppercase font-bold">No. Dokumen:</span>
                        <strong className="text-slate-900">{docNumber}</strong>
                      </div>
                      <div className="flex justify-between sm:justify-end sm:gap-4">
                        <span className="text-slate-500 font-sans text-[10px] uppercase font-bold">Tanggal:</span>
                        <strong>
                          {poc?.tanggalPO || pov?.tanggalPO || ttb?.tanggalPenerimaan || sj?.tanggalKirim || inv?.tanggalInvoice}
                        </strong>
                      </div>
                      {sj?.poCustomerNomorRef && (
                        <div className="flex justify-between sm:justify-end sm:gap-4">
                          <span className="text-slate-500 font-sans text-[10px] uppercase font-bold">Ref PO Customer:</span>
                          <strong className="text-blue-900">{sj.poCustomerNomorRef}</strong>
                        </div>
                      )}
                      {inv && (
                        <>
                          <div className="flex justify-between sm:justify-end sm:gap-4">
                            <span className="text-slate-500 font-sans text-[10px] uppercase font-bold">Dasar Surat Jalan:</span>
                            <strong className="text-blue-900">{inv.nomorSuratJalan}</strong>
                          </div>
                          <div className="flex justify-between sm:justify-end sm:gap-4">
                            <span className="text-slate-500 font-sans text-[10px] uppercase font-bold">Jatuh Tempo:</span>
                            <strong className="text-rose-700">{inv.tanggalJatuhTempo}</strong>
                          </div>
                        </>
                      )}
                      {ttb?.nomorPOVendor && (
                        <div className="flex justify-between sm:justify-end sm:gap-4">
                          <span className="text-slate-500 font-sans text-[10px] uppercase font-bold">Ref PO Vendor:</span>
                          <strong className="text-blue-900">{ttb.nomorPOVendor}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================== */}
              {/* DOCUMENT ITEMS TABLE                       */}
              {/* ========================================== */}
              <div className={`${isContinuous && continuousSize === 'half' ? 'mt-1' : 'mt-3.5'} avoid-break break-inside-avoid`}>
                {/* 1. SURAT JALAN ITEMS */}
                {sj && (
                  <table className={`w-full ${isContinuous ? (continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[11pt]') : 'text-xs'} text-left ${isContinuous ? 'border-2 border-black' : 'border border-slate-300'}`}>
                    <thead className={`${isContinuous ? 'bg-white border-b-2 border-black text-black font-black' : 'bg-slate-100 font-bold text-slate-900 border-b border-slate-300'}`}>
                      <tr>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-center w-7 sm:w-8 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>NO</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>NAMA BARANG & SPESIFIKASI</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-right w-20 sm:w-24 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>KUANTITAS</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-center w-14 sm:w-16 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>SATUAN</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'}`}>KETERANGAN / PACKING</th>
                      </tr>
                    </thead>
                    <tbody className={`${isContinuous ? 'divide-y-2 divide-black' : 'divide-y divide-slate-200'}`}>
                      {sj.items.map((it, idx) => (
                        <tr key={it.id || idx} className="hover:bg-slate-50">
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2'} text-center font-bold ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{idx + 1}</td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1' : 'p-2'} ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>
                            <div className={`font-black text-black ${isContinuous ? (continuousSize === 'half' ? 'text-[9pt]' : 'text-[11.5pt]') : 'text-xs'}`}>{it.namaBarang}</div>
                            <div className={`text-black font-semibold mt-0.5 ${isContinuous ? (continuousSize === 'half' ? 'text-[8pt]' : 'text-[10.5pt]') : 'text-[9.5px]'}`}>{it.spesifikasi}</div>
                          </td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[9pt]' : 'p-2 text-[11.5pt]'} text-right font-black ${isContinuous ? 'text-black border-r-2 border-black' : 'text-blue-800 border-r border-slate-200 font-mono text-xs sm:text-sm'}`}>
                            {(it.qtyKirim ?? 0).toLocaleString()}
                          </td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2 text-[11pt]'} text-center font-black ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{it.satuan}</td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2 text-[11pt]'} text-black font-bold`}>{it.keterangan || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 2. TANDA TERIMA BARANG ITEMS */}
                {ttb && (
                  <table className={`w-full ${isContinuous ? (continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt]') : 'text-xs'} text-left border-2 border-black`}>
                    <thead className="bg-white border-b-2 border-black text-black font-black">
                      <tr>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8pt]' : 'p-1.5'} text-center w-8 border-r-2 border-black font-black`}>NO</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8pt]' : 'p-1.5'} text-center w-24 sm:w-28 border-r-2 border-black font-black`}>QTY (pcs)</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8pt]' : 'p-1.5'} border-r-2 border-black font-black`}>ITEM</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8pt]' : 'p-1.5'} text-center w-36 sm:w-44 border-r-2 border-black font-black`}>REF</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8pt]' : 'p-1.5'} font-black`}>KETERANGAN</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-black">
                      {ttb.items.map((it, idx) => (
                        <tr key={it.id || idx} className="hover:bg-slate-50">
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8.5pt]' : 'p-1.5'} text-center font-bold border-r-2 border-black text-black`}>{idx + 1}</td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[9pt]' : 'p-1.5 text-[10.5pt]'} text-right font-black border-r-2 border-black text-black`}>
                            {(it.qtyDiterima ?? it.qtyPO ?? 0).toLocaleString()}
                          </td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8.5pt]' : 'p-1.5'} font-bold border-r-2 border-black text-black`}>
                            {it.kodeBarang ? `${it.namaBarang ? `${it.namaBarang} (${it.kodeBarang})` : it.kodeBarang}` : it.namaBarang}
                          </td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8.5pt]' : 'p-1.5'} text-center font-bold border-r-2 border-black text-black`}>
                            {ttb.nomorPOVendor || 'AMS/RTF-2608001'}
                          </td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[8.5pt]' : 'p-1.5'} text-black font-bold`}>
                            {it.keteranganPackaging || (it as any).keterangan || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 3. INVOICE ITEMS */}
                {inv && (
                  <table className={`w-full ${isContinuous ? (continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[11pt]') : 'text-xs'} text-left ${isContinuous ? 'border-2 border-black' : 'border border-slate-300'}`}>
                    <thead className={`${isContinuous ? 'bg-white border-b-2 border-black text-black font-black' : 'bg-slate-100 font-bold text-slate-900 border-b border-slate-300'}`}>
                      <tr>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-center w-7 sm:w-8 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>NO</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>DESKRIPSI BARANG</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-right w-12 sm:w-14 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>QTY</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-center w-12 sm:w-14 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>SATUAN</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-right w-20 sm:w-24 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>HARGA (RP)</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-right w-24 sm:w-28`}>JUMLAH (RP)</th>
                      </tr>
                    </thead>
                    <tbody className={`${isContinuous ? 'divide-y-2 divide-black' : 'divide-y divide-slate-200'}`}>
                      {inv.items.map((it, idx) => (
                        <tr key={it.id || idx} className="hover:bg-slate-50">
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2'} text-center font-bold ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{idx + 1}</td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1' : 'p-2'} ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>
                            <div className={`font-black text-black ${isContinuous ? (continuousSize === 'half' ? 'text-[9pt]' : 'text-[11.5pt]') : 'text-xs'}`}>{it.namaBarang}</div>
                            <div className={`text-black font-semibold mt-0.5 ${isContinuous ? (continuousSize === 'half' ? 'text-[8pt]' : 'text-[10.5pt]') : 'text-[9.5px]'}`}>{it.spesifikasi}</div>
                          </td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[9pt]' : 'p-2 text-[11pt]'} text-right font-black ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{(it.qty ?? 0).toLocaleString()}</td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2 text-[11pt]'} text-center font-black ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{it.satuan}</td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2 text-[11pt]'} text-right font-bold ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{(it.hargaSatuan ?? 0).toLocaleString()}</td>
                          <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[9pt]' : 'p-2 text-[11.5pt]'} text-right font-black text-black`}>{(it.jumlah ?? 0).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className={`font-bold ${isContinuous ? (continuousSize === 'half' ? 'text-[8.5pt] border-t-2 border-black' : 'text-[11pt] border-t-2 border-black') : 'font-mono text-xs border-t-2 border-slate-900'}`}>
                      <tr>
                        <td colSpan={5} className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1' : 'p-2'} text-right font-bold text-black`}>Subtotal:</td>
                        <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1' : 'p-2'} text-right font-bold text-black`}>Rp {(inv.subtotal ?? 0).toLocaleString()}</td>
                      </tr>
                      <tr>
                        <td colSpan={5} className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1' : 'p-2'} text-right font-bold text-black`}>PPN ({inv.ppnPersen}%):</td>
                        <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1' : 'p-2'} text-right font-bold text-black`}>Rp {(inv.ppnNominal ?? 0).toLocaleString()}</td>
                      </tr>
                      <tr className="bg-white border-t-2 border-black">
                        <td colSpan={5} className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[9.5pt]' : 'p-2.5 text-[12pt]'} text-right font-black text-black`}>GRAND TOTAL:</td>
                        <td className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[9.5pt]' : 'p-2.5 text-[12pt]'} text-right font-black text-black`}>Rp {(inv.grandTotal ?? 0).toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  </table>
                )}

                {/* 4. PO CUSTOMER & PO VENDOR ITEMS */}
                {(poc || pov) && (
                  <table className={`w-full ${isContinuous ? (continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[11pt]') : 'text-xs'} text-left ${isContinuous ? 'border-2 border-black' : 'border border-slate-300'}`}>
                    <thead className={`${isContinuous ? 'bg-white border-b-2 border-black font-black text-black' : 'bg-slate-100 font-bold text-slate-900 border-b border-slate-300'}`}>
                      <tr>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-center w-7 sm:w-8 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>NO</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>NAMA BARANG</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-right w-14 sm:w-16 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>QTY</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-center w-12 sm:w-14 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>SATUAN</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-right w-20 sm:w-24 ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>HARGA (RP)</th>
                        <th className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8pt]' : 'p-2'} text-right w-24 sm:w-28`}>TOTAL (RP)</th>
                      </tr>
                    </thead>
                    <tbody className={`${isContinuous ? 'divide-y-2 divide-black' : 'divide-y divide-slate-200'}`}>
                      {(poc?.items || pov?.items || []).map((it, idx) => {
                        const unitPrice = (it as any).hargaSatuan ?? (it as any).hargaBeli ?? 0;
                        const qty = it.qty ?? 0;
                        const total = it.jumlah ?? (qty * unitPrice) ?? 0;
                        return (
                          <tr key={it.id || idx} className="hover:bg-slate-50">
                            <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2'} text-center font-bold ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{idx + 1}</td>
                            <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1' : 'p-2'} ${isContinuous ? 'border-r-2 border-black' : 'border-r border-slate-200'}`}>
                              <div className={`font-black text-black ${isContinuous ? (continuousSize === 'half' ? 'text-[9pt]' : 'text-[11.5pt]') : 'text-xs'}`}>{it.namaBarang}</div>
                              <div className={`text-black font-semibold mt-0.5 ${isContinuous ? (continuousSize === 'half' ? 'text-[8pt]' : 'text-[10.5pt]') : 'text-[9.5px]'}`}>{it.spesifikasi}</div>
                            </td>
                            <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[9pt]' : 'p-2 text-[11pt]'} text-right font-black ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{qty.toLocaleString()}</td>
                            <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2 text-[11pt]'} text-center font-black ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{it.satuan}</td>
                            <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[8.5pt]' : 'p-2 text-[11pt]'} text-right font-bold ${isContinuous ? 'border-r-2 border-black text-black' : 'font-mono border-r border-slate-200'}`}>{unitPrice.toLocaleString()}</td>
                            <td className={`${isContinuous && continuousSize === 'half' ? 'p-0.5 sm:p-1 text-[9pt]' : 'p-2 text-[11.5pt]'} text-right font-black text-black`}>{total.toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className={`border-t-2 border-black ${isContinuous ? (continuousSize === 'half' ? 'text-[9pt]' : 'text-[11pt]') : 'font-mono text-xs'}`}>
                      <tr className="bg-white font-black">
                        <td colSpan={5} className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[9.5pt]' : 'p-2.5 text-[12pt]'} text-right text-black`}>GRAND TOTAL:</td>
                        <td className={`${isContinuous && continuousSize === 'half' ? 'p-1 text-[9.5pt]' : 'p-2.5 text-[12pt]'} text-right text-black`}>
                          Rp {(poc?.grandTotal || pov?.grandTotal || 0).toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                )}
              </div>

              {/* ========================================== */}
              {/* SPECIAL NOTES, TERBILANG & BANK INFO       */}
              {/* ========================================== */}
              <div className={`${isContinuous && continuousSize === 'half' ? 'mt-1 space-y-1' : 'mt-3.5 space-y-2'} avoid-break break-inside-avoid`}>
                {inv && !isContinuous && (
                  <div className="p-3 text-[11pt] border border-slate-300 bg-slate-50/80 rounded-lg">
                    <div className="flex items-start gap-1.5">
                      <span className="font-black text-black uppercase shrink-0">TERBILANG:</span>
                      <span className="font-bold italic text-black">
                        "{angkaKeKata(inv.grandTotal)}"
                      </span>
                    </div>
                    <div className="mt-1 pt-1 border-t border-slate-200 flex flex-wrap justify-between text-black gap-2 font-bold text-xs">
                      <div>
                        <strong>Pembayaran Transfer:</strong> {inv.bankInfo}
                      </div>
                      <div>
                        <strong>Atas Nama:</strong> {companySettings.namaPerusahaan}
                      </div>
                    </div>
                  </div>
                )}

                {inv && isContinuous && (
                  <div className="mt-1 text-black space-y-0.5">
                    <div className={`${continuousSize === 'half' ? 'text-[8pt]' : 'text-[9.5pt]'} font-bold text-black`}>
                      <span className="font-black uppercase">TERBILANG:</span> <em>"{angkaKeKata(inv.grandTotal)}"</em>
                    </div>
                    <p className="italic font-bold underline text-[8.5pt] sm:text-[9.5pt] leading-tight">
                      Pembayaran transfer: {inv.bankInfo || `Bank ${companySettings.namaBank} No. Rek: ${companySettings.nomorRekening} a/n ${companySettings.atasNamaRekening || companySettings.namaPerusahaan}`}
                    </p>
                  </div>
                )}

                {sj && (
                  <div className="mt-1 text-black">
                    <p className="italic font-bold underline text-[8.5pt] sm:text-[9.5pt] leading-tight whitespace-pre-line">
                      {sj.catatan || 'Surat Jalan ini adalah bukti serah terima barang sah, mohon periksa fisik barang saat serah terima'}
                    </p>
                  </div>
                )}

                {ttb && (
                  <div className="mt-1 text-black">
                    <p className="italic font-bold underline text-[8.5pt] sm:text-[9.5pt] leading-tight whitespace-pre-line">
                      {ttb.catatan || 'Tanda terima ini wajib di lampirkan saat tukar faktur untuk penagihan pembayaran'}
                    </p>
                  </div>
                )}

                {(poc || pov) && (
                  <div className="mt-1 text-black">
                    <p className="italic font-bold underline text-[8.5pt] sm:text-[9.5pt] leading-tight whitespace-pre-line">
                      {(poc?.catatan || pov?.catatan) || (type === 'poc' ? 'Pesanan barang resmi sesuai kesepakatan spesifikasi & jadwal kirim' : 'Purchase order resmi, mohon konfirmasi kesiapan barang dan jadwal pengiriman')}
                    </p>
                  </div>
                )}
              </div>
              </div>

              {/* ========================================== */}
              {/* BOTTOM SECTION: SIGNATURES                 */}
              {/* ========================================== */}
              <div className={`${isContinuous ? (continuousSize === 'half' ? 'mt-auto pt-2 sm:pt-3' : 'mt-auto pt-4 sm:pt-5') : 'mt-auto pt-6'} avoid-break break-inside-avoid`}>
                {isContinuous ? (
                  /* CONTINUOUS FORM SIGNATURE - UNIFORM CLEAN DIRECT LAYOUT MATCHING TTB */
                  <div className="pt-1 text-black avoid-break break-inside-avoid">
                    <div className={`${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt]'} font-bold`}>
                      {companySettings.kota ? companySettings.kota.split(' - ')[0] : 'Pamulang'}, {formatIndonesianDate(
                        sj?.tanggalKirim || ttb?.tanggalPenerimaan || inv?.tanggalInvoice || poc?.tanggalPO || pov?.tanggalPO
                      ) || sj?.tanggalKirim || ttb?.tanggalPenerimaan || inv?.tanggalInvoice || '22 Agustus 2026'}
                    </div>

                    <div className={`grid grid-cols-2 gap-6 sm:gap-10 mt-1.5 text-center ${continuousSize === 'half' ? 'text-[8.5pt]' : 'text-[10pt]'}`}>
                      {/* Left Signature Party */}
                      <div className="flex flex-col items-center justify-between">
                        <div className="font-bold">
                          {type === 'ttb'
                            ? 'Pengirim'
                            : type === 'sj'
                            ? 'Penerima Barang'
                            : type === 'inv'
                            ? 'Penerima Faktur'
                            : type === 'poc'
                            ? 'Pemesan (Customer)'
                            : 'Pemasok (Vendor)'}
                        </div>
                        {/* Materai-sized spacious signature area */}
                        <div className={`${continuousSize === 'half' ? 'h-9 sm:h-11 min-h-[36px]' : 'h-20 sm:h-24 min-h-[75px]'} w-44 sm:w-52 flex items-end justify-center font-bold`}>
                          ( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )
                        </div>
                      </div>

                      {/* Right Signature Party */}
                      <div className="flex flex-col items-center justify-between">
                        <div className="font-bold">
                          {type === 'ttb'
                            ? 'Penerima'
                            : type === 'sj'
                            ? 'Pengirim / Driver'
                            : type === 'inv'
                            ? 'Hormat Kami'
                            : type === 'poc'
                            ? 'Diterima Oleh'
                            : 'Hormat Kami'}
                        </div>
                        {/* Materai-sized spacious signature area */}
                        <div className={`${continuousSize === 'half' ? 'h-9 sm:h-11 min-h-[36px]' : 'h-20 sm:h-24 min-h-[75px]'} w-44 sm:w-52 flex items-end justify-center font-bold`}>
                          ( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* STANDARD A4 FORMAL SIGNATURE BLOCKS */
                  <div className="pt-2 border-t-2 border-black grid grid-cols-3 gap-2 sm:gap-4 text-center text-xs text-black">
                    {/* Column 1 */}
                    <div className="flex flex-col justify-between">
                      <p className="font-black text-black uppercase text-[9.5pt] sm:text-[10.5pt] mb-1">
                        {type === 'sj' ? 'Penerima Barang,' : type === 'ttb' ? 'Pengirim,' : 'Diterima Oleh,'}
                      </p>
                      <div className="h-20 sm:h-24 flex items-end justify-center pb-0.5">
                        <p className="font-black border-b-2 border-black inline-block px-2 sm:px-4 pb-0.5 text-black text-[10pt] sm:text-[11pt]">
                          ( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )
                        </p>
                      </div>
                      <p className="text-[9pt] sm:text-[9.5pt] text-black mt-1.5 font-bold tracking-wide">
                        Nama Terang &amp; Tanggal
                      </p>
                    </div>

                    {/* Column 2 */}
                    <div className="flex flex-col justify-between">
                      <p className="font-black text-black uppercase text-[9.5pt] sm:text-[10.5pt] mb-1">
                        {type === 'sj' ? 'Pengirim / Driver,' : type === 'ttb' ? 'Penerima Gudang,' : 'Diperiksa Oleh,'}
                      </p>
                      <div className="h-20 sm:h-24 flex items-end justify-center pb-0.5">
                        <p className="font-black border-b-2 border-black inline-block px-2 sm:px-4 pb-0.5 text-black text-[10pt] sm:text-[11pt]">
                          ( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )
                        </p>
                      </div>
                      <p className="text-[9pt] sm:text-[9.5pt] text-black mt-1.5 font-bold tracking-wide">
                        {type === 'sj' ? 'Driver Logistik' : 'Bagian Pergudangan'}
                      </p>
                    </div>

                    {/* Column 3 */}
                    <div className="flex flex-col justify-between">
                      <p className="font-black text-black uppercase text-[9.5pt] sm:text-[10.5pt] mb-1">Hormat Kami,</p>
                      <div className="h-20 sm:h-24 flex items-end justify-center pb-0.5">
                        <p className="font-black border-b-2 border-black inline-block px-2 sm:px-4 pb-0.5 text-black text-[10pt] sm:text-[11pt]">
                          ( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )
                        </p>
                      </div>
                      <p className="text-[9pt] sm:text-[9.5pt] text-black mt-1.5 font-bold tracking-wide">
                        {companySettings.namaPerusahaan}
                      </p>
                    </div>
                  </div>
                )}
              </div>
                      </>
                    );
                  })()}
                </>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
