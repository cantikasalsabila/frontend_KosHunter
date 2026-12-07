"use client";

import { useState, type ReactNode } from "react";
import { Bell, ChevronLeft, ChevronRight, Home, LogOut, Menu, Moon, Search, Sun, X } from "lucide-react";
import { NAV, USERS } from "@/data/dashboard-mock";
import type { Role } from "@/types/dashboard";

interface Props {
  role: Role;
  onRoleChange: (role: Role) => void;
  children: ReactNode;
}

const ROLES: { id: Role; label: string }[] = [
  { id: "seeker", label: "Pencari Kos" },
  { id: "owner", label: "Pemilik Kos" },
];

export default function DashboardShell({ role, onRoleChange, children }: Props) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [menu, setMenu] = useState<"notif" | "profile" | null>(null);
  const [active, setActive] = useState("ringkasan");
  const user = USERS[role];

  const toggleTheme = () => {
    document.documentElement.classList.toggle("dark", !dark);
    setDark(!dark);
  };
  const toggleMenu = (m: "notif" | "profile") => setMenu(menu === m ? null : m);

  const sidebar = (mobile: boolean) => {
    const slim = collapsed && !mobile;
    return (
      <div className="flex h-full flex-col bg-[#14342b] text-white">
        <div className="flex h-16 items-center justify-between px-4">
          <span className="flex items-center gap-2.5 font-semibold">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-amber-400">
              <Home size={18} />
            </span>
            {!slim && "Kos Hunter"}
          </span>
          {mobile && (
            <button aria-label="Tutup menu" onClick={() => setMobileOpen(false)}><X size={20} /></button>
          )}
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV[role].map((n) => (
            <button
              key={n.id}
              onClick={() => { setActive(n.id); setMobileOpen(false); }}
              title={n.label}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                active === n.id ? "bg-white/15 font-semibold" : "text-white/70 hover:bg-white/10"
              }`}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${active === n.id ? "bg-amber-400" : "bg-white/30"}`} />
              {!slim && n.label}
            </button>
          ))}
        </nav>
        {!mobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="m-3 flex items-center justify-center gap-2 rounded-lg py-2 text-sm text-white/70 hover:bg-white/10"
            aria-label={collapsed ? "Perluas sidebar" : "Lipat sidebar"}
          >
            {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={18} /> Lipat</>}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Sidebar desktop */}
      <aside className={`fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-300 lg:block ${collapsed ? "w-[76px]" : "w-64"}`}>
        {sidebar(false)}
      </aside>

      {/* Drawer mobile */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64">{sidebar(true)}</aside>
        </div>
      )}

      <div className={`transition-[padding] duration-300 ${collapsed ? "lg:pl-[76px]" : "lg:pl-64"}`}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
          <button className="lg:hidden" aria-label="Buka menu" onClick={() => setMobileOpen(true)}>
            <Menu size={22} />
          </button>

          <div className="relative hidden max-w-sm flex-1 sm:block">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              placeholder="Cari kos, penyewa, invoice..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800" role="tablist" aria-label="Ganti peran">
              {ROLES.map((r) => (
                <button
                  key={r.id}
                  role="tab"
                  aria-selected={role === r.id}
                  onClick={() => { onRoleChange(r.id); setActive("ringkasan"); }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition sm:px-3 sm:text-sm ${
                    role === r.id ? "bg-white text-emerald-700 shadow-sm dark:bg-slate-700 dark:text-emerald-300" : "text-slate-500"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <button onClick={toggleTheme} aria-label="Ganti tema" className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="relative">
              <button onClick={() => toggleMenu("notif")} aria-label="Notifikasi" className="relative rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
                <Bell size={18} />
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
              </button>
              {menu === "notif" && (
                <div className="absolute right-0 mt-2 w-72 rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <p className="font-semibold">Notifikasi</p>
                  <ul className="mt-2 space-y-2 text-slate-600 dark:text-slate-300">
                    <li>{role === "owner" ? "2 permintaan sewa baru menunggu persetujuan." : "Tagihan Oktober jatuh tempo 1 Okt."}</li>
                    <li>{role === "owner" ? "Pembayaran INV-2609-014 telah lunas." : "Pengajuan Anda di Kos Anggrek sedang ditinjau."}</li>
                  </ul>
                </div>
              )}
            </div>

            <div className="relative">
              <button onClick={() => toggleMenu("profile")} aria-label="Menu profil" className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-semibold text-white">
                {user.name[0]}
              </button>
              {menu === "profile" && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-2 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <div className="px-3 py-2">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                  <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
                    <LogOut size={16} /> Keluar
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
