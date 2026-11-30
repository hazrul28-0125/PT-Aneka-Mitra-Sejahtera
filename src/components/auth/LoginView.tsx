import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AMSLogo } from '../common/AMSLogo';
import {
  Lock,
  User,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Building2,
  FileCheck2,
  Truck,
  Receipt,
  Boxes,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';

export const LoginView: React.FC = () => {
  const { login, loginAs, companySettings } = useApp();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    setTimeout(() => {
      const res = login(username, password);
      if (!res.success) {
        setErrorMsg(res.message || 'Kredensial administrator tidak sesuai.');
      }
      setLoading(false);
    }, 300);
  };

  const handleQuickAdminLogin = () => {
    setUsername('admin');
    setPassword('admin123');
    loginAs('user-admin');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-850 to-blue-950 flex flex-col justify-center items-center p-4 sm:p-6 text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* Background Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-4xl bg-slate-900/90 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        {/* LEFT PANEL: BRANDING & SYSTEM OVERVIEW */}
        <div className="lg:col-span-5 bg-gradient-to-b from-slate-800/90 to-slate-900/90 p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col justify-between">
          <div>
            <div className="p-3.5 bg-white/95 rounded-2xl border border-white/20 shadow-md inline-block">
              <AMSLogo size="md" showText={true} />
            </div>

            <div className="mt-8 space-y-2">
              <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 font-mono text-[11px] font-bold tracking-wider uppercase border border-blue-500/20">
                ERP & Supply Chain v2.4
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white mt-2">
                Sistem Rantai Distribusi Terpadu
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Portal Manajemen Operasional & Distribusi Terpadu PT Aneka Mitra Sejahtera.
              </p>
            </div>

            {/* Feature Highlights */}
            <div className="mt-8 space-y-3">
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-200">Hak Akses Penuh (Admin)</div>
                  <div className="text-[11px] text-slate-400">PO Customer, PO Vendor, TTB, SJ, & Invoice</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Receipt className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <div className="font-bold text-slate-200">Cetak Kertas Continuous Form</div>
                  <div className="text-[11px] text-slate-400">Format 3-Ply NCR & Dot Matrix Beresolusi Tinggi</div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
            <span>© 2026 {companySettings.namaPerusahaan}</span>
            <span className="font-mono text-slate-400">Admin Mode</span>
          </div>
        </div>

        {/* RIGHT PANEL: ADMIN LOGIN FORM */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between bg-slate-900/50">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-500/10 text-blue-400 text-[11px] font-bold border border-blue-500/20 mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Portal Administrator</span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Login Akun Administrator
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Masuk sebagai Administrator / Direktur Operasional
                </p>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <Lock className="w-5 h-5" />
              </div>
            </div>

            {errorMsg && (
              <div className="mt-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                <span>⚠️ {errorMsg}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Username / Email Administrator
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="admin atau admin@ams.co.id"
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-sans"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-300">
                    Kata Sandi (Password)
                  </label>
                  <span className="text-[11px] text-slate-400 font-mono">admin123</span>
                </div>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-sans"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <span>Memverifikasi Akses Admin...</span>
                ) : (
                  <>
                    <span>Masuk sebagai Administrator</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* 1-CLICK INSTANT ADMIN LOGIN */}
            <div className="mt-8 pt-6 border-t border-slate-800">
              <button
                type="button"
                onClick={handleQuickAdminLogin}
                className="w-full p-3.5 bg-slate-800/80 hover:bg-slate-750 active:bg-slate-700 border border-blue-500/30 hover:border-blue-500 rounded-2xl text-left transition-all group cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 group-hover:bg-blue-500 text-white flex items-center justify-center font-black text-sm shadow-md transition-colors shrink-0">
                    PA
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white group-hover:text-blue-300 transition-colors flex items-center gap-1.5">
                      <span>H. Ir. Pramono Adhi, M.T.</span>
                      <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 text-[10px]">Admin</span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Direktur Operasional & Distribusi
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-blue-400 group-hover:text-blue-300">
                  <span>Masuk 1-Klik</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 text-center">
            <p className="text-[11px] text-slate-400">
              Kawasan Industri Jababeka II, Cikarang • Sistem ERP & Distribusi
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
