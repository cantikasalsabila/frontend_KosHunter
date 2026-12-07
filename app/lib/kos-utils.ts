import type { Kos, KosFilterType, KosGender } from "./api";

export interface GenderMeta {
  value: KosGender;
  filterKey: Exclude<KosFilterType, "all">;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
  dotClass: string;
  cardAccentClass: string;
}

export const KOS_GENDER_META: Record<KosGender, GenderMeta> = {
  female: {
    value: "female",
    filterKey: "female",
    label: "Kos Putri",
    shortLabel: "Khusus Putri",
    description: "Lingkungan aman dan nyaman khusus penghuni putri.",
    badgeClass: "bg-rose-50 text-rose-700 border border-rose-200",
    dotClass: "bg-rose-500",
    cardAccentClass: "border-t-4 border-t-rose-400",
  },
  male: {
    value: "male",
    filterKey: "male",
    label: "Kos Putra",
    shortLabel: "Khusus Putra",
    description: "Hunian strategis dan praktis khusus penghuni putra.",
    badgeClass: "bg-sky-50 text-sky-700 border border-sky-200",
    dotClass: "bg-sky-500",
    cardAccentClass: "border-t-4 border-t-sky-400",
  },
  all: {
    value: "all",
    filterKey: "campur",
    label: "Kos Campur",
    shortLabel: "Putra & Putri",
    description: "Terbuka untuk penghuni putra maupun putri.",
    badgeClass: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    dotClass: "bg-emerald-500",
    cardAccentClass: "border-t-4 border-t-emerald-500",
  },
};

export const KOS_FILTER_OPTIONS: {
  key: KosFilterType;
  label: string;
  genderMatch?: KosGender;
}[] = [
  { key: "all", label: "Semua Kos" },
  { key: "female", label: "Kos Putri", genderMatch: "female" },
  { key: "male", label: "Kos Putra", genderMatch: "male" },
  { key: "campur", label: "Kos Campur", genderMatch: "all" },
];

export const FACILITY_PRESETS = [
  "WiFi",
  "AC",
  "Kamar Mandi Dalam",
  "Kasur & Lemari",
  "Dapur Bersama",
  "Parkir Motor",
  "Parkir Mobil",
  "Laundry",
  "CCTV 24 Jam",
];

/**
 * Normalizes query param or saved filter string to KosFilterType.
 * Note: empty / null / "all" means show ALL kos types, while "campur" means Kos Campur (gender === "all").
 */
export function parseFilterParam(param?: string | null): KosFilterType {
  if (!param) return "all";
  const normalized = param.toLowerCase();
  if (normalized === "female" || normalized === "putri") return "female";
  if (normalized === "male" || normalized === "putra") return "male";
  if (normalized === "campur") return "campur";
  return "all";
}

export function genderToFilterParam(gender?: string | null): KosFilterType {
  if (gender === "female") return "female";
  if (gender === "male") return "male";
  if (gender === "all") return "campur";
  return "all";
}

export function getGenderMeta(gender?: string | null): GenderMeta {
  if (gender === "female") return KOS_GENDER_META.female;
  if (gender === "male") return KOS_GENDER_META.male;
  return KOS_GENDER_META.all;
}

export function filterKosList(
  list: Kos[],
  options: {
    filter: KosFilterType;
    search?: string;
    minPrice?: string;
    maxPrice?: string;
  }
): Kos[] {
  const { filter, search = "", minPrice = "", maxPrice = "" } = options;
  const q = search.trim().toLowerCase();
  const min = minPrice ? Number(minPrice) : null;
  const max = maxPrice ? Number(maxPrice) : null;

  return list.filter((kos) => {
    if (filter === "female" && kos.gender !== "female") return false;
    if (filter === "male" && kos.gender !== "male") return false;
    if (filter === "campur" && kos.gender !== "all") return false;

    if (q) {
      const inName = kos.name?.toLowerCase().includes(q);
      const inAddr = kos.address?.toLowerCase().includes(q);
      const inFac = kos.facilities?.some((f) =>
        f.facility.toLowerCase().includes(q)
      );
      if (!inName && !inAddr && !inFac) return false;
    }

    const price = Number(kos.price_per_month || 0);
    if (min !== null && !Number.isNaN(min) && price < min) return false;
    if (max !== null && !Number.isNaN(max) && price > max) return false;

    return true;
  });
}

export function countByFilter(list: Kos[]): Record<KosFilterType, number> {
  return {
    all: list.length,
    female: list.filter((k) => k.gender === "female").length,
    male: list.filter((k) => k.gender === "male").length,
    campur: list.filter((k) => k.gender === "all").length,
  };
}

export function formatRupiah(value: string | number): string {
  const num = Number(value || 0);
  return `Rp ${num.toLocaleString("id-ID")}`;
}

export function formatDateId(dateStr: string): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
