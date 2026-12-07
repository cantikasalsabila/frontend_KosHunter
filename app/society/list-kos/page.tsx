"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Search,
  X,
} from "lucide-react";
import Navbar from "@/components/navbar";
import KosCard from "@/components/kos-card";
import KosDetailModal from "@/components/kos-detail-modal";
import {
  apiRequest,
  getToken,
  type Kos,
  type KosFilterType,
} from "@/app/lib/api";
import {
  countByFilter,
  filterKosList,
  formatRupiah,
  getGenderMeta,
  KOS_FILTER_OPTIONS,
  parseFilterParam,
} from "@/app/lib/kos-utils";

const PRICE_OPTIONS = [
  { value: "", label: "Semua Harga" },
  { value: "0-750000", label: "Di bawah Rp 750 rb" },
  { value: "750000-1000000", label: "Rp 750 rb – 1 jt" },
  { value: "1000000-2000000", label: "Rp 1 jt – 2 jt" },
  { value: "2000000-", label: "Di atas Rp 2 jt" },
];

function SocietyListKosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [kosList, setKosList] = useState<Kos[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [filter, setFilter] = useState<KosFilterType>(() =>
    parseFilterParam(searchParams.get("gender"))
  );
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("lokasi") || ""
  );
  const [priceRange, setPriceRange] = useState(() => {
    const min = searchParams.get("minHarga") || "";
    const max = searchParams.get("maxHarga") || "";
    if (!min && !max) return "";
    return `${min}-${max}`;
  });

  const [detailKos, setDetailKos] = useState<Kos | null>(null);
  const [bookingKos, setBookingKos] = useState<Kos | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  useEffect(() => {
    const param = searchParams.get("gender");
    if (param !== null) {
      setFilter(parseFilterParam(param));
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchKos = async () => {
      const token = getToken();
      try {
        const data = await apiRequest<Kos[]>(
          "/kos",
          "GET",
          undefined,
          token ?? null
        );
        const list = Array.isArray(data) ? data : [];
        setKosList(list);

        const bookIdParam = searchParams.get("book");
        if (bookIdParam && token) {
          const targetKos = list.find((k) => String(k.id) === bookIdParam);
          if (targetKos) {
            setBookingKos(targetKos);
          }
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Gagal memuat daftar kos.");
      } finally {
        setLoading(false);
      }
    };

    fetchKos();
  }, [searchParams]);

  const counts = useMemo(() => countByFilter(kosList), [kosList]);

  const filteredKos = useMemo(() => {
    const [minPrice = "", maxPrice = ""] = priceRange
      ? priceRange.split("-")
      : ["", ""];
    return filterKosList(kosList, {
      filter,
      search: searchQuery,
      minPrice,
      maxPrice,
    });
  }, [kosList, filter, searchQuery, priceRange]);

  const handleFilterChange = (nextFilter: KosFilterType) => {
    setFilter(nextFilter);
    const params = new URLSearchParams(searchParams.toString());
    if (nextFilter === "all") {
      params.delete("gender");
    } else {
      params.set("gender", nextFilter);
    }
    const qs = params.toString();
    router.replace(qs ? `/society/list-kos?${qs}` : "/society/list-kos", {
      scroll: false,
    });
  };

  const openBookingModal = (kos: Kos) => {
    const token = getToken();
    if (!token) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("book", String(kos.id));
      const target = `/society/list-kos?${params.toString()}`;
      router.push(`/auth?redirect=${encodeURIComponent(target)}`);
      return;
    }

    setBookingKos(kos);
    setStartDate("");
    setEndDate("");
    setBookingError("");
  };

  const handleBooking = async () => {
    if (!bookingKos) return;
    const token = getToken();
    if (!token) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("book", String(bookingKos.id));
      const target = `/society/list-kos?${params.toString()}`;
      router.push(`/auth?redirect=${encodeURIComponent(target)}`);
      return;
    }

    if (!startDate || !endDate) {
      setBookingError("Tanggal mulai dan tanggal selesai wajib diisi.");
      return;
    }

    if (new Date(endDate) <= new Date(startDate)) {
      setBookingError("Tanggal selesai harus setelah tanggal mulai.");
      return;
    }

    setBookingSubmitting(true);
    setBookingError("");

    try {
      await apiRequest(
        "/bookings",
        "POST",
        {
          kos_id: bookingKos.id,
          start_date: startDate,
          end_date: endDate,
        },
        token
      );

      setFeedback({
        type: "success",
        text: `Booking untuk "${bookingKos.name}" berhasil diajukan! Cek statusnya di halaman Booking Saya.`,
      });
      setBookingKos(null);
    } catch (err: unknown) {
      setBookingError(
        err instanceof Error ? err.message : "Gagal melakukan booking."
      );
    } finally {
      setBookingSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-[#14342b]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#14342b]">
              Temukan Kos Pilihan Anda
            </h1>
            <p className="mt-1 text-sm text-[#5d7a71]">
              Bandingkan Kos Putri, Kos Putra, dan Kos Campur lalu ajukan booking langsung.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/society/booking")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#d5dfdb] bg-white px-4 py-2.5 text-sm font-semibold text-[#14342b] transition hover:bg-[#eaf4f0]"
          >
            <CalendarCheck className="h-4 w-4 text-[#1f6f5b]" />
            Lihat Booking Saya
          </button>
        </div>

        {/* Category cards */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {KOS_FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleFilterChange(opt.key)}
                className={`rounded-2xl border p-4 text-left transition ${
                  active
                    ? "border-[#14342b] bg-[#14342b] text-white shadow-md"
                    : "border-[#d5dfdb] bg-white text-[#14342b] hover:border-[#1f6f5b]"
                }`}
              >
                <span
                  className={`block text-xs font-medium ${
                    active ? "text-white/75" : "text-[#5d7a71]"
                  }`}
                >
                  {opt.label}
                </span>
                <span className="mt-1 block text-2xl font-extrabold">
                  {counts[opt.key]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter & Search Bar */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-[#d5dfdb] bg-white p-4 lg:grid-cols-[1fr_220px_auto] lg:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b857c]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama kos, lokasi, atau fasilitas..."
              className="w-full rounded-xl border border-[#d5dfdb] bg-[#f6f8f7] py-2.5 pl-10 pr-3 text-sm text-[#14342b] placeholder:text-[#8da19a] focus:border-[#1f6f5b] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            aria-label="Filter rentang harga"
            className="rounded-xl border border-[#d5dfdb] bg-[#f6f8f7] px-3.5 py-2.5 text-sm font-medium text-[#14342b] focus:border-[#1f6f5b] focus:bg-white focus:outline-none"
          >
            {PRICE_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2">
            {KOS_FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleFilterChange(opt.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-[#14342b] text-white"
                      : "border border-[#d5dfdb] bg-[#f6f8f7] text-[#35534a] hover:border-[#1f6f5b]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {feedback && (
          <div
            className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            <div className="flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
            {feedback.type === "success" && (
              <button
                type="button"
                onClick={() => router.push("/society/booking")}
                className="rounded-lg bg-[#14342b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1f6f5b]"
              >
                Buka Booking Saya
              </button>
            )}
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="rounded-2xl border border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
              Memuat daftar kos...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
              {error}
            </div>
          ) : filteredKos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d5dfdb] bg-white p-12 text-center">
              <Building2 className="mx-auto h-12 w-12 text-[#8da19a]" />
              <h2 className="mt-3 text-lg font-bold text-[#14342b]">
                Tidak ada kos sesuai pencarian
              </h2>
              <p className="mt-1 text-sm text-[#5d7a71]">
                Coba reset filter tipe kos, harga, atau kata kunci lokasi.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setPriceRange("");
                  handleFilterChange("all");
                }}
                className="mt-5 rounded-xl bg-[#14342b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredKos.map((kos) => (
                <KosCard
                  key={kos.id}
                  kos={kos}
                  mode="society"
                  onDetail={setDetailKos}
                  onBook={openBookingModal}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Detail Modal */}
      <KosDetailModal
        kos={detailKos}
        mode="society"
        onClose={() => setDetailKos(null)}
        onBook={openBookingModal}
      />

      {/* Booking Modal */}
      {bookingKos && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => !bookingSubmitting && setBookingKos(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#d5dfdb] bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${
                    getGenderMeta(bookingKos.gender).badgeClass
                  }`}
                >
                  {getGenderMeta(bookingKos.gender).label}
                </span>
                <h2 className="mt-2 text-xl font-bold capitalize text-[#14342b]">
                  Booking {bookingKos.name}
                </h2>
                <p className="mt-0.5 text-sm font-semibold text-[#1f6f5b]">
                  {formatRupiah(bookingKos.price_per_month)} / bulan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookingKos(null)}
                aria-label="Tutup modal booking"
                className="rounded-full p-1.5 text-[#5d7a71] hover:bg-[#f6f8f7]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {bookingError && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{bookingError}</span>
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5d7a71]">
                  Tanggal Mulai Sewa
                </label>
                <input
                  type="date"
                  min={todayStr}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-[#d5dfdb] px-4 py-2.5 text-sm text-[#14342b] focus:border-[#1f6f5b] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#5d7a71]">
                  Tanggal Selesai Sewa
                </label>
                <input
                  type="date"
                  min={startDate || todayStr}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-[#d5dfdb] px-4 py-2.5 text-sm text-[#14342b] focus:border-[#1f6f5b] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={bookingSubmitting}
                onClick={() => setBookingKos(null)}
                className="rounded-xl border border-[#d5dfdb] px-4 py-2.5 text-sm font-semibold text-[#35534a] hover:bg-[#f6f8f7]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={bookingSubmitting}
                onClick={handleBooking}
                className="inline-flex items-center gap-2 rounded-xl bg-[#14342b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b] disabled:opacity-60"
              >
                <CalendarCheck className="h-4 w-4 text-[#e9a23b]" />
                {bookingSubmitting ? "Mengirim..." : "Konfirmasi Booking"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ListKosSociety() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f8f7] text-[#14342b]">
          Memuat daftar kos...
        </div>
      }
    >
      <SocietyListKosContent />
    </Suspense>
  );
}
