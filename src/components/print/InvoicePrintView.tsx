import React from 'react';
import { Invoice, CompanySettings, POCustomer } from '../../types';
import { AMSLogo } from '../common/AMSLogo';

export type PlyType = '1' | '2' | '3' | '4' | '5';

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

interface InvoicePrintViewProps {
  inv: Invoice;
  companySettings: CompanySettings;
  poc?: POCustomer;
  isContinuous: boolean;
  continuousSize: 'half' | 'full';
  selectedPly: PlyType;
  plyLabels: Record<PlyType, { name: string; color: string; for: string }>;
  formatDotDate: (dateStr?: string) => string;
  formatTop: (term?: string) => string;
  splitCustomerAddress: (address?: string) => string[];
}

export const InvoicePrintView: React.FC<InvoicePrintViewProps> = ({
  inv,
  companySettings,
  poc,
  isContinuous,
  continuousSize,
  selectedPly,
  plyLabels,
  formatDotDate,
  formatTop,
  splitCustomerAddress,
}) => {
  const isHalf = isContinuous && continuousSize === 'half';
  const addressLines = splitCustomerAddress(inv.customerAddress || poc?.customerAddress);

  // Bank Info Defaults
  const bank = companySettings.rekeningBank?.[0] || {
    bank: companySettings.namaBank || 'Bank BTN Cab. Pamulang 2',
    atasNama: companySettings.atasNamaRekening || companySettings.namaPerusahaan || 'PT Aneka Mitra Sejahtera',
    noRekening: companySettings.nomorRekening || '003.040.130.0000.227',
  };

  const logoScale = (companySettings.logoScale ? Number(companySettings.logoScale) : 100) / 100;
  const logoHeight = isHalf
    ? Math.round(75 * Math.max(logoScale, 1))
    : Math.round(105 * logoScale);
  const logoMaxWidth = isHalf
    ? Math.round(240 * Math.max(logoScale, 1))
    : Math.round(320 * logoScale);

  return (
    <div className={`flex flex-col justify-between h-full w-full text-black ${isHalf ? 'text-[8.5pt]' : 'text-[9.5pt] sm:text-[10pt]'}`}>
      {/* ========================================================= */}
      {/* TOP SECTION: KOP / HEADER + METADATA + ITEMS TABLE       */}
      {/* ========================================================= */}
      <div className={isHalf ? 'space-y-1.5' : 'space-y-3'}>
        {/* 1. Header (Logo + Company Identity + Title INVOICE) */}
        <div className={`flex items-start justify-between border-b-2 border-black ${isHalf ? 'pb-1' : 'pb-2'}`}>
          <div className="flex items-start gap-2 sm:gap-3">
            <div className="shrink-0 pt-0.5 flex items-center justify-center">
              <AMSLogo
                size="custom"
                showText={true}
                height={logoHeight}
                maxWidth={logoMaxWidth}
              />
            </div>
            <div className="text-black">
              <div className={`${isHalf ? 'text-[10pt]' : 'text-[12pt] sm:text-[13pt]'} font-black uppercase tracking-tight leading-tight text-black`}>
                {companySettings.namaPerusahaan}
              </div>
              <div className={`${isHalf ? 'text-[8pt]' : 'text-[9pt] sm:text-[9.5pt]'} font-bold leading-tight mt-0.5 text-black`}>
                {companySettings.tagline || 'Packaging Supplier & Distribution Service'}
              </div>
              <div className={`${isHalf ? 'text-[7.5pt]' : 'text-[8.5pt] sm:text-[9pt]'} leading-tight mt-0.5 text-black`}>
                {companySettings.alamat}
              </div>
              <div className={`${isHalf ? 'text-[7.5pt]' : 'text-[8.5pt] sm:text-[9pt]'} leading-tight text-black`}>
                {companySettings.kota}
              </div>
              <div className={`${isHalf ? 'text-[7.5pt]' : 'text-[8.5pt] sm:text-[9pt]'} leading-tight text-black`}>
                Telp. {companySettings.telepon}
              </div>
              <div className={`${isHalf ? 'text-[7pt]' : 'text-[8pt] sm:text-[8.5pt]'} leading-tight text-black`}>
                email : {companySettings.email}
              </div>
            </div>
          </div>

          <div className="text-right shrink-0 flex flex-col items-end justify-center pt-1">
            <div className={`${isHalf ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'} font-serif font-black tracking-widest text-black uppercase`}>
              INVOICE
            </div>
            {isContinuous && (
              <div className="text-[7.5pt] text-slate-800 font-mono mt-0.5 uppercase font-bold">
                {plyLabels[selectedPly]?.name}
              </div>
            )}
          </div>
        </div>

        {/* 2. Customer & Document Metadata Row */}
        <div className="grid grid-cols-12 gap-2 sm:gap-4 py-0.5 text-black">
          {/* Left: Customer Info */}
          <div className="col-span-7 space-y-0.5 text-black">
            <div className="text-black">
              <span className="italic font-serif text-[9pt] sm:text-[10pt]">Customer : </span>
              <span className="font-black italic uppercase text-[9.5pt] sm:text-[10.5pt] tracking-tight">
                {inv.customerName}
              </span>
            </div>
            {addressLines.map((line, idx) => (
              <div key={idx} className="italic text-[8.5pt] sm:text-[9.5pt] text-black leading-tight">
                {line}
              </div>
            ))}
          </div>

          {/* Right: Meta Key-Value */}
          <div className={`col-span-5 font-mono ${isHalf ? 'text-[8pt]' : 'text-[8.5pt] sm:text-[9.5pt]'} text-black space-y-0.5`}>
            <div className="flex">
              <span className="w-20 sm:w-24 shrink-0 font-bold font-sans">Number</span>
              <span className="font-bold px-1">:</span>
              <strong className="font-bold flex-1 text-black font-sans">{inv.nomorInvoice}</strong>
            </div>
            <div className="flex">
              <span className="w-20 sm:w-24 shrink-0 font-bold font-sans">Date</span>
              <span className="font-bold px-1">:</span>
              <span className="font-bold flex-1 text-black font-sans">{formatDotDate(inv.tanggalInvoice)}</span>
            </div>
            <div className="flex">
              <span className="w-20 sm:w-24 shrink-0 font-bold font-sans">TOP</span>
              <span className="font-bold px-1">:</span>
              <span className="font-bold flex-1 text-black font-sans">
                {inv.topDays || formatTop(inv.termin || (inv as any).syaratPembayaran)}
              </span>
            </div>
            <div className="flex">
              <span className="w-20 sm:w-24 shrink-0 font-bold font-sans">Salesman</span>
              <span className="font-bold px-1">:</span>
              <span className="font-bold flex-1 text-black font-sans">
                {inv.salesman || companySettings.salesman || 'Antonius Suparno'}
              </span>
            </div>
            <div className="flex">
              <span className="w-20 sm:w-24 shrink-0 font-bold font-sans">Ref PO</span>
              <span className="font-bold px-1">:</span>
              <span className="font-bold flex-1 text-black font-sans">
                {inv.poCustomerNomorRef || poc?.nomorReferensi || '-'}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Items Table */}
        <div className="avoid-break break-inside-avoid">
          <table className="w-full border-collapse border-2 border-black text-black">
            <thead>
              <tr className={`border-b-2 border-black bg-white ${isHalf ? 'text-[7.5pt] sm:text-[8pt]' : 'text-[8.5pt] sm:text-[9pt]'}`}>
                <th className="border-r border-black p-1 text-center w-7 sm:w-9 font-black">No</th>
                <th className="border-r border-black p-1 pl-2 text-left font-black">Description</th>
                <th className="border-r border-black p-1 text-right pr-2 w-16 sm:w-20 font-black">qty (pcs)</th>
                <th className="border-r border-black p-1 text-right pr-2 w-22 sm:w-26 font-black">Unit Price</th>
                <th className="border-r border-black p-1 text-right pr-2 w-24 sm:w-28 font-black">Amount</th>
                <th className="border-r border-black p-1 text-right pr-2 w-24 sm:w-28 font-black">Nett Amount</th>
                <th className="p-1 text-center w-32 sm:w-40 font-black">Surat Jalan</th>
              </tr>
            </thead>
            <tbody>
              {inv.items.map((it, idx) => {
                const qty = it.qty ?? 0;
                const unitPrice = it.hargaSatuan ?? 0;
                const amount = it.jumlah ?? (qty * unitPrice);
                const nettAmount = amount - (it.diskonPersen ? (amount * it.diskonPersen / 100) : 0);
                return (
                  <tr key={it.id || idx} className={`border-b border-black ${isHalf ? 'text-[7.5pt] sm:text-[8.5pt]' : 'text-[8.5pt] sm:text-[9pt]'}`}>
                    <td className="border-r border-black p-1 text-center font-bold">{idx + 1}</td>
                    <td className="border-r border-black p-1 pl-2 font-bold text-black">{it.namaBarang}</td>
                    <td className="border-r border-black p-1 pr-2 text-right font-bold text-black font-mono">
                      {qty.toLocaleString('en-US')}
                    </td>
                    <td className="border-r border-black p-1 pr-2 text-right font-bold text-black font-mono">
                      Rp {unitPrice.toLocaleString('id-ID')}
                    </td>
                    <td className="border-r border-black p-1 pr-2 text-right font-bold text-black font-mono">
                      Rp {amount.toLocaleString('id-ID')}
                    </td>
                    <td className="border-r border-black p-1 pr-2 text-right font-bold text-black font-mono">
                      Rp {nettAmount.toLocaleString('id-ID')}
                    </td>
                    <td className="p-1 text-center font-bold text-black font-mono text-[7.5pt] sm:text-[8.5pt]">
                      {inv.nomorSuratJalan || '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              {/* Row 1: Gross Total + Terbilang */}
              <tr className={`border-t-2 border-black ${isHalf ? 'text-[7.5pt] sm:text-[8.5pt]' : 'text-[8.5pt] sm:text-[9pt]'}`}>
                <td colSpan={3} rowSpan={4} className="border-r-2 border-black p-2 align-top bg-white">
                  <div className="text-[8pt] sm:text-[9pt] text-black">Terbilang :</div>
                  <div className="font-bold italic text-black text-[8.5pt] sm:text-[9.5pt] mt-1 leading-snug">
                    "{angkaKeKata(inv.grandTotal)} Rupiah"
                  </div>
                </td>
                <td colSpan={3} className="border-r border-b border-black px-2 py-0.5 sm:py-1 text-right font-bold text-black">
                  Gross Total
                </td>
                <td className="border-b border-black px-2 py-0.5 sm:py-1 text-right font-bold text-black font-mono">
                  Rp {(inv.subtotal ?? 0).toLocaleString('id-ID')}
                </td>
              </tr>

              {/* Row 2: Disc Total */}
              <tr className={isHalf ? 'text-[7.5pt] sm:text-[8.5pt]' : 'text-[8.5pt] sm:text-[9pt]'}>
                <td colSpan={3} className="border-r border-b border-black px-2 py-0.5 sm:py-1 text-right font-bold text-black">
                  Disc Total
                </td>
                <td className="border-b border-black px-2 py-0.5 sm:py-1 text-right font-bold text-black font-mono">
                  Rp {inv.diskonTotal && inv.diskonTotal > 0 ? inv.diskonTotal.toLocaleString('id-ID') : '           -'}
                </td>
              </tr>

              {/* Row 3: Tax */}
              <tr className={isHalf ? 'text-[7.5pt] sm:text-[8.5pt]' : 'text-[8.5pt] sm:text-[9pt]'}>
                <td colSpan={3} className="border-r border-b border-black px-2 py-0.5 sm:py-1 text-right font-bold text-black">
                  Tax
                </td>
                <td className="border-b border-black px-2 py-0.5 sm:py-1 text-right font-bold text-black font-mono">
                  Rp {inv.ppnNominal && inv.ppnNominal > 0 ? inv.ppnNominal.toLocaleString('id-ID') : '           -'}
                </td>
              </tr>

              {/* Row 4: Grand Total */}
              <tr className={isHalf ? 'text-[7.5pt] sm:text-[8.5pt]' : 'text-[8.5pt] sm:text-[9pt]'}>
                <td colSpan={3} className="border-r border-black px-2 py-0.5 sm:py-1 text-right font-black text-black">
                  Grand Total
                </td>
                <td className="border-black px-2 py-0.5 sm:py-1 text-right font-black text-black font-mono">
                  Rp {(inv.grandTotal ?? 0).toLocaleString('id-ID')}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* ========================================================= */}
      {/* BOTTOM SECTION: TRANSFER INFO & SINCERELY SIGNATURE       */}
      {/* ========================================================= */}
      <div className="grid grid-cols-2 gap-4 pt-2 text-black avoid-break break-inside-avoid mt-auto">
        {/* Left: Bank Transfer Details & Remarks */}
        <div className={`${isHalf ? 'text-[7.5pt] sm:text-[8pt]' : 'text-[8.5pt] sm:text-[9pt]'} text-black space-y-0.5`}>
          <div>Transfer Via :</div>
          <div className="font-bold">{bank.bank}</div>
          <div className="font-bold">a/n {bank.atasNama}</div>
          <div className="font-bold">a/c {bank.noRekening}</div>
          <div className="pt-1.5 text-[7.5pt] sm:text-[8.5pt] leading-tight text-black font-medium">
            Remarks : {inv.catatan || 'Pembayaran dengan cek / BG akan di anggap lunas apabila sudah bisa di uangkan'}
          </div>
        </div>

        {/* Right: Sincerely Signature */}
        <div className={`flex flex-col items-center justify-between ${isHalf ? 'text-[7.5pt] sm:text-[8pt]' : 'text-[8.5pt] sm:text-[9.5pt]'}`}>
          <div className="font-bold text-center">Sincerely,</div>
          <div className={`${isHalf ? 'h-8 sm:h-10 min-h-[34px]' : 'h-16 sm:h-20 min-h-[50px]'} w-44 flex items-end justify-center pb-0.5`}>
            <div className={`w-36 border-b border-black text-center ${isHalf ? 'text-[8pt]' : 'text-[9pt] sm:text-[10pt]'} text-black font-bold`}>
              ( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
