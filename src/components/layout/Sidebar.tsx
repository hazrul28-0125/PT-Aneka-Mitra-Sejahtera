import React from 'react';
import { useApp } from '../../context/AppContext';
import { AMSLogo } from '../common/AMSLogo';
import {
  LayoutDashboard,
  Box,
  Users,
  Building2,
  Scale,
  UserCheck,
  Truck,
  FileText,
  PackageCheck,
  Send,
  Receipt,
  Layers,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  TrendingUp,
  Settings,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  GitMerge,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const { currentView, setCurrentView, companySettings, poCustomers, poVendors, goodsReceipts, deliveryNotes, invoices } = useApp();

  const handleNavClick = (viewKey: string) => {
    setCurrentView(viewKey);
    setMobileOpen(false);
  };

  const isNavActive = (viewKey: string) => {
    if (currentView === viewKey) return true;
    if (viewKey === 'dashboard' && currentView === 'dashboard') return true;
    if (viewKey === 'master_barang' && (currentView === 'master_barang' || currentView === 'master-barang')) return true;
    if (viewKey === 'master_customer' && (currentView === 'master_customer' || currentView === 'master-customer')) return true;
    if (viewKey === 'master_vendor' && (currentView === 'master_vendor' || currentView === 'master-vendor')) return true;
    if (viewKey === 'master_satuan' && (currentView === 'master_satuan' || currentView === 'master-satuan')) return true;
    if (viewKey === 'master_driver' && (currentView === 'master_driver' || currentView === 'master-driver')) return true;
    if (viewKey === 'master_kendaraan' && (currentView === 'master_kendaraan' || currentView === 'master-kendaraan')) return true;
    if (viewKey === 'tx_poc' && (currentView === 'tx_poc' || currentView === 'po-customer')) return true;
    if (viewKey === 'tx_pov' && (currentView === 'tx_pov' || currentView === 'po-vendor')) return true;
    if (viewKey === 'tx_ttb' && (currentView === 'tx_ttb' || currentView === 'tanda-terima')) return true;
    if (viewKey === 'tx_sj' && (currentView === 'tx_sj' || currentView === 'surat-jalan')) return true;
    if (viewKey === 'tx_inv' && (currentView === 'tx_inv' || currentView === 'invoice')) return true;
    if (viewKey === 'inv_stok' && (currentView === 'inv_stok' || currentView === 'stok-barang')) return true;
    if (viewKey === 'inv_masuk' && (currentView === 'inv_masuk' || currentView === 'barang-masuk')) return true;
    if (viewKey === 'inv_keluar' && (currentView === 'inv_keluar' || currentView === 'barang-keluar')) return true;
    if (viewKey === 'hist_po' && (currentView === 'hist_po' || currentView === 'riwayat-po')) return true;
    if (viewKey === 'hist_penerimaan' && (currentView === 'hist_penerimaan' || currentView === 'riwayat-penerimaan')) return true;
    if (viewKey === 'hist_pengiriman' && (currentView === 'hist_pengiriman' || currentView === 'riwayat-pengiriman')) return true;
    if (viewKey === 'hist_invoice' && (currentView === 'hist_invoice' || currentView === 'riwayat-invoice')) return true;
    if (viewKey === 'rep_stok' && (currentView === 'rep_stok' || currentView === 'laporan-stok')) return true;
    if (viewKey === 'rep_pengiriman' && (currentView === 'rep_pengiriman' || currentView === 'laporan-pengiriman')) return true;
    if (viewKey === 'rep_pembelian' && (currentView === 'rep_pembelian' || currentView === 'laporan-pembelian')) return true;
    if (viewKey === 'rep_penjualan' && (currentView === 'rep_penjualan' || currentView === 'laporan-penjualan')) return true;
    if (viewKey === 'settings' && (currentView === 'settings' || currentView === 'pengaturan')) return true;
    return false;
  };

  const navItemClass = (viewKey: string) => {
    const active = isNavActive(viewKey);
    return `w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
      active
        ? 'bg-blue-600/15 text-blue-400 font-semibold'
        : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
    }`;
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main Sidebar Panel */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#0F172A] text-slate-400 border-r border-slate-800 flex flex-col transition-transform duration-300 lg:translate-x-0 no-print select-none ${
          mobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        {/* LOGO & BRAND HEADER */}
        <div className="p-4 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center p-1 shadow-xs shrink-0">
            <AMSLogo size="sm" showText={false} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-white font-bold text-xs tracking-tight truncate">
              {companySettings.namaPerusahaan || 'PT ANEKA MITRA SEJAHTERA'}
            </span>
            <span className="text-[10px] uppercase tracking-widest text-blue-400 font-bold">
              AMS Distribution System
            </span>
          </div>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1 text-xs">
          {/* Dashboard */}
          <button
            id="nav-dashboard"
            onClick={() => handleNavClick('dashboard')}
            className={navItemClass('dashboard')}
          >
            <div className="flex items-center gap-2.5">
              <div className={`w-1.5 h-1.5 rounded-full ${isNavActive('dashboard') ? 'bg-blue-400' : 'bg-transparent'}`} />
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </div>
          </button>

          {/* Master Data */}
          <div className="pt-4 pb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Master Data
          </div>
          <button
            id="nav-master-barang"
            onClick={() => handleNavClick('master_barang')}
            className={navItemClass('master_barang')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Box className="w-3.5 h-3.5 opacity-80" />
              <span>Data Barang</span>
            </div>
          </button>
          <button
            id="nav-master-customer"
            onClick={() => handleNavClick('master_customer')}
            className={navItemClass('master_customer')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Users className="w-3.5 h-3.5 opacity-80" />
              <span>Data Customer</span>
            </div>
          </button>
          <button
            id="nav-master-vendor"
            onClick={() => handleNavClick('master_vendor')}
            className={navItemClass('master_vendor')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Building2 className="w-3.5 h-3.5 opacity-80" />
              <span>Data Vendor</span>
            </div>
          </button>
          <button
            id="nav-master-satuan"
            onClick={() => handleNavClick('master_satuan')}
            className={navItemClass('master_satuan')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Scale className="w-3.5 h-3.5 opacity-80" />
              <span>Data Satuan</span>
            </div>
          </button>
          <button
            id="nav-master-driver"
            onClick={() => handleNavClick('master_driver')}
            className={navItemClass('master_driver')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <UserCheck className="w-3.5 h-3.5 opacity-80" />
              <span>Data Driver</span>
            </div>
          </button>
          <button
            id="nav-master-kendaraan"
            onClick={() => handleNavClick('master_kendaraan')}
            className={navItemClass('master_kendaraan')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Truck className="w-3.5 h-3.5 opacity-80" />
              <span>Data Kendaraan</span>
            </div>
          </button>

          {/* Transaksi (The Core Chain) */}
          <div className="pt-4 pb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 flex items-center justify-between">
            <span>Transaksi (Rantai)</span>
            <span className="text-[9px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-mono font-bold">
              Auto-Link
            </span>
          </div>
          <button
            id="nav-tx-poc"
            onClick={() => handleNavClick('tx_poc')}
            className={navItemClass('tx_poc')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              <span>1. PO Customer</span>
            </div>
            <span className="text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
              {poCustomers.length}
            </span>
          </button>
          <button
            id="nav-tx-pov"
            onClick={() => handleNavClick('tx_pov')}
            className={navItemClass('tx_pov')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>2. PO Vendor</span>
            </div>
            <span className="text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
              {poVendors.length}
            </span>
          </button>
          <button
            id="nav-tx-ttb"
            onClick={() => handleNavClick('tx_ttb')}
            className={navItemClass('tx_ttb')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <PackageCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>3. Tanda Terima</span>
            </div>
            <span className="text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
              {goodsReceipts.length}
            </span>
          </button>
          <button
            id="nav-tx-sj"
            onClick={() => handleNavClick('tx_sj')}
            className={navItemClass('tx_sj')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Send className="w-3.5 h-3.5 text-indigo-400" />
              <span>4. Surat Jalan</span>
            </div>
            <span className="text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
              {deliveryNotes.length}
            </span>
          </button>
          <button
            id="nav-tx-inv"
            onClick={() => handleNavClick('tx_inv')}
            className={navItemClass('tx_inv')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Receipt className="w-3.5 h-3.5 text-violet-400" />
              <span>5. Invoicing</span>
            </div>
            <span className="text-[10px] font-mono font-semibold bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
              {invoices.length}
            </span>
          </button>

          {/* Inventory */}
          <div className="pt-4 pb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Inventory & Stok
          </div>
          <button
            id="nav-inv-stock"
            onClick={() => handleNavClick('inv_stok')}
            className={navItemClass('inv_stok')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Layers className="w-3.5 h-3.5 opacity-80" />
              <span>Kartu Stok Barang</span>
            </div>
          </button>
          <button
            id="nav-inv-in"
            onClick={() => handleNavClick('inv_masuk')}
            className={navItemClass('inv_masuk')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <ArrowDownToLine className="w-3.5 h-3.5 opacity-80" />
              <span>Barang Masuk</span>
            </div>
          </button>
          <button
            id="nav-inv-out"
            onClick={() => handleNavClick('inv_keluar')}
            className={navItemClass('inv_keluar')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <ArrowUpFromLine className="w-3.5 h-3.5 opacity-80" />
              <span>Barang Keluar</span>
            </div>
          </button>

          {/* Riwayat & Laporan */}
          <div className="pt-4 pb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">
            Laporan
          </div>
          <button
            id="nav-rep-stok"
            onClick={() => handleNavClick('rep_stok')}
            className={navItemClass('rep_stok')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <TrendingUp className="w-3.5 h-3.5 opacity-80" />
              <span>Laporan Stok</span>
            </div>
          </button>
          <button
            id="nav-rep-kirim"
            onClick={() => handleNavClick('rep_pengiriman')}
            className={navItemClass('rep_pengiriman')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Truck className="w-3.5 h-3.5 opacity-80" />
              <span>Laporan Pengiriman</span>
            </div>
          </button>
          <button
            id="nav-rep-beli"
            onClick={() => handleNavClick('rep_pembelian')}
            className={navItemClass('rep_pembelian')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Building2 className="w-3.5 h-3.5 opacity-80" />
              <span>Laporan Pembelian</span>
            </div>
          </button>
          <button
            id="nav-rep-jual"
            onClick={() => handleNavClick('rep_penjualan')}
            className={navItemClass('rep_penjualan')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <Receipt className="w-3.5 h-3.5 opacity-80" />
              <span>Laporan Penjualan</span>
            </div>
          </button>
          <button
            id="nav-hist-po"
            onClick={() => handleNavClick('hist_po')}
            className={navItemClass('hist_po')}
          >
            <div className="flex items-center gap-2.5 pl-1.5">
              <History className="w-3.5 h-3.5 opacity-80" />
              <span>Riwayat Transaksi</span>
            </div>
          </button>

          {/* Settings */}
          <div className="pt-2 border-t border-slate-800/80">
            <button
              id="nav-settings"
              onClick={() => handleNavClick('settings')}
              className={navItemClass('settings')}
            >
              <div className="flex items-center gap-2.5 pl-1.5">
                <Settings className="w-3.5 h-3.5 opacity-80" />
                <span>Pengaturan Sistem</span>
              </div>
            </button>
          </div>
        </nav>

        {/* FOOTER INFO */}
        <div className="p-4 border-t border-slate-800 text-[11px] flex items-center justify-between">
          <span className="text-slate-500">v2.4.0-Stable</span>
          <span className="text-blue-400 font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            Admin TI
          </span>
        </div>
      </aside>
    </>
  );
};
