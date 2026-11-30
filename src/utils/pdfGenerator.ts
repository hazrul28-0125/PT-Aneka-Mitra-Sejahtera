import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

export interface PDFExportOptions {
  filename?: string;
  orientation?: 'portrait' | 'landscape';
  format?: 'a4' | 'letter' | [number, number];
  isContinuousForm?: boolean;
  continuousFormSize?: 'full' | 'half'; // 'full' = 9.5x11 inch (241.3x279.4mm), 'half' = 9.5x5.5 inch (241.3x139.7mm)
  quality?: number;
}

/**
 * Exports a DOM element directly into a clean PDF file using browser-native
 * SVG foreignObject rasterization (supporting Tailwind v4 and high-DPI output).
 */
export async function exportElementToPDF(
  elementIdOrElement: string | HTMLElement,
  options: PDFExportOptions = {}
): Promise<boolean> {
  try {
    const element =
      typeof elementIdOrElement === 'string'
        ? document.getElementById(elementIdOrElement)
        : elementIdOrElement;

    if (!element) {
      console.error('Element to export as PDF not found:', elementIdOrElement);
      return false;
    }

    const {
      filename = `Dokumen_${new Date().toISOString().split('T')[0]}.pdf`,
      orientation = 'portrait',
      isContinuousForm = false,
      continuousFormSize = 'full',
    } = options;

    // Standard pixel dimensions at 96 DPI (1mm = 96 / 25.4 = 3.779527559 px):
    // A4 Portrait (210mm x 297mm): 794px x 1123px
    // A4 Landscape (297mm x 210mm): 1123px x 794px
    // Continuous Full (241.3mm x 279.4mm): 912px x 1056px
    // Continuous Half (241.3mm x 139.7mm): 912px x 528px
    let targetWidthPx = 794;
    let standardHeightPx = 1123;

    if (isContinuousForm) {
      targetWidthPx = 912;
      standardHeightPx = continuousFormSize === 'half' ? 528 : 1056;
    } else {
      if (orientation === 'landscape') {
        targetWidthPx = 1123;
        standardHeightPx = 794;
      } else {
        targetWidthPx = 794;
        standardHeightPx = 1123;
      }
    }

    const actualContentHeight = Math.max(element.scrollHeight || 0, element.offsetHeight || 0, element.clientHeight || 0);
    const captureHeightPx = Math.max(standardHeightPx, actualContentHeight);

    // Use html-to-image with high pixelRatio for crisp print text
    // Note: skipFonts: true and fontEmbedCSS: '' prevent reading cross-origin stylesheets (e.g. Google Fonts)
    // which throws DOMException: Failed to read the 'cssRules' property from 'CSSStyleSheet': Cannot access rules
    // Also explicitly force zero margins and exact paper width to eliminate any centering/modal offsets
    const dataUrl = await toPng(element, {
      width: targetWidthPx,
      height: captureHeightPx,
      canvasWidth: targetWidthPx,
      canvasHeight: captureHeightPx,
      quality: 0.99,
      pixelRatio: 2.5, // High resolution for crisp dot-matrix and corporate font rendering
      backgroundColor: '#ffffff',
      cacheBust: true,
      skipFonts: true,
      fontEmbedCSS: '',
      style: {
        margin: '0',
        marginLeft: '0',
        marginRight: '0',
        marginTop: '0',
        marginBottom: '0',
        transform: 'none',
        boxShadow: 'none',
        border: 'none',
        width: `${targetWidthPx}px`,
        maxWidth: `${targetWidthPx}px`,
        minWidth: `${targetWidthPx}px`,
      },
      filter: (node: Node) => {
        if (node instanceof HTMLElement && node.classList.contains('no-print')) {
          return false;
        }
        return true;
      },
    });

    // Exact standard dimensions in mm:
    // Continuous Form Full (9.5" x 11"): 241.3mm x 279.4mm
    // Continuous Form Half (9.5" x 5.5"): 241.3mm x 139.7mm (Bagi 2 standard Surat Jalan & Faktur)
    // A4: 210mm x 297mm
    let pdfWidth = 210;
    let pdfHeight = 297;
    let pdfFormat: [number, number] | string = 'a4';

    if (isContinuousForm) {
      if (continuousFormSize === 'half') {
        pdfWidth = 241.3;
        pdfHeight = 139.7;
        pdfFormat = [241.3, 139.7];
      } else {
        pdfWidth = 241.3;
        pdfHeight = 279.4;
        pdfFormat = [241.3, 279.4];
      }
    } else {
      pdfWidth = orientation === 'portrait' ? 210 : 297;
      pdfHeight = orientation === 'portrait' ? 297 : 210;
      pdfFormat = options.format || 'a4';
    }

    const pdf = new jsPDF({
      orientation: orientation || 'portrait',
      unit: 'mm',
      format: pdfFormat,
      compress: true,
    });

    // Calculate dimensions
    const img = new Image();
    img.src = dataUrl;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Gagal memuat render canvas gambar'));
    });

    let imgWidth = pdfWidth;
    let imgHeight = (img.height * pdfWidth) / img.width;

    // Smart single-page fit: If content is close to 1 page (up to 15% overflow due to font/padding clearance),
    // fit perfectly on exactly 1 page so terms & signatures stay anchored in page 1
    if (imgHeight <= pdfHeight * 1.15) {
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    } else {
      let heightLeft = imgHeight;
      let position = 0;

      // Add first page
      pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;

      // Multi-page handling if content significantly exceeds one page (> 20mm)
      while (heightLeft > 20) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(dataUrl, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pdfHeight;
      }
    }

    const cleanFilename = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
    pdf.save(cleanFilename);
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    try {
      window.print();
    } catch {
      // ignore
    }
    return false;
  }
}

