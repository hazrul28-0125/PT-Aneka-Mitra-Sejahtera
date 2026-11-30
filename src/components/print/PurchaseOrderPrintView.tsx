import React from 'react';
import { POCustomer, POVendor, CompanySettings, Customer, Vendor } from '../../types';
import { AMSLogo } from '../common/AMSLogo';

interface PurchaseOrderPrintViewProps {
  poc?: POCustomer;
  pov?: POVendor;
  companySettings: CompanySettings;
  targetCustomer?: Customer;
  targetVendor?: Vendor;
  isContinuous?: boolean;
  continuousSize?: 'half' | 'full';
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

function formatTopHari(termin?: string): string {
  if (!termin) return '30 hari';
  if (termin === 'tempo_14_hari' || termin.includes('14')) return '14 hari';
  if (termin === 'tempo_30_hari' || termin.includes('30')) return '30 hari';
  if (termin === 'tempo_45_hari' || termin.includes('45')) return '45 hari';
  if (termin === 'tempo_60_hari' || termin.includes('60')) return '60 hari';
  if (termin === 'tempo_7_hari' || termin.includes('7')) return '7 hari';
  if (termin.toLowerCase().includes('cash') || termin.toLowerCase().includes('tunai') || termin.toLowerCase().includes('cod')) return 'Cash';
  return termin.replace(/_/g, ' ');
}

export const PurchaseOrderPrintView: React.FC<PurchaseOrderPrintViewProps> = ({
  poc,
  pov,
  companySettings,
  targetCustomer,
  targetVendor,
  isContinuous = false,
  continuousSize = 'full',
}) => {
  const isHalf = isContinuous && continuousSize === 'half';

  // Determine metadata
  const docNumber = pov?.nomorPOVendor || poc?.nomorReferensi || poc?.nomorPO || 'AMS/RTF-2608001';
  const rawDate = pov?.tanggalPO || poc?.tanggalPO || '2026-08-13';
  const docDateFormatted = formatIndonesianDate(rawDate);
  const rawTermin = pov?.termin || poc?.terminPembayaran || 'tempo_30_hari';
  const topText = formatTopHari(rawTermin);

  // Recipient info
  const partyType = pov ? 'Vendor' : 'Customer';
  const partyName = pov?.vendorName || poc?.customerName || targetVendor?.namaVendor || targetCustomer?.namaCustomer || 'PT Cakrawala Mega Indah';
  const partyAddress = pov?.vendorAddress || poc?.customerAddress || targetVendor?.alamat || targetCustomer?.alamat || 'Jl. Raya Serang KM. 76';
  const partyCity = pov?.vendorCity || targetVendor?.kota || targetCustomer?.kota || 'Serang - Banten';
  const partyContact = targetVendor?.kontakPerson || targetCustomer?.kontakPerson || (pov ? 'Bp. Martin' : 'Procurement');
  const manualShipTo = (pov?.shipTo || poc?.shipTo || '').trim();

  // Items
  const items = pov?.items || poc?.items || [];

  // Financials
  const subtotal = pov ? pov.subtotal : (poc?.subtotal || 0);
  const ppnNominal = pov ? pov.ppnNominal : (poc?.ppnNominal || Math.round(subtotal * 0.11));
  const grandTotal = pov ? pov.grandTotal : (poc?.grandTotal || subtotal + ppnNominal);
  const ppnPercent = poc?.ppnPersen || 11;

  // Delivery / RDD
  const rawRdd = pov?.rdd || poc?.rencanaPengiriman || '2026-08-18';
  const rddFormatted = formatDotDate(rawRdd);

  // Logo sizing: generous for standard A4, and now prominent & clear for continuous form bagi dua (5.5")
  const logoScale = (companySettings.logoScale ? Number(companySettings.logoScale) : 100) / 100;
  const logoHeight = isHalf
    ? Math.round(75 * Math.max(logoScale, 1))
    : Math.round(115 * logoScale);
  const logoMaxWidth = isHalf
    ? Math.round(240 * Math.max(logoScale, 1))
    : Math.round(340 * logoScale);

  return (
    <div
      className={`w-full flex-1 flex flex-col justify-between h-full min-h-full bg-white text-black font-sans ${
        isHalf ? 'text-[8pt] leading-tight' : 'text-[10pt] sm:text-[10.5pt] leading-normal'
      } select-text`}
      style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
    >
      {/* ========================================================================= */}
      {/* TOP SECTION: HEADER, RECIPIENT/SHIP-TO, AND ITEMS TABLE                   */}
      {/* ========================================================================= */}
      <div className="flex-1 flex flex-col">
        {/* ========================================================================= */}
        {/* 1. TOP HEADER: LOGO & COMPANY INFO (LEFT) + TITLE & DOC METADATA (RIGHT)  */}
        {/* ========================================================================= */}
        <div className="flex items-start justify-between gap-2">
          {/* Left: Logo & Company Identity */}
          <div className={`flex flex-col items-start ${isHalf ? 'max-w-[50%]' : 'max-w-[54%]'}`}>
            <div className={`flex items-center gap-2 ${isHalf ? 'mb-1' : 'mb-1.5'}`}>
              <AMSLogo
                size="custom"
                height={logoHeight}
                maxWidth={logoMaxWidth}
                showText={true}
                className="items-start"
              />
            </div>
            <div className="mt-0.5">
              <div className={`font-bold ${isHalf ? 'text-[9pt]' : 'text-[11pt]'} text-black leading-tight tracking-tight`}>
                {companySettings.namaPerusahaan || 'PT Aneka Mitra Sejahtera'}
              </div>
              <div className={`italic ${isHalf ? 'text-[7pt]' : 'text-[8.5pt]'} text-black leading-tight mt-0.5`}>
                {companySettings.alamat || 'Jl.Mangga 1 No. 18'}
              </div>
              <div className={`font-bold italic ${isHalf ? 'text-[7pt]' : 'text-[8.5pt]'} text-black leading-tight`}>
                {companySettings.kota || 'Tangerang Selatan'}
              </div>
            </div>
          </div>

          {/* Right: Big Display Title + Purchase Order Meta */}
          <div className="flex flex-col items-end text-right shrink-0">
            <h1
              className={`font-black uppercase tracking-wider text-black ${
                isHalf ? 'text-base mb-0.5' : 'text-xl sm:text-2xl mb-1'
              }`}
              style={{ letterSpacing: '0.04em' }}
            >
              PURCHASE ORDER
            </h1>

            {/* Key-Value Meta Box with Aligned Colons */}
            <table className={`text-black ${isHalf ? 'text-[7.5pt]' : 'text-[9.5pt]'}`}>
              <tbody>
                <tr>
                  <td className="text-left font-normal pr-2 py-0">No. Purchase</td>
                  <td className="px-1 text-center font-bold py-0">:</td>
                  <td className="text-left font-bold pl-1 font-mono tracking-tight py-0">{docNumber}</td>
                </tr>
                <tr>
                  <td className="text-left font-normal pr-2 py-0">Date</td>
                  <td className="px-1 text-center font-bold py-0">:</td>
                  <td className="text-left font-normal pl-1 py-0">{docDateFormatted}</td>
                </tr>
                <tr>
                  <td className="text-left font-normal pr-2 py-0">TOP</td>
                  <td className="px-1 text-center font-bold py-0">:</td>
                  <td className="text-left font-normal pl-1 py-0">{topText}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. DOUBLE DIVIDER LINE (Matches the ================== border in image)  */}
        {/* ========================================================================= */}
        <div className={`border-t-2 border-b border-black ${isHalf ? 'h-0.5 my-1' : 'h-0.5 my-2'}`} />

        {/* ========================================================================= */}
        {/* 3. RECIPIENT (VENDOR / CUSTOMER) & SHIP TO SECTION                        */}
        {/* ========================================================================= */}
        <div className={`grid grid-cols-2 gap-3 ${isHalf ? 'mb-1.5 text-[7.5pt]' : 'mb-2.5 text-[9.5pt]'}`}>
          {/* Left Column: Vendor / Customer Details */}
          <div className="flex">
            <div className={`${isHalf ? 'w-16' : 'w-20'} shrink-0 font-normal`}>
              {partyType} :
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold uppercase text-black truncate leading-tight">{partyName}</div>
              <div className="text-black leading-tight">{partyAddress}</div>
              <div className="text-black leading-tight">{partyCity}</div>
              {partyContact && (
                <div className="text-black mt-0.5">
                  Up. {partyContact}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Manual Ship To Address (only shown if entered manually) */}
          {manualShipTo && (
            <div className="flex justify-end">
              <div className="flex">
                <div className={`${isHalf ? 'w-16' : 'w-20'} shrink-0 font-bold italic text-black`}>
                  Ship to :
                </div>
                <div className="flex-1 text-black leading-tight whitespace-pre-line">
                  {manualShipTo}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* 4. ITEMS TABLE (Exact columns: QTY | DESKRIPSI | HARGA | NOMINAL | KET | RDD) */}
        {/* ========================================================================= */}
        <table className="w-full border-collapse border border-black text-black table-fixed">
          <thead>
            <tr className="border-b border-black text-center font-bold bg-white">
              <th className={`border-r border-black font-bold text-center ${isHalf ? 'p-0.5 text-[7.5pt] w-[11%]' : 'py-1 px-1 text-[9pt] w-[10%]'}`}>
                QTY (pcs)
              </th>
              <th className={`border-r border-black font-bold text-center ${isHalf ? 'p-0.5 text-[7.5pt] w-[35%]' : 'py-1 px-1.5 text-[9pt] w-[34%]'}`}>
                DESKRIPSI
              </th>
              <th className={`border-r border-black font-bold text-center ${isHalf ? 'p-0.5 text-[7.5pt] w-[13%]' : 'py-1 px-1 text-[9pt] w-[13%]'}`}>
                HARGA
              </th>
              <th className={`border-r border-black font-bold text-center ${isHalf ? 'p-0.5 text-[7.5pt] w-[15%]' : 'py-1 px-1 text-[9pt] w-[16%]'}`}>
                NOMINAL
              </th>
              <th className={`border-r border-black font-bold text-center ${isHalf ? 'p-0.5 text-[7.5pt] w-[16%]' : 'py-1 px-1 text-[9pt] w-[17%]'}`}>
                KETERANGAN
              </th>
              <th className={`font-bold text-center ${isHalf ? 'p-0.5 text-[7.5pt] w-[10%]' : 'py-1 px-1 text-[9pt] w-[10%]'}`}>
                RDD
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => {
              const unitPrice = (it as any).hargaBeli ?? (it as any).harga ?? 0;
              const qty = it.qty ?? 0;
              const lineTotal = it.jumlah ?? (qty * unitPrice);
              const lineKeterangan = it.keterangan || '-';

              // Parse specs if available into multiple lines
              const specs = it.spesifikasi ? it.spesifikasi.split('|').map(s => s.trim()) : [];

              return (
                <tr key={it.id || idx} className="border-b border-black align-top">
                  {/* QTY */}
                  <td className={`border-r border-black text-center font-normal ${isHalf ? 'p-0.5 text-[7.5pt]' : 'py-1 px-1 text-[9pt]'}`}>
                    {qty.toLocaleString('id-ID')}
                  </td>

                  {/* DESKRIPSI (Name + Dimensions + Material Specs) */}
                  <td className={`border-r border-black text-left break-words ${isHalf ? 'p-0.5 text-[7.5pt]' : 'py-1 px-1.5 text-[9pt]'}`}>
                    <div className="font-bold text-black leading-tight">{it.namaBarang}</div>
                    {specs.length > 0 ? (
                      specs.map((specLine, sIdx) => (
                        <div key={sIdx} className={`text-black ${isHalf ? 'text-[6.5pt]' : 'text-[8.5pt]'} leading-tight`}>
                          {specLine}
                        </div>
                      ))
                    ) : it.spesifikasi ? (
                      <div className={`text-black ${isHalf ? 'text-[6.5pt]' : 'text-[8.5pt]'} leading-tight`}>
                        {it.spesifikasi}
                      </div>
                    ) : null}
                  </td>

                  {/* HARGA */}
                  <td className={`border-r border-black text-right font-normal ${isHalf ? 'p-0.5 text-[7.5pt]' : 'py-1 px-1.5 text-[9pt]'}`}>
                    {unitPrice.toLocaleString('id-ID')}
                  </td>

                  {/* NOMINAL */}
                  <td className={`border-r border-black text-right font-normal ${isHalf ? 'p-0.5 text-[7.5pt]' : 'py-1 px-1.5 text-[9pt]'}`}>
                    {lineTotal.toLocaleString('id-ID')}
                  </td>

                  {/* KETERANGAN */}
                  <td className={`border-r border-black text-center break-words ${isHalf ? 'p-0.5 text-[7.5pt]' : 'py-1 px-1 text-[8.5pt]'}`}>
                    {lineKeterangan}
                  </td>

                  {/* RDD */}
                  <td className={`text-center font-normal ${isHalf ? 'p-0.5 text-[7.5pt]' : 'py-1 px-1 text-[9pt]'}`}>
                    {rddFormatted}
                  </td>
                </tr>
              );
            })}

            {/* ========================================================================= */}
            {/* TABLE FOOTER / SUMMARY: RED WARNING ON LEFT, PPN & TOTAL ON RIGHT         */}
            {/* ========================================================================= */}
            {/* PPN Row */}
            <tr className="border-b border-black">
              {/* Red alert message spanning the left columns */}
              <td colSpan={2} rowSpan={2} className={`border-r border-black align-middle ${isHalf ? 'p-0.5' : 'py-1 px-2'}`}>
                <div className={`text-red-600 italic font-semibold leading-tight ${isHalf ? 'text-[6.5pt]' : 'text-[8.5pt]'}`}>
                  <div>Konfirmasi terlebih dulu</div>
                  <div>sebelum kirim barang</div>
                </div>
              </td>

              {/* PPN Label & Value */}
              <td colSpan={2} className={`border-r border-black text-right font-normal ${isHalf ? 'p-0.5 px-1 text-[7.5pt]' : 'py-1 px-2 text-[9pt]'}`}>
                PPN {ppnPercent}%
              </td>
              <td colSpan={2} className={`text-right font-normal ${isHalf ? 'p-0.5 px-1 text-[7.5pt]' : 'py-1 px-2 text-[9pt]'}`}>
                {ppnNominal.toLocaleString('id-ID')}
              </td>
            </tr>

            {/* TOTAL Row */}
            <tr>
              <td colSpan={2} className={`border-r border-black text-right font-bold ${isHalf ? 'p-0.5 px-1 text-[7.5pt]' : 'py-1 px-2 text-[9.5pt]'}`}>
                TOTAL
              </td>
              <td colSpan={2} className={`text-right font-bold ${isHalf ? 'p-0.5 px-1 text-[7.5pt]' : 'py-1 px-2 text-[9.5pt]'}`}>
                {grandTotal.toLocaleString('id-ID')}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ========================================================================= */}
      {/* BOTTOM SECTION: KETENTUAN & SIGNATURES (ANCHORED TO THE BOTTOM OF PAGE)   */}
      {/* ========================================================================= */}
      <div className={`${isHalf ? 'mt-auto pt-1.5' : 'mt-auto pt-3 sm:pt-4'} avoid-break break-inside-avoid`}>
        {(pov?.catatan || poc?.catatan) && (
          <div className={`mb-2 ${isHalf ? 'text-[7pt]' : 'text-[8.5pt] sm:text-[9pt]'} text-black`}>
            <span className="font-bold italic">Keterangan : </span>
            <span className="whitespace-pre-line">{pov?.catatan || poc?.catatan}</span>
          </div>
        )}
        {/* ========================================================================= */}
        {/* 5. KETENTUAN (TERMS & CONDITIONS)                                         */}
        {/* ========================================================================= */}
        <div className={`${isHalf ? 'text-[6.5pt] leading-tight' : 'text-[8.5pt] sm:text-[9pt] leading-tight'}`}>
          <div className="font-bold italic mb-0.5 text-black">
            KETENTUAN :
          </div>
          <ol className="list-none space-y-0.5 text-black leading-tight">
            <li className="flex gap-1.5">
              <span className="w-2.5 shrink-0 font-normal">1</span>
              <span>Pengiriman barang harus melampirkan copy PO</span>
            </li>
            <li className="flex gap-1.5">
              <span className="w-2.5 shrink-0 font-normal">2</span>
              <span>Penerimaan barang Senin - Jum'at (09.00 - 15.00 WIB)</span>
            </li>
            <li className="flex gap-1.5">
              <span className="w-2.5 shrink-0 font-normal">3</span>
              <span>Wajib bawa kenek utk bantu bongkar barang, tanpa kenek barang akan di tolak</span>
            </li>
            <li className="flex gap-1.5">
              <span className="w-2.5 shrink-0 font-normal">4</span>
              <span>Pengiriman wajib lengkap APD</span>
            </li>
            <li className="flex gap-1.5">
              <span className="w-2.5 shrink-0 font-normal">5</span>
              <span>Barang tidak sesuai spec dan ukuran akan di kembalikan</span>
            </li>
          </ol>
        </div>

