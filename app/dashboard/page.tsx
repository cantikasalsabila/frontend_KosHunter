"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, LogIn } from "lucide-react";
import Navbar from "@/components/navbar";
import KosDetailModal from "@/components/kos-detail-modal";
import {
  apiRequest,
  getImageUrl,
  getStoredRole,
  getToken,
  type Kos,
  type KosGender,
} from "@/app/lib/api";
import {
  formatRupiah,
  genderToFilterParam,
  getGenderMeta,
  KOS_GENDER_META,
} from "@/app/lib/kos-utils";

/* ---------- Ikon inline ---------- */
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
  shield: "M12 3 4 6v6c0 4.5 3.2 8.3 8 9 4.8-.7 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4",
  compare: "M8 3 4 7l4 4M4 7h16M16 21l4-4-4-4m4 4H4",
  calendar:
    "M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm3 8h3m3 0h2m-8 4h3",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  home: "M3 11.5 12 4l9 7.5M5 10v10h5v-6h4v6h5V10",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm9 16-4-4",
  pin: "M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  wallet:
    "M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Zm0 0V6a1 1 0 0 1 1-1h11m0 8h2",
  left: "m15 6-6 6 6 6",
  right: "m9 6 6 6-6 6",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z",
  bolt: "M13 3 5 14h6l-1 7 8-11h-6l1-7Z",
  tag: "M3 12V4h8l10 10-8 8L3 12Zm5-4h.01",
  heart: "M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11Z",
  video: "M3 7h11a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3V7Zm12 3 6-3v10l-6-3",
  mail: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm0 1 8 7 8-7",
  chat: "M4 5h16v11H9l-5 4V5Z",
  check: "m5 12 5 5 9-10",
  camera:
    "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01",
  users:
    "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 9c0-3 2.7-5 6-5s6 2 6 5M17 11a2.5 2.5 0 1 0 0-5m1 8c2 .4 3 1.8 3 4",
};

type FilterGender = "all" | "male" | "female" | "campur";

const NAV_ANCHORS = [
  { label: "Cari Kos", href: "#cari-kos" },
  { label: "Daftar Kos Terdaftar", href: "#daftar-kos" },
  { label: "Daftarkan Kos Anda", href: "#daftarkan-kos" },
];

const PRICE_RANGES = [
  { value: "", label: "Semua harga" },
  { value: "0-750000", label: "Di bawah Rp 750 rb" },
  { value: "750000-1000000", label: "Rp 750 rb – 1 jt" },
  { value: "1000000-2000000", label: "Rp 1 jt – 2 jt" },
  { value: "2000000-", label: "Di atas Rp 2 jt" },
];

const TYPE_OPTIONS: { value: FilterGender; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "female", label: "Putri" },
  { value: "male", label: "Putra" },
  { value: "campur", label: "Campur" },
];

const CAMPUS_SPOTS = ["UB", "Binus", "UI", "ITS", "Unair", "UGM", "SCBD", "Malang"];

const CATEGORIES: {
  title: string;
  desc: string;
  icon: string;
  gender: FilterGender;
  extra: Record<string, string>;
}[] = [
  {
    title: "Semua Kos",
    desc: "Jelajahi seluruh kos yang tersedia",
    icon: ICONS.home,
    gender: "all",
    extra: {},
  },
  {
    title: "Kos Putri",
    desc: "Lingkungan aman khusus penghuni putri",
    icon: ICONS.heart,
    gender: "female",
    extra: {},
  },
  {
    title: "Kos Putra",
    desc: "Hunian strategis khusus penghuni putra",
    icon: ICONS.users,
    gender: "male",
    extra: {},
  },
  {
    title: "Kos Campur",
    desc: "Terbuka untuk penghuni putra dan putri",
    icon: ICONS.wallet,
    gender: "campur",
    extra: {},
  },
];

const trustFeatures = [
  {
    icon: ICONS.shield,
    title: "Data langsung dari pemilik",
    desc: "Setiap listing dikelola langsung oleh pemilik kos yang terdaftar di platform.",
  },
  {
    icon: ICONS.bolt,
    title: "Konfirmasi cepat",
    desc: "Ajukan booking dan pantau status diterima atau ditolak secara real-time.",
  },
  {
    icon: ICONS.tag,
    title: "Harga transparan",
    desc: "Harga sewa per bulan dan daftar fasilitas ditampilkan jelas sejak awal.",
  },
  {
    icon: ICONS.video,
    title: "Foto & ulasan asli",
    desc: "Lihat galeri foto kamar dan ulasan penghuni sebelum mengajukan sewa.",
  },
];

