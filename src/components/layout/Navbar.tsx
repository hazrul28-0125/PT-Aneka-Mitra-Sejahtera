import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Plus,
  Bell,
  Building2,
  FileText,
  Truck,
  PackageCheck,
  Receipt,
  Layers,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
  LogOut,
  User,
  Shield,
  ChevronDown,
} from 'lucide-react';

interface NavbarProps {
  onOpenNewPOCModal: () => void;
  onOpenNewPOVModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenNewPOCModal, onOpenNewPOVModal }) => {
  const {
    companySettings,
    globalSearch,
    setSelectedDocForChain,
    setSelectedDocForPrint,
    setCurrentView,
    resetAllDataToDemo,
    activities,
    currentUser,
    users,
    loginAs,
    logout,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const searchResults = globalSearch(searchQuery);
  const hasResults =
    searchResults.poCustomers.length > 0 ||
    searchResults.poVendors.length > 0 ||
    searchResults.goodsReceipts.length > 0 ||
    searchResults.deliveryNotes.length > 0 ||
    searchResults.invoices.length > 0 ||
    searchResults.products.length > 0 ||
    searchResults.customers.length > 0;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8 py-3 no-print">
      <div className="flex items-center justify-between gap-4">
        {/* Global Search Bar */}
        <div ref={searchRef} className="relative flex-1 max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              id="global-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="🔍 Cari nomor PO, customer, barang, vendor, surat jalan, invoice..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-200 rounded-full w-4 h-4 flex items-center justify-center"
              >
                ×
              </button>
            )}
          </div>

          {/* Search Autocomplete Overlay */}
          {isSearchOpen && searchQuery.trim() !== '' && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 p-3 z-50 max-h-[75vh] overflow-y-auto">
              {!hasResults ? (
                <div className="p-6 text-center text-slate-500">
                  <p className="text-sm">Tidak ditemukan dokumen untuk kata kunci: <strong className="text-slate-800">"{searchQuery}"</strong></p>
                  <p className="text-xs text-slate-400 mt-1">Coba cari: PO-2026/08-00033, Cakrawala, Box Medium, atau SJ-AMS</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* PO Customer matches */}
                  {searchResults.poCustomers.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold tracking-wider uppercase text-blue-600 px-2.5 py-1 bg-blue-50 rounded-lg flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> PO Customer ({searchResults.poCustomers.length})
                      </div>
                      <div className="divide-y divide-slate-100 mt-1">
                        {searchResults.poCustomers.map((poc) => (
                          <div
                            key={poc.id}
                            className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between transition-colors"
                            onClick={() => {
                              setSelectedDocForChain({ type: 'poc', id: poc.id });
                              setIsSearchOpen(false);
                            }}
                          >
                            <div>
                              <div className="font-semibold text-sm text-slate-800 flex items-center gap-2">
                                <span>{poc.nomorReferensi || poc.nomorPO}</span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-medium">
                                  {poc.customerName}
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {poc.items.map((i) => `${i.qty.toLocaleString()} ${i.satuan} ${i.namaBarang}`).join(' • ')} | Total: Rp {poc.grandTotal.toLocaleString()}
                              </div>
                            </div>
                            <button className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg">
                              Lihat Rantai Dokumen <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PO Vendor matches */}
                  {searchResults.poVendors.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold tracking-wider uppercase text-emerald-600 px-2.5 py-1 bg-emerald-50 rounded-lg flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5" /> PO Vendor ({searchResults.poVendors.length})
                      </div>
                      <div className="divide-y divide-slate-100 mt-1">
                        {searchResults.poVendors.map((pov) => (
                          <div
                            key={pov.id}
                            className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between transition-colors"
                            onClick={() => {
                              setSelectedDocForChain({ type: 'pov', id: pov.id });
                              setIsSearchOpen(false);
                            }}
                          >
                            <div>
                              <div className="font-semibold text-sm text-slate-800 flex items-center gap-2">
                                <span>{pov.nomorPOVendor}</span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                                  {pov.vendorName}
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                Ref: {pov.poCustomerNomorRef || 'PO Customer'} • RDD: {pov.rdd}
                              </div>
                            </div>
                            <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md font-medium">
                              {pov.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TTB matches */}
                  {searchResults.goodsReceipts.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold tracking-wider uppercase text-amber-600 px-2.5 py-1 bg-amber-50 rounded-lg flex items-center gap-1.5">
                        <PackageCheck className="w-3.5 h-3.5" /> Tanda Terima Barang ({searchResults.goodsReceipts.length})
                      </div>
                      <div className="divide-y divide-slate-100 mt-1">
                        {searchResults.goodsReceipts.map((ttb) => (
                          <div
                            key={ttb.id}
                            className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between transition-colors"
                            onClick={() => {
                              setSelectedDocForChain({ type: 'ttb', id: ttb.id });
                              setIsSearchOpen(false);
                            }}
                          >
                            <div>
                              <div className="font-semibold text-sm text-slate-800 flex items-center gap-2">
                                <span>{ttb.nomorTTB}</span>
                                <span className="text-xs text-slate-500">PO: {ttb.nomorPOVendor}</span>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                Vendor: {ttb.vendorName} • {ttb.items.map((i) => `${i.qtyDiterima.toLocaleString()} ${i.satuan} (${i.kondisi})`).join(', ')}
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-md">
                              Stok Masuk ✓
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Delivery Note matches */}
                  {searchResults.deliveryNotes.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold tracking-wider uppercase text-indigo-600 px-2.5 py-1 bg-indigo-50 rounded-lg flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5" /> Surat Jalan ({searchResults.deliveryNotes.length})
                      </div>
                      <div className="divide-y divide-slate-100 mt-1">
                        {searchResults.deliveryNotes.map((sj) => (
                          <div
                            key={sj.id}
                            className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between transition-colors"
                            onClick={() => {
                              setSelectedDocForChain({ type: 'sj', id: sj.id });
                              setIsSearchOpen(false);
                            }}
                          >
                            <div>
                              <div className="font-semibold text-sm text-slate-800 flex items-center gap-2">
                                <span>{sj.nomorSuratJalan}</span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-medium">
                                  {sj.customerName}
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                Driver: {sj.namaDriver} ({sj.noPolisi}) • {sj.status}
                              </div>
                            </div>
                            <span className="text-xs font-medium text-indigo-600">Lihat Rantai →</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Invoice matches */}
                  {searchResults.invoices.length > 0 && (
                    <div>
                      <div className="text-[11px] font-bold tracking-wider uppercase text-violet-600 px-2.5 py-1 bg-violet-50 rounded-lg flex items-center gap-1.5">
                        <Receipt className="w-3.5 h-3.5" /> Invoice ({searchResults.invoices.length})
                      </div>
                      <div className="divide-y divide-slate-100 mt-1">
                        {searchResults.invoices.map((inv) => (
                          <div
                            key={inv.id}
                            className="p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center justify-between transition-colors"
                            onClick={() => {
                              setSelectedDocForChain({ type: 'inv', id: inv.id });
                              setIsSearchOpen(false);
                            }}
                          >
                            <div>
                              <div className="font-semibold text-sm text-slate-800 flex items-center gap-2">
                                <span>{inv.nomorInvoice}</span>
                                <span className="text-xs text-slate-500">SJ: {inv.nomorSuratJalan}</span>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {inv.customerName} • Total: Rp {inv.grandTotal.toLocaleString()}
                              </div>
                            </div>
                            <span className="text-xs font-semibold text-violet-700 bg-violet-50 px-2 py-1 rounded-md">
                              {inv.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Icons & Controls */}
        <div className="flex items-center gap-2.5">
          {/* Quick Create Dropdown */}
          <div className="relative">
            <button
              id="btn-quick-create"
              onClick={() => setShowQuickMenu(!showQuickMenu)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-xl text-xs font-semibold shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Transaksi</span>
            </button>

            {showQuickMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Mulai Rantai Dokumen
                </div>
                <button
                  onClick={() => {
                    setShowQuickMenu(false);
                    onOpenNewPOCModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors text-left"
                >
                  <FileText className="w-4 h-4 text-blue-500" />
                  <div>
                    <div>1. Input PO Customer</div>
                    <div className="text-[10px] font-normal text-slate-400">Titik awal seluruh alur otomatis</div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setShowQuickMenu(false);
                    onOpenNewPOVModal();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors text-left mt-1"
                >
                  <Building2 className="w-4 h-4 text-emerald-500" />
                  <div>
                    <div>2. Buat PO Vendor</div>
                    <div className="text-[10px] font-normal text-slate-400">Pemesanan ke pabrik/supplier</div>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* Reset Demo Data Button */}
          <button
            id="btn-reset-demo"
            onClick={() => {
              if (window.confirm('Reset data ke kondisi demo awal skripsi/perusahaan? Seluruh transaksi dan stok akan dikembalikan ke data default.')) {
                resetAllDataToDemo();
              }
            }}
            title="Reset Data Demo"
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Activity Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors relative"
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full"></span>
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                  <div className="text-xs font-bold text-slate-800">Aktivitas Transaksi Terbaru</div>
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-semibold">
                    Live System
                  </span>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {activities.slice(0, 5).map((act) => (
                    <div
                      key={act.id}
                      onClick={() => {
                        setSelectedDocForChain({ type: act.type.toLowerCase(), id: act.docId });
                        setShowNotifications(false);
                      }}
                      className="p-2 hover:bg-slate-50 rounded-xl cursor-pointer transition-colors text-xs"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-800">
                        <span>{act.title}</span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {act.timestamp ? act.timestamp.split(' ')[1] || act.timestamp : ''}
                        </span>
                      </div>
                      <div className="text-blue-600 font-mono text-[11px] mt-0.5">{act.docNumber}</div>
                      <div className="text-slate-500 text-[11px] mt-0.5">{act.partnerName} • {act.details}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* USER SESSION DROPDOWN & LOGOUT */}
          <div ref={userMenuRef} className="relative pl-2 border-l border-slate-200">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2.5 p-1.5 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer text-left"
            >
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black text-xs flex items-center justify-center shadow-sm">
                {currentUser?.initials || 'US'}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-bold text-slate-800 truncate max-w-[140px]">
                  {currentUser?.nama || 'Pengguna'}
                </div>
                <div className="text-[10px] text-blue-600 font-semibold truncate max-w-[140px]">
                  {currentUser?.roleLabel || 'Staff'}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {/* User Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                      {currentUser?.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {currentUser?.nama}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">
                        {currentUser?.email}
                      </div>
                      <div className="text-[10px] text-blue-600 font-bold mt-0.5">
                        {currentUser?.jabatan}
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
                    <span className="font-medium text-slate-700">{currentUser?.departemen}</span>
                  </div>
                </div>

                {/* Logout Button */}
                <div className="pt-2 border-t border-slate-100 mt-1">
                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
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
  );
};