        {/* ========================================================================= */}
        {/* 6. SIGNATURE BLOCK (AUTHORIZED BY & APPROVED BY)                          */}
        {/* ========================================================================= */}
        <div className={`grid grid-cols-2 gap-4 sm:gap-8 ${isHalf ? 'mt-1.5 text-[7.5pt]' : 'mt-3 sm:mt-4 text-[9pt]'}`}>
          {/* Left: Authorized By */}
          <div className="flex flex-col items-start pl-2 sm:pl-4">
            <div className="font-semibold text-black mb-0.5">authorized by</div>
            
            {/* Blank space with clean signature line for manual signing */}
            <div className={`${isHalf ? 'h-10 sm:h-12 w-36 my-0.5' : 'h-14 sm:h-16 w-40 my-0.5'} flex items-end justify-start`}>
              <div className="w-32 sm:w-36 border-b border-black"></div>
            </div>

            <div className={`text-black leading-tight ${isHalf ? 'text-[7.5pt]' : 'text-[8.5pt] sm:text-[9pt]'} mt-0.5`}>
              Purchasing
            </div>
          </div>

          {/* Right: Approved By */}
          <div className="flex flex-col items-start pl-6 sm:pl-16">
            <div className="font-semibold text-black mb-0.5">approved by</div>

            {/* Blank space with clean signature line for manual signing */}
            <div className={`${isHalf ? 'h-10 sm:h-12 w-36 my-0.5' : 'h-14 sm:h-16 w-40 my-0.5'} flex items-end justify-start`}>
              <div className="w-32 sm:w-36 border-b border-black"></div>
            </div>

            <div className={`text-black leading-tight ${isHalf ? 'text-[7.5pt]' : 'text-[8.5pt] sm:text-[9pt]'} mt-0.5`}>
              Head of Operation
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
