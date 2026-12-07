"use client";

import { Building2, CalendarCheck, Eye, ImageIcon, MapPin, Pencil, Trash2 } from "lucide-react";
import { getImageUrl, type Kos } from "@/app/lib/api";
import { formatRupiah, getGenderMeta } from "@/app/lib/kos-utils";

interface KosCardProps {
  kos: Kos;
  mode: "owner" | "society";
  onDetail: (kos: Kos) => void;
  onEdit?: (kosId: number) => void;
  onDelete?: (kos: Kos) => void;
  onBook?: (kos: Kos) => void;
  busy?: boolean;
}

export default function KosCard({
  kos,
  mode,
  onDetail,
  onEdit,
  onDelete,
  onBook,
  busy = false,
}: KosCardProps) {
  const genderMeta = getGenderMeta(kos.gender);
  const coverUrl = getImageUrl(kos.images?.[0]?.file);
  const photoCount = kos.images?.length ?? 0;
  const facilities = kos.facilities ?? [];
  const visibleFacilities = facilities.slice(0, 4);
  const extraFacilities = facilities.length - visibleFacilities.length;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[#d5dfdb] bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#14342b]/10 ${genderMeta.cardAccentClass}`}
    >
      {/* Thumbnail */}
      <div
        onClick={() => onDetail(kos)}
        className="relative h-48 w-full cursor-pointer overflow-hidden bg-[#eef3f1]"
      >
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={kos.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#6b857c]">
            <Building2 className="h-9 w-9 opacity-60" />
            <span className="text-xs font-medium">Belum ada foto</span>
          </div>
        )}

        {/* Gender badge */}
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-sm ${genderMeta.badgeClass}`}
        >
          <span className={`h-2 w-2 rounded-full ${genderMeta.dotClass}`} />
          {genderMeta.label}
        </span>

        {/* Photo count */}
        {photoCount > 0 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#14342b]/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            <ImageIcon className="h-3.5 w-3.5" />
            {photoCount} foto
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <h3
            onClick={() => onDetail(kos)}
            className="cursor-pointer text-lg font-bold capitalize leading-snug text-[#14342b] transition hover:text-[#1f6f5b] line-clamp-1"
          >
            {kos.name}
          </h3>
        </div>

        <p className="mt-1.5 flex items-start gap-1.5 text-sm text-[#5d7a71] line-clamp-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6f5b]" />
          <span>{kos.address}</span>
        </p>

        <div className="mt-4 flex items-baseline justify-between border-y border-[#edf2f0] py-3">
          <div>
            <span className="block text-[11px] font-medium uppercase tracking-wide text-[#6b857c]">
              Harga Sewa
            </span>
            <p className="text-lg font-extrabold text-[#14342b]">
              {formatRupiah(kos.price_per_month)}
              <span className="text-xs font-normal text-[#6b857c]"> / bulan</span>
            </p>
          </div>
          <span className="rounded-lg bg-[#f6f8f7] px-2.5 py-1 text-xs font-medium text-[#5d7a71]">
            {genderMeta.shortLabel}
          </span>
        </div>

        {/* Facilities */}
        <div className="mt-3 flex-1">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#6b857c]">
            Fasilitas
          </p>
          {facilities.length > 0 ? (
            <ul className="flex flex-wrap gap-1.5">
              {visibleFacilities.map((f) => (
                <li
                  key={f.id}
                  className="rounded-full border border-[#d5dfdb] bg-[#f6f8f7] px-2.5 py-1 text-xs font-medium text-[#2d4d43]"
                >
                  {f.facility}
                </li>
              ))}
              {extraFacilities > 0 && (
                <li className="rounded-full bg-[#eaf4f0] px-2.5 py-1 text-xs font-semibold text-[#1f6f5b]">
                  +{extraFacilities} lainnya
                </li>
              )}
            </ul>
          ) : (
            <p className="text-xs italic text-[#8da19a]">Belum ada fasilitas dicantumkan</p>
          )}
        </div>

        {/* Actions */}
        {mode === "owner" ? (
          <div className="mt-5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => onDetail(kos)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#d5dfdb] bg-white px-2.5 py-2 text-xs font-semibold text-[#14342b] transition hover:bg-[#eaf4f0]"
            >
              <Eye className="h-3.5 w-3.5" />
              Detail
            </button>
            <button
              type="button"
              onClick={() => onEdit?.(kos.id)}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#14342b] px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1f6f5b]"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete?.(kos)}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-red-500 px-2.5 py-2 text-xs font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Hapus
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-[1fr_1.4fr] gap-2.5">
            <button
              type="button"
              onClick={() => onDetail(kos)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#d5dfdb] bg-white px-3 py-2.5 text-sm font-semibold text-[#14342b] transition hover:bg-[#eaf4f0]"
            >
              <Eye className="h-4 w-4" />
              Detail
            </button>
            <button
              type="button"
              onClick={() => onBook?.(kos)}
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14342b] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CalendarCheck className="h-4 w-4 text-[#e9a23b]" />
              {busy ? "Memproses..." : "Booking"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
