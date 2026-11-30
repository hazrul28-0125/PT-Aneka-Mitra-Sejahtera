import React, { useState, useRef, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { LoginView } from './components/auth/LoginView';

// Transaction Views & Modals
import { POCustomerView } from './components/transactions/POCustomerView';
import { POCustomerModal } from './components/transactions/POCustomerModal';
import { POVendorView } from './components/transactions/POVendorView';
import { POVendorModal } from './components/transactions/POVendorModal';
import { GoodsReceiptView } from './components/transactions/GoodsReceiptView';
import { GoodsReceiptModal } from './components/transactions/GoodsReceiptModal';
import { DeliveryNoteView } from './components/transactions/DeliveryNoteView';
import { DeliveryNoteModal } from './components/transactions/DeliveryNoteModal';
import { InvoiceView } from './components/transactions/InvoiceView';
import { InvoiceModal } from './components/transactions/InvoiceModal';

// Master Data Views
import {
  MasterBarangView,
  MasterCustomerView,
  MasterVendorView,
  MasterSatuanView,
  MasterDriverView,
  MasterKendaraanView,
} from './components/master/MasterDataViews';

// Inventory & Stock Views
import {
  StokBarangView,
  BarangMasukView,
  BarangKeluarView,
} from './components/inventory/InventoryViews';

// Reports & Audit Views
import { RiwayatView, LaporanView, SettingsView } from './components/reports/ReportViews';

// Chain & Print Modals
import { DocumentChainModal } from './components/chain/DocumentChainModal';
import { DocumentPrintModal } from './components/print/DocumentPrintModal';

import {
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Search,
  Building2,
  RefreshCw,
  Menu,
  Bell,
  User as UserIcon,
  Plus,
  LogOut,
  ChevronDown,
  Calendar,
} from 'lucide-react';

const MainLayout: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    poCustomers,
    deliveryNotes,
    resetToDefaultData,
    currentUser,
    users,
    loginAs,
    logout,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Modal states for manual creation / quick triggers
  const [isPOCModalOpen, setIsPOCModalOpen] = useState(false);
  const [isPOVModalOpen, setIsPOVModalOpen] = useState(false);
  const [isTTBModalOpen, setIsTTBModalOpen] = useState(false);
  const [isSJModalOpen, setIsSJModalOpen] = useState(false);
  const [isInvModalOpen, setIsInvModalOpen] = useState(false);

  // Selected prefill document IDs
  const [prefillPOCId, setPrefillPOCId] = useState<string | null>(null);
  const [prefillPOVId, setPrefillPOVId] = useState<string | null>(null);
  const [prefillSJId, setPrefillSJId] = useState<string | null>(null);

  // Live real-time current date & time
  const [currentDateTime, setCurrentDateTime] = useState<Date>(new Date());

  useEffect(() => {
    // Update every minute so the current date & time always stays accurate
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const formattedCurrentDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(currentDateTime);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setShowUserDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) {
    return <LoginView />;
  }

  const handleOpenNewPOV = (pocId?: string) => {
    setPrefillPOCId(pocId || null);
    setIsPOVModalOpen(true);
  };

  const handleOpenNewTTB = (povId?: string) => {
    setPrefillPOVId(povId || null);
    setIsTTBModalOpen(true);
  };

  const handleOpenNewSJ = (pocId?: string) => {
    setPrefillPOCId(pocId || null);
    setIsSJModalOpen(true);
  };

  const handleOpenNewInv = (sjId?: string) => {
    setPrefillSJId(sjId || null);
    setIsInvModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-[#1E293B] font-sans overflow-hidden">
      {/* SIDEBAR NAVIGATION */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64 overflow-y-auto">
        {/* CLEAN UTILITY TOP HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs no-print">
          <div className="flex items-center gap-3 sm:gap-4 flex-1 max-w-xl">
            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Clean Pill Search Bar */}
            <div className="bg-slate-100 hover:bg-slate-150 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-500/20 px-4 py-2 rounded-full flex items-center gap-2.5 text-sm text-slate-500 w-full max-w-md transition-all border border-transparent focus-within:border-slate-300">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nomor PO, customer, atau barang..."
                className="w-full bg-transparent border-none outline-none text-xs sm:text-sm text-slate-800 placeholder-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 text-sm">
            <div
              className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-xl text-slate-600 font-medium text-xs shadow-2xs"
              title="Tanggal Sistem Hari Ini"
            >
              <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span>{formattedCurrentDate}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (confirm('Muat ulang data contoh transaksi dan master data awal?')) {
                    resetToDefaultData();
                  }
                }}
                className="p-2 sm:px-3 sm:py-1.5 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Reset Sample Data"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <button
                onClick={() => setIsPOCModalOpen(true)}
                className="px-3 sm:px-4 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-full text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>PO Baru</span>
              </button>

              <div className="h-6 w-px bg-slate-200 hidden sm:block mx-1" />

              {/* ACTIVE USER PROFILE & DROPDOWN */}
              <div ref={userDropdownRef} className="relative">
                <button
                  onClick={() => setShowUserDropdown(!showUserDropdown)}
                  className="flex items-center gap-2.5 p-1 sm:p-1.5 hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer text-left"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {currentUser.initials}
                  </div>
                  <div className="hidden sm:block leading-tight text-left">
                    <span className="font-bold text-xs text-slate-900 block truncate max-w-[130px]">
                      {currentUser.nama}
                    </span>
                    <span className="text-[10px] text-blue-600 font-semibold block truncate max-w-[130px]">
                      {currentUser.roleLabel}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                </button>

                {/* Dropdown Menu */}
                {showUserDropdown && (
                  <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                          {currentUser.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {currentUser.nama}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono truncate">
                            {currentUser.email}
                          </div>
                          <div className="text-[10px] text-blue-600 font-bold mt-0.5">
                            {currentUser.jabatan}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Status Info */}
                    <div className="py-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Hak Akses:</span>
                        <span className="font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">Super Admin / Full Access</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Departemen:</span>
                        <span className="font-medium text-slate-700">{currentUser.departemen}</span>
                      </div>
                    </div>

                    {/* Logout Button */}
                    <div className="pt-2 border-t border-slate-100 mt-1">
                      <button
                        onClick={() => {
                          logout();
                          setShowUserDropdown(false);
                        }}
                        className="w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Keluar / Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* WORKSPACE VIEW ROUTER */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6">
          {currentView === 'dashboard' && (
            <DashboardView
              onOpenNewPOCModal={() => setIsPOCModalOpen(true)}
              onOpenNewPOVModal={() => setIsPOVModalOpen(true)}
              onOpenNewTTBModal={() => setIsTTBModalOpen(true)}
              onOpenNewSJModal={() => setIsSJModalOpen(true)}
              onOpenNewInvModal={() => setIsInvModalOpen(true)}
            />
          )}

          {/* Transaction Views */}
          {(currentView === 'po-customer' || currentView === 'tx_poc') && (
            <POCustomerView
              onOpenNewPOCModal={() => setIsPOCModalOpen(true)}
              onOpenNewPOVFromPOC={(pocId) => handleOpenNewPOV(pocId)}
              onProceedToPOV={(pocId) => handleOpenNewPOV(pocId)}
              onOpenNewSJFromPOC={(pocId) => handleOpenNewSJ(pocId)}
              onProceedToSJ={(pocId) => handleOpenNewSJ(pocId)}
            />
          )}

          {(currentView === 'po-vendor' || currentView === 'tx_pov') && (
            <POVendorView
              onOpenNewPOVModal={() => setIsPOVModalOpen(true)}
              onOpenNewTTBFromPOV={(povId) => handleOpenNewTTB(povId)}
              onProceedToTTB={(povId) => handleOpenNewTTB(povId)}
            />
          )}

          {(currentView === 'tanda-terima' || currentView === 'tx_ttb') && (
            <GoodsReceiptView
              onOpenNewTTBModal={() => setIsTTBModalOpen(true)}
              onOpenNewSJFromPOC={(pocId) => handleOpenNewSJ(pocId)}
              onProceedToSJ={(pocId) => handleOpenNewSJ(pocId)}
            />
          )}

          {(currentView === 'surat-jalan' || currentView === 'tx_sj') && (
            <DeliveryNoteView
              onOpenNewSJModal={() => setIsSJModalOpen(true)}
              onOpenNewInvFromSJ={(sjId) => handleOpenNewInv(sjId)}
              onProceedToInvoice={(sjId) => handleOpenNewInv(sjId)}
            />
          )}

          {(currentView === 'invoice' || currentView === 'tx_inv') && (
            <InvoiceView onOpenNewInvModal={() => setIsInvModalOpen(true)} />
          )}

          {/* Master Data Views */}
          {(currentView === 'master-barang' || currentView === 'master_barang') && <MasterBarangView />}
          {(currentView === 'master-customer' || currentView === 'master_customer') && <MasterCustomerView />}
          {(currentView === 'master-vendor' || currentView === 'master_vendor') && <MasterVendorView />}
          {(currentView === 'master-satuan' || currentView === 'master_satuan') && <MasterSatuanView />}
          {(currentView === 'master-driver' || currentView === 'master_driver') && <MasterDriverView />}
          {(currentView === 'master-kendaraan' || currentView === 'master_kendaraan') && <MasterKendaraanView />}

          {/* Inventory Views */}
          {(currentView === 'stok-barang' || currentView === 'inv_stok') && <StokBarangView />}
          {(currentView === 'barang-masuk' || currentView === 'inv_masuk') && <BarangMasukView />}
          {(currentView === 'barang-keluar' || currentView === 'inv_keluar') && <BarangKeluarView />}

          {/* History Views */}
          {(currentView === 'riwayat-po' || currentView === 'hist_po') && <RiwayatView activeTabDefault="po" />}
          {(currentView === 'riwayat-penerimaan' || currentView === 'hist_penerimaan') && <RiwayatView activeTabDefault="terima" />}
          {(currentView === 'riwayat-pengiriman' || currentView === 'hist_pengiriman') && <RiwayatView activeTabDefault="kirim" />}
          {(currentView === 'riwayat-invoice' || currentView === 'hist_invoice') && <RiwayatView activeTabDefault="inv" />}

          {/* Reports */}
          {(currentView === 'laporan-stok' || currentView === 'rep_stok') && <LaporanView reportType="stok" />}
          {(currentView === 'laporan-pengiriman' || currentView === 'rep_pengiriman') && <LaporanView reportType="pengiriman" />}
          {(currentView === 'laporan-pembelian' || currentView === 'rep_pembelian') && <LaporanView reportType="pembelian" />}
          {(currentView === 'laporan-penjualan' || currentView === 'rep_penjualan') && <LaporanView reportType="penjualan" />}

          {/* Settings */}
          {(currentView === 'pengaturan' || currentView === 'settings') && <SettingsView />}
        </main>
      </div>

      {/* ALL MODALS */}
      <POCustomerModal
        isOpen={isPOCModalOpen}
        onClose={() => setIsPOCModalOpen(false)}
      />

      <POVendorModal
        isOpen={isPOVModalOpen}
        onClose={() => setIsPOVModalOpen(false)}
        prefillPOCustomerId={prefillPOCId}
      />

      <GoodsReceiptModal
        isOpen={isTTBModalOpen}
        onClose={() => setIsTTBModalOpen(false)}
        prefillPOVendorId={prefillPOVId}
      />

      <DeliveryNoteModal
        isOpen={isSJModalOpen}
        onClose={() => setIsSJModalOpen(false)}
        prefillPOCustomerId={prefillPOCId}
      />

      <InvoiceModal
        isOpen={isInvModalOpen}
        onClose={() => setIsInvModalOpen(false)}
        prefillDeliveryNoteId={prefillSJId}
      />

      {/* TRACEABILITY MODAL & PRINT PREVIEW MODAL */}
      <DocumentChainModal
        onOpenNewPOVFromPOC={(pocId) => handleOpenNewPOV(pocId)}
        onOpenNewTTBFromPOV={(povId) => handleOpenNewTTB(povId)}
        onOpenNewSJFromPOC={(pocId) => handleOpenNewSJ(pocId)}
        onOpenNewInvFromSJ={(sjId) => handleOpenNewInv(sjId)}
      />
      <DocumentPrintModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
