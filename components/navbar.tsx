"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarCheck,
  Home,
  LogOut,
  Menu,
  MessageSquareText,
  PlusCircle,
  User,
  X,
} from "lucide-react";
import { clearAuthStorage, getStoredRole, getToken } from "@/app/lib/api";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const emptySubscribe = () => () => {};
const authSubscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener("fekos-auth-change", cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener("fekos-auth-change", cb);
  };
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const token = useSyncExternalStore(
    authSubscribe,
    () => getToken(),
    () => null
  );
  const role = useSyncExternalStore(
    authSubscribe,
    () => getStoredRole(),
    () => null
  );

  const isLoggedIn = mounted && Boolean(token);

  const ownerLinks: NavItem[] = [
    { label: "Daftar Kos", href: "/owner/list-kos", icon: <Building2 className="h-4 w-4" /> },
    { label: "Tambah Kos", href: "/owner/add-kos", icon: <PlusCircle className="h-4 w-4" /> },
    { label: "Booking", href: "/owner/booking", icon: <CalendarCheck className="h-4 w-4" /> },
    { label: "Review", href: "/owner/review", icon: <MessageSquareText className="h-4 w-4" /> },
    { label: "Profil", href: "/profile", icon: <User className="h-4 w-4" /> },
  ];

  const societyLinks: NavItem[] = [
    { label: "Daftar Kos", href: "/society/list-kos", icon: <Building2 className="h-4 w-4" /> },
    { label: "Booking Saya", href: "/society/booking", icon: <CalendarCheck className="h-4 w-4" /> },
    { label: "Review", href: "/society/review", icon: <MessageSquareText className="h-4 w-4" /> },
    { label: "Profil", href: "/profile", icon: <User className="h-4 w-4" /> },
  ];

  const links = isLoggedIn
    ? role === "owner"
      ? ownerLinks
      : societyLinks
    : [];

  const handleBrandClick = () => {
    setMobileOpen(false);
    if (!isLoggedIn) {
      router.push("/dashboard");
      return;
    }
    if (role === "owner") router.push("/owner/list-kos");
    else router.push("/society/list-kos");
  };

  const handleNavigate = (href: string) => {
    setMobileOpen(false);
    router.push(href);
  };

  const handleLogout = () => {
    setMobileOpen(false);
    clearAuthStorage();
    router.push("/dashboard");
  };

  const goToAuth = (mode: "login" | "register") => {
    setMobileOpen(false);
    localStorage.setItem("authMode", mode);
    router.push("/auth");
  };

  if (!mounted) {
    return (
      <nav className="sticky top-0 z-40 h-16 border-b border-[#d5dfdb] bg-white/90 backdrop-blur-md" />
    );
  }

  return (
    <nav className="sticky top-0 z-40 border-b border-[#d5dfdb] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <button
          type="button"
          onClick={handleBrandClick}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14342b] text-[#e9a23b]">
            <Home className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-lg font-bold leading-none text-[#14342b]">
              Kos Hunter
            </span>
            {isLoggedIn && (
              <span className="mt-0.5 block text-[11px] font-medium uppercase tracking-wider text-[#5d7a71]">
                {role === "owner" ? "Pemilik Kos" : "Pencari Kos"}
              </span>
            )}
          </span>
        </button>

        {/* Desktop menu */}
        <div className="hidden items-center gap-1.5 md:flex">
          {isLoggedIn ? (
            <>
              {links.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/profile" && pathname.startsWith(item.href));
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleNavigate(item.href)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-[#14342b] text-white"
                        : "text-[#35534a] hover:bg-[#eaf4f0] hover:text-[#14342b]"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="ml-2 inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => goToAuth("login")}
                className="rounded-xl px-4 py-2 text-sm font-semibold text-[#14342b] transition hover:bg-[#eaf4f0]"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => goToAuth("register")}
                className="rounded-xl bg-[#14342b] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
              >
                Daftar
              </button>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5dfdb] text-[#14342b] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#d5dfdb] bg-white px-4 py-4 md:hidden">
          {isLoggedIn ? (
            <div className="flex flex-col gap-1.5">
              {links.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/profile" && pathname.startsWith(item.href));
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => handleNavigate(item.href)}
                    className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-[#14342b] text-white"
                        : "text-[#35534a] hover:bg-[#eaf4f0]"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-600"
              >
                <LogOut className="h-4 w-4" />
                Keluar
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => goToAuth("login")}
                className="w-full rounded-xl border border-[#d5dfdb] px-4 py-2.5 text-sm font-semibold text-[#14342b]"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => goToAuth("register")}
                className="w-full rounded-xl bg-[#14342b] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Daftar
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
