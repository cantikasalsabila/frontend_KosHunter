"use client";

import { useEffect, useState } from "react";
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageSquare,
  Pencil,
  Phone,
  User,
  X,
} from "lucide-react";
import { apiRequest, getImageUrl, type Kos, type Review } from "@/app/lib/api";
import { formatRupiah, getGenderMeta } from "@/app/lib/kos-utils";

interface KosDetailModalProps {
  kos: Kos | null;
  mode: "owner" | "society";
  onClose: () => void;
  onBook?: (kos: Kos) => void;
  onEdit?: (kosId: number) => void;
}

export default function KosDetailModal({
  kos,
  mode,
  onClose,
  onBook,
  onEdit,
}: KosDetailModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    setActiveImageIdx(0);
    if (!kos) {
      setReviews([]);
      return;
    }

    let cancelled = false;
    const fetchReviews = async () => {
      setLoadingReviews(true);
      try {
        const data = await apiRequest<Review[]>(`/kos/${kos.id}/reviews`);
        if (!cancelled) {
          setReviews(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) setReviews([]);
      } finally {
        if (!cancelled) setLoadingReviews(false);
      }
    };
    fetchReviews();

    return () => {
      cancelled = true;
    };
  }, [kos]);

  if (!kos) return null;

  const genderMeta = getGenderMeta(kos.gender);
  const images = kos.images ?? [];
  const activeImage = getImageUrl(images[activeImageIdx]?.file);

  const prevImage = () =>
    setActiveImageIdx((i) => (i === 0 ? images.length - 1 : i - 1));
  const nextImage = () =>
    setActiveImageIdx((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#d5dfdb] bg-white shadow-2xl"
      >
        {/* Header Image Gallery */}
        <div className="relative h-64 w-full bg-[#eef3f1] sm:h-80">
          {activeImage ? (
            <img
              src={activeImage}
              alt={kos.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#6b857c]">
              <Building2 className="h-12 w-12 opacity-60" />
              <span className="text-sm">Belum ada foto kos</span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#14342b] shadow-md transition hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>

          <span
            className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm ${genderMeta.badgeClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${genderMeta.dotClass}`} />
            {genderMeta.label} · {genderMeta.shortLabel}
          </span>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Foto sebelumnya"
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition hover:bg-black/70"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Foto berikutnya"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white transition hover:bg-black/70"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/45 px-3 py-1.5">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`Pilih foto ${idx + 1}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeImageIdx ? "w-5 bg-[#e9a23b]" : "w-2 bg-white/70"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto border-b border-[#edf2f0] bg-[#f6f8f7] px-6 py-3">
            {images.map((img, idx) => {
              const url = getImageUrl(img.file);
              if (!url) return null;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    idx === activeImageIdx
                      ? "border-[#14342b]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>
        )}

        {/* Content */}
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#edf2f0] pb-5 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-2xl font-bold capitalize text-[#14342b]">
                {kos.name}
              </h2>
              <p className="mt-1.5 flex items-start gap-2 text-sm text-[#5d7a71]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6f5b]" />
                <span>{kos.address}</span>
              </p>
              <p className="mt-2 text-xs text-[#6b857c]">{genderMeta.description}</p>
            </div>
            <div className="shrink-0 rounded-2xl bg-[#f6f8f7] px-4 py-3 text-left sm:text-right">
              <span className="block text-xs font-medium text-[#6b857c]">
                Biaya Sewa
              </span>
              <span className="text-xl font-extrabold text-[#14342b]">
                {formatRupiah(kos.price_per_month)}
              </span>
              <span className="block text-xs text-[#6b857c]">per bulan</span>
            </div>
          </div>

          {/* Owner info */}
          {kos.user && (
            <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#d5dfdb] bg-[#f6f8f7] px-4 py-3 text-sm text-[#2d4d43]">
              <span className="inline-flex items-center gap-2 font-medium">
                <User className="h-4 w-4 text-[#1f6f5b]" />
                Pemilik: {kos.user.name}
              </span>
              {kos.user.phone && (
                <span className="inline-flex items-center gap-2 text-[#5d7a71]">
                  <Phone className="h-4 w-4 text-[#1f6f5b]" />
                  {kos.user.phone}
                </span>
              )}
            </div>
          )}

          {/* Facilities */}
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-[#14342b]">
              Fasilitas Kos
            </h3>
            {kos.facilities && kos.facilities.length > 0 ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {kos.facilities.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2 rounded-xl border border-[#d5dfdb] bg-[#f6f8f7] px-3.5 py-2.5 text-sm font-medium text-[#2d4d43]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1f6f5b]" />
                    <span>{f.facility}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#6b857c]">
                Pemilik belum menambahkan daftar fasilitas.
              </p>
            )}
          </div>

          {/* Reviews */}
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#14342b]">
              <MessageSquare className="h-4 w-4 text-[#1f6f5b]" />
              Ulasan Penghuni ({reviews.length})
            </h3>
            {loadingReviews ? (
              <p className="text-sm text-[#6b857c]">Memuat ulasan...</p>
            ) : reviews.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#d5dfdb] p-4 text-center text-sm text-[#6b857c]">
                Belum ada ulasan untuk kos ini.
              </p>
            ) : (
              <div className="space-y-2.5">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-xl border border-[#d5dfdb] bg-[#f6f8f7] p-3.5"
                  >
                    <p className="text-sm text-[#14342b]">{r.comment}</p>
                    <p className="mt-1 text-xs font-medium text-[#5d7a71]">
                      — {r.user?.name || "Penghuni"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap justify-end gap-3 border-t border-[#edf2f0] pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#d5dfdb] px-5 py-2.5 text-sm font-semibold text-[#35534a] transition hover:bg-[#f6f8f7]"
            >
              Tutup
            </button>
            {mode === "society" && onBook && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBook(kos);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#14342b] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
              >
                <CalendarCheck className="h-4 w-4 text-[#e9a23b]" />
                Booking Sekarang
              </button>
            )}
            {mode === "owner" && onEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(kos.id);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#14342b] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
              >
                <Pencil className="h-4 w-4 text-[#e9a23b]" />
                Edit Kos Ini
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