const testimonials = [
  {
    name: "Dinda Rahma",
    role: "Mahasiswa, Universitas Brawijaya",
    text: "Filter Kos Putri dan daftar fasilitasnya sangat jelas, jadi langsung ketemu kamar yang sesuai budget.",
  },
  {
    name: "Fajar Pratama",
    role: "Karyawan swasta",
    text: "Proses booking cepat dan statusnya langsung terlihat di menu Booking Saya.",
  },
  {
    name: "Salsabila Putri",
    role: "Pemilik Kos",
    text: "Mengelola kos putri dan kos putra jadi jauh lebih rapi karena foto, fasilitas, dan booking ada di satu tempat.",
  },
];

const ownerBenefits = [
  "Kelola Kos Putri, Kos Putra, dan Kos Campur dalam satu akun",
  "Upload banyak foto kamar dan atur fasilitas dengan mudah",
  "Terima atau tolak pengajuan booking penyewa secara langsung",
];

const SectionHeading = ({ title, desc }: { title: string; desc?: string }) => (
  <div className="mb-10 max-w-2xl">
    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
    {desc && <p className="mt-3 text-[#5d7a71]">{desc}</p>}
  </div>
);

const focusRing = "focus:outline-none focus-visible:ring-4 focus-visible:ring-[#e9a23b]/40";