/**
 * Dedicated clean printing utility that handles iframe contexts,
 * ensures Kop Surat and Continuous Form layout print crisply without cutting off.
 */
export function printElement(
  elementIdOrElement: string | HTMLElement,
  title?: string,
  isContinuousForm: boolean = false,
  continuousFormSize: 'full' | 'half' = 'half',
  topMarginMm: number = 6,
  sideMarginMm: number = 12
): void {
  const element =
    typeof elementIdOrElement === 'string'
      ? document.getElementById(elementIdOrElement)
      : elementIdOrElement;

  if (!element) {
    window.print();
    return;
  }

  // Create isolated invisible iframe to prevent UI pollution and guarantee print dialog popup
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) {
    window.print();
    return;
  }

  // Copy all style definitions from head
  let stylesHtml = '';
  document.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
    stylesHtml += node.outerHTML;
  });

  const pageCss = isContinuousForm
    ? continuousFormSize === 'half'
      ? `@page { size: portrait; margin: ${topMarginMm}mm ${sideMarginMm}mm 3mm ${sideMarginMm}mm; }`
      : `@page { size: portrait; margin: ${topMarginMm}mm ${sideMarginMm}mm 4mm ${sideMarginMm}mm; }`
    : `@page { size: A4 portrait; margin: ${topMarginMm}mm ${sideMarginMm}mm 6mm ${sideMarginMm}mm; }`;

  doc.open();
  doc.write(`
    <!DOCTYPE html>
    <html lang="id">
      <head>
        <title>${title || 'Cetak Dokumen PT AMS'}</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        ${stylesHtml}
        <style>
          ${pageCss}
          *, *::before, *::after {
            box-sizing: border-box !important;
          }
          html, body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            font-family: Arial, 'Segoe UI', 'Helvetica Neue', system-ui, sans-serif !important;
            font-size: ${isContinuousForm && continuousFormSize === 'half' ? '9pt' : '10pt'} !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            width: 100% !important;
            height: auto !important;
            max-height: 100% !important;
            overflow: hidden !important;
          }
          #print-isolated-container {
            width: 100% !important;
            max-width: 100% !important;
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            page-break-after: avoid !important;
            break-after: avoid !important;
          }
          #document-print-canvas {
            width: 100% !important;
            max-width: 100% !important;
            min-height: auto !important;
            height: auto !important;
            box-shadow: none !important;
            border: none !important;
            border-radius: 0 !important;
            padding: 0 !important;
            margin: 0 auto !important;
            font-family: Arial, 'Segoe UI', 'Helvetica Neue', system-ui, sans-serif !important;
            font-size: ${isContinuousForm && continuousFormSize === 'half' ? '9pt' : '10pt'} !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            break-after: avoid !important;
          }
          .continuous-content-inner {
            padding-left: 0 !important;
            padding-right: 0 !important;
            width: 100% !important;
          }
          /* All text sharp pitch black - no faint dithering */
          span, div, p, strong, th, td, h1, h2, h3, h4 {
            color: #000000 !important;
          }
          .avoid-break, .break-inside-avoid {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          .no-print, .tractor-feed-strip {
            display: none !important;
          }
        </style>
      </head>
      <body>
        <div id="print-isolated-container">
          ${element.outerHTML}
        </div>
      </body>
    </html>
  `);
  doc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (err) {
      console.warn('Iframe print failed, falling back to window.print():', err);
      window.print();
    } finally {
      setTimeout(() => {
        try {
          iframe.remove();
        } catch {
          // ignore
        }
      }, 1500);
    }
  }, 450);
}
