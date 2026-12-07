"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiRequest, type User } from "@/app/lib/api";

/* ---------- Ikon inline (tanpa dependensi tambahan) ---------- */
const Icon = ({ d, className = "w-5 h-5" }: { d: string; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

const ICONS = {
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
  phone:
    "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm18 2-10 7L2 6",
  lock: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1Z",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  eyeOff:
    "M17.9 17.9A10.6 10.6 0 0 1 12 19c-6.4 0-10-7-10-7a18 18 0 0 1 5.1-5.9M9.9 5.2A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22M14.1 14.1a3 3 0 0 1-4.2-4.2",
  home: "M3 11.5 12 4l9 7.5M5 10v10h5v-6h4v6h5V10",
  key: "M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8Zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4",
  search: "M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z",
  check: "M5 13l4 4L19 7",
  alert: "M12 8v5m0 3.5h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
};

/* ---------- Field input dengan ikon ---------- */
function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[#1f3a33]">{label}</span>
      <span className="relative block">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#7a8f88]">
          <Icon d={icon} className="w-[18px] h-[18px]" />
        </span>
        {children}
      </span>
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border border-[#d5dfdb] bg-white py-3 pl-11 pr-4 text-[15px] text-[#14342b] placeholder:text-[#9db0a9] transition focus:border-[#1f6f5b] focus:outline-none focus:ring-4 focus:ring-[#1f6f5b]/15";

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");

  // --- Semua hooks di urutan tetap ---
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"owner" | "society">("owner");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // hanya untuk tampilan

  // ✅ efek membaca mode dari localStorage (hanya 1x)
  useEffect(() => {
    const savedMode = localStorage.getItem("authMode");
    if (savedMode === "register") {
      setMode("register");
      localStorage.removeItem("authMode");
    }
  }, []);

  // --- LOGIN ---
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest<{
        access_token: string;
        user: User;
      }>("/login", "POST", { email, password }, null);

      localStorage.setItem("token", data.access_token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (redirectParam && redirectParam.startsWith("/")) {
        router.push(redirectParam);
        return;
      }

      if (data.user.role === "owner") router.push("/owner/list-kos");
      else if (data.user.role === "society") router.push("/society/list-kos");
      else setError("Role tidak dikenali");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  // --- REGISTER ---
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !phone || !password || !passwordConfirm) {
      setError("Semua field wajib diisi");
      return;
    }
    if (password !== passwordConfirm) {
      setError("Password dan konfirmasi tidak sama");
      return;
    }

    setLoading(true);
    try {
      await apiRequest(
        "/register",
        "POST",
        {
          name,
          email,
          phone,
          role,
          password,
          password_confirmation: passwordConfirm,
        },
        null
      );

      alert("Pendaftaran berhasil! Silakan login untuk melanjutkan.");
      setMode("login");
      setPassword("");
      setPasswordConfirm("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Register gagal");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setError("");
    setShowPassword(false);
    setMode(mode === "login" ? "register" : "login");
  };

  const roles = [
    { value: "owner" as const, title: "Pemilik kos", desc: "Kelola kamar & booking", icon: ICONS.key },
    { value: "society" as const, title: "Pencari kos", desc: "Cari & pesan kamar", icon: ICONS.search },
  ];

  const highlights = [
    "Ribuan kos terverifikasi dalam satu tempat",
    "Booking langsung tanpa perantara",
    "Dashboard sederhana untuk pemilik kos",
  ];

  return (
    <div className="grid min-h-screen bg-[#f6f8f7] lg:grid-cols-[1.05fr_1fr]">
      {/* ================= PANEL KIRI (BRAND) ================= */}
      <aside className="relative hidden overflow-hidden bg-[#14342b] text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
        {/* Pola siluet atap */}
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.07]"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="roofs" width="72" height="72" patternUnits="userSpaceOnUse">
              <path
                d="M8 40 36 16l28 24M16 36v22h40V36"
                fill="none"
                stroke="#fff"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#roofs)" />
        </svg>
        <div className="absolute -bottom-40 -left-32 h-[420px] w-[420px] rounded-full bg-[#e9a23b]/20 blur-[110px]" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e9a23b] text-[#14342b]">
            <Icon d={ICONS.home} className="w-6 h-6" />
          </span>
          <span className="text-xl font-bold tracking-tight">Kos Hunter</span>
        </div>

        {/* Headline */}
        <div className="relative max-w-lg">
          <h1 className="text-[2.75rem] font-extrabold leading-[1.1] tracking-tight">
            Temukan kos yang terasa seperti rumah.
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-white/70">
            Satu platform untuk pemilik kos yang ingin kamarnya terisi dan pencari kos yang ingin
            tenang memilih.
          </p>

          <ul className="mt-10 space-y-4">
            {highlights.map((h) => (
              <li key={h} className="flex items-start gap-3 text-white/85">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e9a23b] text-[#14342b]">
                  <Icon d={ICONS.check} className="w-3.5 h-3.5" />
                </span>
                {h}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/45">© {new Date().getFullYear()} Kos Hunter. Semua hak dilindungi.</p>
      </aside>

      {/* ================= PANEL KANAN (FORM) ================= */}
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[440px]">
          {/* Logo versi mobile */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14342b] text-[#e9a23b]">
              <Icon d={ICONS.home} className="w-5 h-5" />
            </span>
            <span className="text-lg font-bold text-[#14342b]">Kos Hunter</span>
          </div>

          <h2 className="text-[1.9rem] font-bold tracking-tight text-[#14342b]">
            {mode === "login" ? "Selamat datang kembali" : "Buat akun baru"}
          </h2>
          <p className="mt-2 text-[15px] text-[#5d7a71]">
            {mode === "login"
              ? "Masuk untuk mengelola kos atau booking Anda."
              : "Daftar gratis dan mulai gunakan Kos Hunter dalam hitungan menit."}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <Icon d={ICONS.alert} className="mt-0.5 w-[18px] h-[18px] shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={mode === "login" ? handleLogin : handleRegister}
            className="mt-7 flex flex-col gap-4"
          >
            {mode === "register" && (
              <>
                {/* Pilihan peran */}
                <fieldset>
                  <legend className="mb-1.5 text-sm font-medium text-[#1f3a33]">Daftar sebagai</legend>
                  <div className="grid grid-cols-2 gap-3">
                    {roles.map((r) => {
                      const active = role === r.value;
                      return (
                        <button
                          key={r.value}
                          type="button"
                          onClick={() => setRole(r.value)}
                          aria-pressed={active}
                          className={`rounded-xl border p-3.5 text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1f6f5b]/20 ${
                            active
                              ? "border-[#1f6f5b] bg-[#eaf4f0] ring-1 ring-[#1f6f5b]"
                              : "border-[#d5dfdb] bg-white hover:border-[#9db0a9]"
                          }`}
                        >
                          <span
                            className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${
                              active ? "bg-[#1f6f5b] text-white" : "bg-[#eef2f0] text-[#5d7a71]"
                            }`}
                          >
                            <Icon d={r.icon} className="w-4 h-4" />
                          </span>
                          <span className="block text-sm font-semibold text-[#14342b]">{r.title}</span>
                          <span className="block text-xs text-[#6b857c]">{r.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <Field label="Nama lengkap" icon={ICONS.user}>
                  <input
                    type="text"
                    placeholder="Contoh: Budi Santoso"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                </Field>

                <Field label="Nomor HP" icon={ICONS.phone}>
                  <input
                    type="text"
                    placeholder="08xxxxxxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass}
                  />
                </Field>
              </>
            )}

            <Field label="Alamat email" icon={ICONS.mail}>
              <input
                type="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
              />
            </Field>

            <Field label="Kata sandi" icon={ICONS.lock}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#7a8f88] transition hover:text-[#14342b]"
              >
                <Icon d={showPassword ? ICONS.eyeOff : ICONS.eye} className="w-[18px] h-[18px]" />
              </button>
            </Field>

            {mode === "register" && (
              <Field label="Konfirmasi kata sandi" icon={ICONS.lock}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Ulangi kata sandi"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  className={inputClass}
                />
              </Field>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-base font-semibold text-white shadow-lg shadow-[#14342b]/15 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1f6f5b]/30 ${
                loading
                  ? "cursor-not-allowed bg-[#8fb0a5]"
                  : "bg-[#14342b] hover:bg-[#1b4a3d] active:scale-[0.99]"
              }`}
            >
              {loading && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.3" strokeWidth="4" />
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
              )}
              {loading
                ? mode === "login"
                  ? "Sedang masuk..."
                  : "Sedang mendaftar..."
                : mode === "login"
                ? "Masuk sekarang"
                : "Daftar sekarang"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-[#5d7a71]">
            {mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
            <button
              type="button"
              onClick={switchMode}
              className="font-semibold text-[#1f6f5b] underline-offset-4 hover:underline focus:outline-none focus-visible:underline"
            >
              {mode === "login" ? "Daftar di sini" : "Masuk di sini"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f8f7] text-[#14342b]">
          Memuat halaman autentikasi...
        </div>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}