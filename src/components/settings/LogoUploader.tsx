import React, { useState, useRef } from 'react';
import { AMSLogo } from '../common/AMSLogo';
import {
  Upload,
  RotateCcw,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  FileText,
  Link as LinkIcon,
  Sparkles,
} from 'lucide-react';

interface LogoUploaderProps {
  currentLogoUrl?: string;
  logoScale?: number;
  companyName: string;
  tagline?: string;
  alamat?: string;
  telepon?: string;
  email?: string;
  onLogoChange: (newLogoUrl: string) => void;
  onLogoScaleChange?: (newScale: number) => void;
}

export const LogoUploader: React.FC<LogoUploaderProps> = ({
  currentLogoUrl = '/logo-ams.svg',
  logoScale = 100,
  companyName,
  tagline,
  alamat,
  telepon,
  email,
  onLogoChange,
  onLogoScaleChange,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [customUrl, setCustomUrl] = useState('');
  const [previewTab, setPreviewTab] = useState<'box' | 'kop'>('box');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isCustomLogo = currentLogoUrl && currentLogoUrl !== '/logo-ams.svg';

  // Process and compress image file to data URL
  const processFile = (file: File) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setErrorMessage('Format file tidak didukung. Harap unggah file gambar PNG, JPG, WebP, atau SVG.');
      return;
    }

    // If file is SVG or under 1.8MB, read directly at 100% full original resolution
    if (file.type === 'image/svg+xml' || file.size <= 1.8 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          onLogoChange(result);
          setSuccessMessage('Logo kualitas tinggi (100% resolusi asli tanpa kompresi) berhasil dimuat! Tampilan di dokumen transaksi kini lebih besar dan tajam.');
        }
      };
      reader.onerror = () => {
        setErrorMessage('Gagal membaca file gambar.');
      };
      reader.readAsDataURL(file);
      return;
    }

    // For very large images (> 1.8MB), resize down to 1600px with high smoothing to save storage while keeping ultra-sharp print quality
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1600; // 1600px ensures crystal clear DPI on A4 print and PDF
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          onLogoChange(e.target?.result as string);
          setSuccessMessage('Logo baru berhasil dimuat!');
          return;
        }

        // Draw with high smoothing quality preserving clean transparency
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Keep as high quality PNG for clean transparency and crisp edges
        const optimizedDataUrl = canvas.toDataURL('image/png');
        onLogoChange(optimizedDataUrl);
        setSuccessMessage(`Logo berhasil dioptimalkan resolusi tinggi (${width}x${height}px) dan tajam! Klik "Simpan Perubahan Pengaturan" di bawah.`);
      };
      img.onerror = () => {
        setErrorMessage('Gagal memproses file gambar. File mungkin rusak.');
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = () => {
      setErrorMessage('Gagal membaca file gambar.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleResetToDefault = () => {
    onLogoChange('/logo-ams.svg');
    setSuccessMessage('Logo telah dikembalikan ke Logo Bawaan PT AMS.');
    setErrorMessage(null);
  };

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    onLogoChange(customUrl.trim());
    setSuccessMessage('Tautan logo berhasil diterapkan! Klik "Simpan Perubahan Pengaturan" di bawah.');
    setCustomUrl('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              Branding & Identitas Visual
            </span>
            <span className="text-xs text-slate-400">
              {isCustomLogo ? 'Menggunakan Logo Kustom' : 'Menggunakan Logo Default AMS'}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1">
            Logo Resmi Perusahaan
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Logo ini akan otomatis tampil pada <strong>Sidebar Aplikasi</strong>, <strong>Halaman Login</strong>, serta seluruh <strong>Kop Surat Dokumen Cetak & Ekspor PDF</strong> (PO Customer, PO Vendor, Surat Jalan, TTB, dan Invoice).
          </p>
        </div>

        {/* Action button to reset */}
        {isCustomLogo && (
          <button
            type="button"
            onClick={handleResetToDefault}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-center"
            title="Kembalikan logo ke logo bawaan PT Aneka Mitra Sejahtera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset ke Logo Bawaan</span>
          </button>
        )}
      </div>

      {/* Notifications */}
      {errorMessage && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Grid: Left is Uploader, Right is Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Upload Zone (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
            className="hidden"
          />

          {/* Drag and Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 ${
              isDragging
                ? 'border-blue-500 bg-blue-50/80 scale-[1.01]'
                : 'border-slate-300 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/30'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-slate-200 flex items-center justify-center mx-auto mb-3 text-blue-600">
              <Upload className="w-6 h-6" />
            </div>
            <p className="text-xs font-extrabold text-slate-800">
              Klik untuk Memilih File atau Tarik & Lepas Gambar ke Sini
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Mendukung format PNG (direkomendasikan dengan latar transparan), JPG, WebP, atau SVG.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Pilih Gambar dari Komputer / HP</span>
            </div>
          </div>

          {/* Alternative: URL input toggle */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="text-xs text-blue-600 hover:text-blue-800 font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <LinkIcon className="w-3 h-3" />
              <span>{showUrlInput ? 'Sembunyikan opsi tautan URL' : 'Atau gunakan tautan URL gambar eksternal'}</span>
            </button>

            {showUrlInput && (
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="url"
                  placeholder="https://example.com/logo-perusahaan.png"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleApplyCustomUrl}
                  disabled={!customUrl.trim()}
                  className="px-3 py-2 bg-slate-800 hover:bg-slate-900 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
                >
                  Terapkan URL
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Previews (5 cols) */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                Pratinjau Tampilan Logo
              </span>

              {/* Preview Mode Switch */}
              <div className="flex bg-slate-200/80 p-0.5 rounded-lg text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewTab('box')}
                  className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                    previewTab === 'box'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Logo
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('kop')}
                  className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                    previewTab === 'kop'
                      ? 'bg-white text-blue-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Kop Surat
                </button>
              </div>
            </div>

            {previewTab === 'box' ? (
              /* Logo Box Preview with checkerboard for transparency */
              <div className="rounded-xl border border-slate-300 bg-white p-4 flex flex-col items-center justify-center min-h-[160px] relative overflow-hidden">
                {/* Checkerboard background pattern for checking transparency */}
                <div
                  className="absolute inset-0 opacity-15"
                  style={{
                    backgroundImage: `radial-gradient(#64748b 1px, transparent 1px)`,
                    backgroundSize: '12px 12px',
                  }}
                />

                <div className="relative z-10 flex items-center justify-center p-2">
                  <AMSLogo
                    src={currentLogoUrl}
                    size="custom"
                    height={Math.round(90 * (logoScale / 100))}
                    maxWidth={Math.round(260 * (logoScale / 100))}
                    showText={true}
                  />
                </div>

                <div className="relative z-10 mt-2 text-center">
                  <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                    {isCustomLogo ? 'Logo Kustom Siap Digunakan' : 'Logo Bawaan PT AMS'} • Skala {logoScale}%
                  </span>
                </div>
              </div>
            ) : (
              /* Mini Letterhead Kop Surat Preview */
              <div className="rounded-xl border border-slate-300 bg-white p-3.5 min-h-[160px] flex flex-col justify-center text-slate-800">
                <div className="flex items-center gap-3">
                  <div className="shrink-0 flex items-center justify-center">
                    <AMSLogo
                      src={currentLogoUrl}
                      size="custom"
                      height={Math.round(68 * (logoScale / 100))}
                      maxWidth={Math.round(200 * (logoScale / 100))}
                      showText={true}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="font-extrabold text-[11px] text-slate-900 tracking-tight truncate">
                      {companyName || 'PT ANEKA MITRA SEJAHTERA'}
                    </div>
                    {tagline && (
                      <div className="text-[8.5px] font-bold text-slate-600 tracking-wider truncate uppercase">
                        {tagline}
                      </div>
                    )}
                    <div className="text-[8px] text-slate-500 truncate mt-0.5">
                      {alamat || 'Jl. Mangga 1 No. 18 Pondok Benda'}
                    </div>
                    <div className="text-[7.5px] text-slate-400 truncate">
                      Telp: {telepon || '08811680043'} • Email: {email || 'ptanekamitras@gmail.com'}
                    </div>
                  </div>
                </div>
                {/* Double bottom line standard in Indonesian official kop surat */}
                <div className="mt-2.5 border-b-2 border-slate-800 border-double pt-0.5" />
                <div className="text-center text-[7.5px] text-slate-400 mt-1 italic">
                  *Simulasi tampilan Kop Surat pada Purchase Order, Invoice, dan Surat Jalan ({logoScale}%)
                </div>
              </div>
            )}

            {/* Logo Scale Controls */}
            {onLogoScaleChange && (
              <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700">Pilihan Ukuran Logo di Dokumen:</span>
                  <span className="text-xs font-extrabold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                    {logoScale}%
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { label: 'Standar (100%)', value: 100 },
                    { label: 'Sedang (125%)', value: 125 },
                    { label: 'Besar (150%)', value: 150 },
                    { label: 'Ekstra Besar (180%)', value: 180 },
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => onLogoScaleChange(preset.value)}
                      className={`px-2 py-1.5 rounded-lg text-xs font-bold transition-all border text-center ${
                        logoScale === preset.value
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>Jangan lupa klik <strong>"Simpan Perubahan Pengaturan"</strong> di bawah setelah memilih logo.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