export default function DashboardPage() {
  const router = useRouter();
  const carouselRef = useRef<HTMLDivElement>(null);

  const [location, setLocation] = useState("");
  const [priceRange, setPriceRange] = useState("");
  const [type, setType] = useState<FilterGender>("all");

  const [registeredKos, setRegisteredKos] = useState<Kos[]>([]);
  const [loadingKos, setLoadingKos] = useState(true);
  const [requiresLogin, setRequiresLogin] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [detailKos, setDetailKos] = useState<Kos | null>(null);

  useEffect(() => {
    const token = getToken();
    setRole(getStoredRole());

    const fetchRegisteredKos = async () => {
      try {
        const data = await apiRequest<Kos[]>(
          "/kos",
          "GET",
          undefined,
          token ?? null
        );
        setRegisteredKos(Array.isArray(data) ? data : []);
        setRequiresLogin(false);
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 401) {
          setRequiresLogin(true);
        }
        setRegisteredKos([]);
      } finally {
        setLoadingKos(false);
      }
    };

    fetchRegisteredKos();
  }, []);

  const handleClick = (gender: FilterGender, extra: Record<string, string> = {}) => {
    const token = getToken();
    const userRole = getStoredRole();
    localStorage.setItem("selectedGender", gender);

    const params = new URLSearchParams({ gender, ...extra }).toString();

    if (token && userRole === "owner") {
      router.push(`/owner/list-kos?${params}`);
    } else {
      router.push(`/society/list-kos?${params}`);
    }
  };

  const handleBookFromDashboard = (kos: Kos) => {
    const token = getToken();
    const target = `/society/list-kos?gender=${genderToFilterParam(kos.gender)}&book=${kos.id}`;
    if (!token) {
      router.push(`/auth?redirect=${encodeURIComponent(target)}`);
      return;
    }
    if (getStoredRole() === "owner") {
      router.push(`/owner/edit-kos/${kos.id}`);
      return;
    }
    router.push(target);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const extra: Record<string, string> = {};
    if (location.trim()) extra.lokasi = location.trim();
    if (priceRange) {
      const [min, max] = priceRange.split("-");
      if (min) extra.minHarga = min;
      if (max) extra.maxHarga = max;
    }
    handleClick(type, extra);
  };

  const scrollCarousel = (dir: 1 | -1) => {
    carouselRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  // Hero collage images taken strictly from registered kos photos
  const heroPhotos = useMemo(() => {
    const items: { url: string; name: string; gender: KosGender }[] = [];
    for (const k of registeredKos) {
      const imgUrl = getImageUrl(k.images?.[0]?.file);
      if (imgUrl) {
        items.push({ url: imgUrl, name: k.name, gender: k.gender });
      }
      if (items.length >= 3) break;
    }
    return items;
  }, [registeredKos]);

  // Real category summaries computed from registeredKos
  const genderSummaries = useMemo(() => {
    const specs: { gender: KosGender; filterKey: FilterGender; title: string }[] = [
      { gender: "female", filterKey: "female", title: "Kos Putri" },
      { gender: "male", filterKey: "male", title: "Kos Putra" },
      { gender: "all", filterKey: "campur", title: "Kos Campur" },
    ];

    return specs.map((spec) => {
      const matches = registeredKos.filter((k) => k.gender === spec.gender);
      const minPrice =
        matches.length > 0
          ? Math.min(...matches.map((m) => Number(m.price_per_month || 0)))
          : null;
      const coverImg = matches
        .map((m) => getImageUrl(m.images?.[0]?.file))
        .find((u): u is string => Boolean(u));

      return {
        ...spec,
        meta: KOS_GENDER_META[spec.gender],
        count: matches.length,
        minPrice,
        coverImage: coverImg ?? null,
      };
    });
  }, [registeredKos]);

  const features = [
    {
      icon: ICONS.shield,
      title: "Data langsung dari pemilik",
      desc: "Informasi kos, foto kamar, dan fasilitas berasal langsung dari kos yang sudah terdaftar.",
    },
    {
      icon: ICONS.compare,
      title: "Putri, Putra & Campur jelas",
      desc: "Setiap kos dikelompokkan sesuai tipe penghuni sehingga mudah dibandingkan.",
    },
    {
      icon: ICONS.calendar,
      title: "Pesan langsung",
      desc: "Ajukan booking langsung dari akun Anda tanpa perlu perantara.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-[#14342b]">
      <Navbar />

      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden bg-[#14342b] pt-24 pb-32 text-white">
        <svg
          className="absolute inset-0 h-full w-full opacity-[0.06]"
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
        <div className="absolute -right-32 -top-24 h-[420px] w-[420px] rounded-full bg-[#e9a23b]/20 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-6">
          <nav
            aria-label="Menu cepat"
            className="mb-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70"
          >
            {NAV_ANCHORS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={`rounded transition hover:text-white ${focusRing}`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="grid items-center gap-14 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <h1 className="text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                Cari kos nyaman & strategis, tanpa ribet.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">
                Cari, bandingkan, dan pesan Kos Putri, Kos Putra, maupun Kos Campur
                yang sudah terdaftar langsung dari pemiliknya.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href="#daftar-kos"
                  className={`inline-flex items-center gap-2 rounded-xl bg-[#e9a23b] px-7 py-3.5 font-semibold text-[#14342b] transition hover:bg-[#f0b155] ${focusRing}`}
                >
                  Jelajahi Kos Terdaftar ({registeredKos.length})
                  <Icon d={ICONS.arrow} className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      role === "owner" ? "/owner/list-kos" : "/society/list-kos"
                    )
                  }
                  className={`rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10 ${focusRing}`}
                >
                  {role === "owner" ? "Kelola Kos Saya" : "Lihat Semua Kos"}
                </button>
              </div>
            </div>

            {/* Kolase foto asli dari database (atau ringkasan jika belum ada foto / belum login) */}
            <div className="relative hidden lg:block">
              {heroPhotos.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {heroPhotos.map((item, idx) => (
                    <div
                      key={`${item.url}-${idx}`}
                      className={`relative overflow-hidden rounded-2xl shadow-2xl shadow-black/30 ${
                        idx === 0 ? "col-span-2 h-56" : "h-44"
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-white">
                          {item.name}
                        </span>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            getGenderMeta(item.gender).badgeClass
                          }`}
                        >
                          {getGenderMeta(item.gender).label}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-white/80">
                      Ringkasan Kos Terdaftar
                    </span>
                    <span className="rounded-full bg-[#e9a23b] px-3 py-1 text-xs font-bold text-[#14342b]">
                      {registeredKos.length} Kos
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {genderSummaries.map((g) => (
                      <div
                        key={g.gender}
                        className="rounded-2xl border border-white/15 bg-white/10 p-4"
                      >
                        <span className="block text-xs text-white/70">
                          {g.title}
                        </span>
                        <span className="mt-1 block text-2xl font-extrabold text-white">
                          {requiresLogin ? "—" : g.count}
                        </span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-white/70">
                    {requiresLogin
                      ? "Masuk untuk menampilkan galeri foto kos yang telah ditambahkan pemilik."
                      : "Foto kos yang diunggah pemilik akan tampil otomatis di sini."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================= SEARCH BAR ================= */}
      <section id="cari-kos" className="relative z-10 mx-auto -mt-16 max-w-7xl scroll-mt-24 px-6">
        <form
          onSubmit={handleSearch}
          className="rounded-2xl border border-[#d5dfdb] bg-white p-4 shadow-xl shadow-[#14342b]/10 sm:p-5"
        >
          <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_auto]">
            <label className="flex items-center gap-3 rounded-xl border border-[#d5dfdb] px-4 py-2.5 focus-within:border-[#1f6f5b] focus-within:ring-4 focus-within:ring-[#1f6f5b]/15">
              <Icon d={ICONS.pin} className="h-5 w-5 shrink-0 text-[#1f6f5b]" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-[#6b857c]">Lokasi / Nama Kos</span>
                <input
                  list="lokasi-populer"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Cari nama kos, jalan, atau kota"
                  className="w-full bg-transparent text-sm font-medium outline-none placeholder:font-normal placeholder:text-[#9aaea7]"
                />
                <datalist id="lokasi-populer">
                  {CAMPUS_SPOTS.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </span>
            </label>

            <label className="flex items-center gap-3 rounded-xl border border-[#d5dfdb] px-4 py-2.5 focus-within:border-[#1f6f5b] focus-within:ring-4 focus-within:ring-[#1f6f5b]/15">
              <Icon d={ICONS.wallet} className="h-5 w-5 shrink-0 text-[#1f6f5b]" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-[#6b857c]">Rentang harga / bulan</span>
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium outline-none"
                >
                  {PRICE_RANGES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </span>
            </label>

            <div
              className="flex items-center rounded-xl border border-[#d5dfdb] p-1"
              role="radiogroup"
              aria-label="Tipe kos"
            >
              {TYPE_OPTIONS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  role="radio"
                  aria-checked={type === t.value}
                  onClick={() => setType(t.value)}
                  className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                    type === t.value
                      ? "bg-[#14342b] text-white"
                      : "text-[#5d7a71] hover:bg-[#eaf4f0]"
                  } ${focusRing}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className={`inline-flex items-center justify-center gap-2 rounded-xl bg-[#e9a23b] px-8 py-3.5 font-semibold text-[#14342b] transition hover:bg-[#f0b155] ${focusRing}`}
            >
              <Icon d={ICONS.search} className="h-4 w-4" />
              Cari kos
            </button>
          </div>
        </form>
      </section>

      {/* ================= KEUNGGULAN ================= */}
      <section className="mx-auto mt-10 max-w-7xl px-6">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-[#d5dfdb] bg-[#d5dfdb] md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="flex gap-4 bg-white p-6">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf4f0] text-[#1f6f5b]">
                <Icon d={f.icon} />
              </span>
              <div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#5d7a71]">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= KATEGORI ================= */}
      <section className="mx-auto max-w-7xl px-6 pt-20">
        <SectionHeading
          title="Jelajahi berdasarkan tipe kos"
          desc="Pilih kategori penghuni yang sesuai untuk langsung menyaring daftar kos."
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <button
              key={c.title}
              type="button"
              onClick={() => handleClick(c.gender, c.extra)}
              className={`flex items-start gap-4 rounded-2xl border border-[#d5dfdb] bg-white p-5 text-left transition hover:border-[#1f6f5b] hover:bg-[#eaf4f0]/50 ${focusRing}`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#14342b] text-[#e9a23b]">
                <Icon d={c.icon} />
              </span>
              <span>
                <span className="block font-semibold">{c.title}</span>
                <span className="mt-1 block text-sm text-[#5d7a71]">{c.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ================= DAFTAR KOS TERDAFTAR (REAL DATA) ================= */}
      <section id="daftar-kos" className="mx-auto max-w-7xl scroll-mt-24 px-6 pt-24">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Daftar kos yang sudah terdaftar
            </h2>
            <p className="mt-3 text-[#5d7a71]">
              Kos dan foto kamar yang tampil di bawah ini diambil langsung dari data kos yang sudah ditambahkan oleh pemilik.
            </p>
          </div>
          {registeredKos.length > 0 && (
            <div className="hidden gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Geser ke kiri"
                className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#d5dfdb] bg-white transition hover:bg-[#eaf4f0] ${focusRing}`}
              >
                <Icon d={ICONS.left} />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Geser ke kanan"
                className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#d5dfdb] bg-white transition hover:bg-[#eaf4f0] ${focusRing}`}
              >
                <Icon d={ICONS.right} />
              </button>
            </div>
          )}
        </div>

        {loadingKos ? (
          <div className="rounded-2xl border border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
            Memuat daftar kos terdaftar...
          </div>
        ) : requiresLogin ? (
          <div className="rounded-3xl border border-[#d5dfdb] bg-white p-10 text-center">
            <Building2 className="mx-auto h-12 w-12 text-[#1f6f5b]" />
            <h3 className="mt-3 text-xl font-bold text-[#14342b]">
              Masuk untuk melihat daftar kos terdaftar
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5d7a71]">
              Semua daftar kos, foto kamar, fasilitas, dan harga sewa yang sudah ditambahkan pemilik dapat dilihat setelah Anda masuk.
            </p>
            <button
              type="button"
              onClick={() => router.push("/auth?redirect=/dashboard")}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#14342b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
            >
              <LogIn className="h-4 w-4 text-[#e9a23b]" />
              Masuk Sekarang
            </button>
          </div>
        ) : registeredKos.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#d5dfdb] bg-white p-10 text-center">
            <Building2 className="mx-auto h-12 w-12 text-[#8da19a]" />
            <h3 className="mt-3 text-lg font-bold text-[#14342b]">
              Belum ada kos yang ditambahkan
            </h3>
            <p className="mt-1 text-sm text-[#5d7a71]">
              {role === "owner"
                ? "Tambahkan kos pertama Anda agar langsung tampil di dashboard."
                : "Saat ini belum ada pemilik kos yang menambahkan properti."}
            </p>
            {role === "owner" && (
              <button
                type="button"
                onClick={() => router.push("/owner/add-kos")}
                className="mt-5 rounded-xl bg-[#14342b] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
              >
                Tambah Kos Baru
              </button>
            )}
          </div>
        ) : (
          <div
            ref={carouselRef}
            className="-mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-6 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {registeredKos.map((k) => {
              const imgUrl = getImageUrl(k.images?.[0]?.file);
              const meta = getGenderMeta(k.gender);
              const facilities = k.facilities ?? [];

              return (
                <article
                  key={k.id}
                  onClick={() => setDetailKos(k)}
                  className="w-[310px] shrink-0 cursor-pointer snap-start overflow-hidden rounded-2xl border border-[#d5dfdb] bg-white transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-[#14342b]/10"
                >
                  <div className="relative h-44 bg-[#eef3f1]">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={k.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-[#8da19a]">
                        <Building2 className="h-8 w-8" />
                        <span className="text-xs">Belum ada foto</span>
                      </div>
                    )}
                    <span
                      className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${meta.badgeClass}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                      {meta.label}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-[#6b857c]">
                      <span>{meta.shortLabel}</span>
                      <span>{k.images?.length || 0} foto</span>
                    </div>
                    <h3 className="mt-2 truncate font-bold capitalize text-[#14342b]">
                      {k.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 truncate text-sm text-[#5d7a71]">
                      <Icon d={ICONS.pin} className="h-4 w-4 shrink-0" />
                      <span className="truncate">{k.address}</span>
                    </p>

                    {facilities.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {facilities.slice(0, 3).map((f) => (
                          <span
                            key={f.id}
                            className="rounded-full border border-[#d5dfdb] bg-[#f6f8f7] px-2 py-0.5 text-[11px] text-[#35534a]"
                          >
                            {f.facility}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between border-t border-[#edf2f0] pt-3">
                      <p className="text-lg font-bold text-[#14342b]">
                        {formatRupiah(k.price_per_month)}
                        <span className="text-xs font-normal text-[#6b857c]"> / bln</span>
                      </p>
                      <span className="text-xs font-semibold text-[#1f6f5b]">
                        Lihat Detail →
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* ================= TRUST ================= */}
      <section className="mx-auto max-w-7xl px-6 pt-24">
        <div className="grid gap-10 rounded-3xl border border-[#d5dfdb] bg-white p-8 sm:p-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Kos yang Anda lihat, itulah yang Anda dapat.
            </h2>
            <p className="mt-4 leading-relaxed text-[#5d7a71]">
              Semua foto kamar, tipe penghuni, harga, dan fasilitas ditampilkan sesuai data yang diinput pemilik kos.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#eaf4f0] px-4 py-2 text-sm font-semibold text-[#1f6f5b]">
              <Icon d={ICONS.shield} className="h-4 w-4" />
              Data sinkron langsung dengan sistem
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {trustFeatures.map((f) => (
              <div key={f.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf4f0] text-[#1f6f5b]">
                  <Icon d={f.icon} />
                </span>
                <div>
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#5d7a71]">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= TESTIMONI ================= */}
      <section id="testimoni" className="mx-auto max-w-7xl scroll-mt-24 px-6 pt-24">
        <SectionHeading title="Cerita pengguna Kos Hunter" />
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col justify-between rounded-2xl border border-[#d5dfdb] bg-white p-6"
            >
              <div>
                <div className="flex gap-0.5 text-[#e9a23b]" aria-label="Rating 5 dari 5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Icon key={i} d={ICONS.star} className="h-4 w-4" />
                  ))}
                </div>
                <blockquote className="mt-4 leading-relaxed text-[#2d4d43]">
                  {t.text}
                </blockquote>
              </div>
              <figcaption className="mt-6 flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#14342b] text-sm font-semibold text-[#e9a23b]"
                  aria-hidden="true"
                >
                  {t.name.charAt(0)}
                </span>
                <span>
                  <span className="block text-sm font-semibold">{t.name}</span>
                  <span className="block text-xs text-[#6b857c]">{t.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ================= CTA PEMILIK KOS ================= */}
      <section id="daftarkan-kos" className="mx-auto mt-24 max-w-7xl scroll-mt-24 px-6">
        <div className="relative overflow-hidden rounded-3xl bg-[#14342b] px-8 py-14 text-white sm:px-14">
          <div className="absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-[#e9a23b]/25 blur-[90px]" />
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <h3 className="text-3xl font-bold tracking-tight">
                Punya kos? Daftarkan kos Anda dan dapatkan penghuni dengan cepat.
              </h3>
              <p className="mt-3 text-white/70">
                Tambahkan properti kos Anda dan tampilkan langsung ke pencari kos.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-white/85">
                {ownerBenefits.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <Icon d={ICONS.check} className="h-4 w-4 shrink-0 text-[#e9a23b]" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
            <button
              type="button"
              onClick={() =>
                router.push(
                  role === "owner" ? "/owner/add-kos" : "/auth"
                )
              }
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#e9a23b] px-7 py-3.5 font-semibold text-[#14342b] shadow-lg shadow-black/20 transition hover:bg-[#f0b155] ${focusRing}`}
            >
              {role === "owner" ? "Tambah kos sekarang" : "Daftarkan kos sekarang"}
              <Icon d={ICONS.arrow} className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="mt-24 border-t border-[#d5dfdb] bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14342b] text-[#e9a23b]">
                <Icon d={ICONS.home} className="h-4 w-4" />
              </span>
              <span className="font-semibold text-[#14342b]">Kos Hunter</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#6b857c]">
              Platform pencarian dan pengelolaan kos yang sederhana dan transparan.
            </p>
          </div>

          <div>
            <h4 className="font-semibold">Navigasi</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#6b857c]">
              <li>
                <button
                  type="button"
                  onClick={() => handleClick("female")}
                  className="hover:text-[#14342b]"
                >
                  Kos Putri
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleClick("male")}
                  className="hover:text-[#14342b]"
                >
                  Kos Putra
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleClick("campur")}
                  className="hover:text-[#14342b]"
                >
                  Kos Campur
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold">Hubungi kami</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#6b857c]">
              <li>
                <a
                  href="https://wa.me/6281234567890"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#14342b]"
                >
                  <Icon d={ICONS.chat} className="h-4 w-4" /> WhatsApp CS
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/koshunter"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-[#14342b]"
                >
                  <Icon d={ICONS.camera} className="h-4 w-4" /> Instagram
                </a>
              </li>
              <li>
                <a
                  href="mailto:halo@koshunter.id"
                  className="inline-flex items-center gap-2 hover:text-[#14342b]"
                >
                  <Icon d={ICONS.mail} className="h-4 w-4" /> halo@koshunter.id
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#e5ece9]">
          <p className="mx-auto max-w-7xl px-6 py-6 text-center text-sm text-[#6b857c] sm:text-left">
            © {new Date().getFullYear()} Kos Hunter. Semua hak dilindungi.
          </p>
        </div>
      </footer>

      {/* Modal Detail Kos saat klik kartu di Dashboard */}
      <KosDetailModal
        kos={detailKos}
        mode={role === "owner" ? "owner" : "society"}
        onClose={() => setDetailKos(null)}
        onBook={handleBookFromDashboard}
        onEdit={(kosId) => router.push(`/owner/edit-kos/${kosId}`)}
      />
    </div>
  );
}
