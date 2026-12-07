"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Trash2,
} from "lucide-react";
import Navbar from "@/components/navbar";
import {
  apiRequest,
  clearAuthStorage,
  getImageUrl,
  getToken,
  type Booking,
} from "@/app/lib/api";
import { formatDateId, formatRupiah, getGenderMeta } from "@/app/lib/kos-utils";

type StatusFilter = "all" | "pending" | "accept" | "reject";

const STATUS_BADGE: Record<Booking["status"], { label: string; cls: string }> = {
  pending: {
    label: "Menunggu Konfirmasi",
    cls: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  accept: {
    label: "Diterima",
    cls: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  },
  reject: {
    label: "Ditolak",
    cls: "bg-red-50 text-red-700 border border-red-200",
  },
};

export default function SocietyBookingPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const fetchBookings = async () => {
      const token = getToken();
      if (!token) {
        router.push("/auth?redirect=/society/booking");
        return;
      }

      try {
        const data = await apiRequest<Booking[]>(
          "/bookings",
          "GET",
          undefined,
          token
        );
        setBookings(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 401) {
          clearAuthStorage();
          router.push("/auth?redirect=/society/booking");
          return;
        }
        setFeedback({
          type: "error",
          text:
            err instanceof Error ? err.message : "Gagal memuat data booking.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [router]);

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    const token = getToken();
    if (!token) return router.push("/auth");

    setCancellingId(cancelTarget.id);
    setFeedback(null);
    try {
      await apiRequest(`/bookings/${cancelTarget.id}`, "DELETE", undefined, token);
      setBookings((prev) => prev.filter((b) => b.id !== cancelTarget.id));
      setFeedback({
        type: "success",
        text: `Booking untuk "${cancelTarget.kos?.name}" berhasil dibatalkan.`,
      });
      setCancelTarget(null);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Gagal membatalkan booking.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  const counts = useMemo(
    () => ({
      all: bookings.length,
      pending: bookings.filter((b) => b.status === "pending").length,
      accept: bookings.filter((b) => b.status === "accept").length,
      reject: bookings.filter((b) => b.status === "reject").length,
    }),
    [bookings]
  );

  const filteredBookings = useMemo(
    () =>
      statusFilter === "all"
        ? bookings
        : bookings.filter((b) => b.status === statusFilter),
    [bookings, statusFilter]
  );

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-[#14342b]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#14342b]">
              Booking Kos Saya
            </h1>
            <p className="mt-1 text-sm text-[#5d7a71]">
              Pantau status pengajuan sewa kos Anda dan kelola pesanan aktif.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/society/list-kos")}
            className="rounded-xl bg-[#14342b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
          >
            Cari Kos Lainnya
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {(
            [
              { id: "all", label: "Semua" },
              { id: "pending", label: "Menunggu" },
              { id: "accept", label: "Diterima" },
              { id: "reject", label: "Ditolak" },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  active
                    ? "bg-[#14342b] text-white"
                    : "border border-[#d5dfdb] bg-white text-[#35534a] hover:border-[#1f6f5b]"
                }`}
              >
                {tab.label} ({counts[tab.id]})
              </button>
            );
          })}
        </div>

        {feedback && (
          <div
            className={`mt-5 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="mt-6">
          {loading ? (
            <div className="rounded-2xl border border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
              Memuat data booking...
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d5dfdb] bg-white p-12 text-center">
              <Building2 className="mx-auto h-12 w-12 text-[#8da19a]" />
              <p className="mt-3 text-base font-semibold text-[#14342b]">
                Belum ada booking pada kategori ini.
              </p>
              <button
                type="button"
                onClick={() => router.push("/society/list-kos")}
                className="mt-4 rounded-xl bg-[#14342b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
              >
                Jelajahi Daftar Kos
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBookings.map((booking) => {
                const imgUrl = getImageUrl(booking.kos?.images?.[0]?.file);
                const genderMeta = getGenderMeta(booking.kos?.gender);
                const statusMeta =
                  STATUS_BADGE[booking.status] ?? STATUS_BADGE.pending;

                return (
                  <article
                    key={booking.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#d5dfdb] bg-white shadow-sm"
                  >
                    <div className="relative h-44 bg-[#eef3f1]">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={booking.kos?.name || "Foto kos"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#8da19a]">
                          <Building2 className="h-10 w-10" />
                        </div>
                      )}
                      <span
                        className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${genderMeta.badgeClass}`}
                      >
                        {genderMeta.label}
                      </span>
                      <span
                        className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.cls}`}
                      >
                        {statusMeta.label}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <h2 className="text-lg font-bold capitalize text-[#14342b]">
                        {booking.kos?.name}
                      </h2>
                      <p className="mt-1 flex items-start gap-1.5 text-xs text-[#5d7a71]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1f6f5b]" />
                        {booking.kos?.address}
                      </p>
                      <p className="mt-2.5 text-base font-extrabold text-[#14342b]">
                        {formatRupiah(booking.kos?.price_per_month || 0)}
                        <span className="text-xs font-normal text-[#6b857c]">
                          {" "}
                          / bulan
                        </span>
                      </p>

                      <div className="mt-4 space-y-1.5 rounded-xl border border-[#edf2f0] bg-[#f6f8f7] p-3 text-xs text-[#2d4d43]">
                        <p className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-[#1f6f5b]" />
                          Mulai: {formatDateId(booking.start_date)}
                        </p>
                        <p className="flex items-center gap-2">
                          <Calendar className="h-3.5 w-3.5 text-[#1f6f5b]" />
                          Selesai: {formatDateId(booking.end_date)}
                        </p>
                      </div>

                      <div className="mt-4 flex gap-2 pt-1">
                        {booking.status === "accept" && (
                          <button
                            type="button"
                            onClick={() => router.push("/society/review")}
                            className="flex-1 rounded-xl bg-[#14342b] py-2.5 text-xs font-semibold text-white transition hover:bg-[#1f6f5b]"
                          >
                            Beri Ulasan
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setCancelTarget(booking)}
                          disabled={cancellingId === booking.id}
                          className="flex-1 rounded-xl border border-red-200 bg-red-50 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          Batalkan Booking
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => !cancellingId && setCancelTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#d5dfdb] bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#14342b]">
              Batalkan Booking Ini?
            </h3>
            <p className="mt-2 text-sm text-[#5d7a71]">
              Booking untuk{" "}
              <span className="font-semibold text-[#14342b]">
                {cancelTarget.kos?.name}
              </span>{" "}
              akan dibatalkan dan dihapus.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={() => setCancelTarget(null)}
                className="rounded-xl border border-[#d5dfdb] px-4 py-2.5 text-sm font-semibold text-[#35534a] hover:bg-[#f6f8f7]"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={confirmCancel}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {cancellingId ? "Membatalkan..." : "Ya, Batalkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
