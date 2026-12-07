"use client";

import { useMemo, useState } from "react";
import { Heart, MapPin, Star } from "lucide-react";
import { KOS_LIST, SEEKER_STATS, SEEKER_TRANSACTIONS } from "@/data/dashboard-mock";
import type { Facility, KosGender } from "@/types/dashboard";
import { Card, SectionTitle, StatCard, StatusBadge, rupiah } from "./ui";

const GENDERS: { id: KosGender; label: string }[] = [
  { id: "all", label: "Semua" }, { id: "male", label: "Putra" }, { id: "female", label: "Putri" },
];
const PRICES = [{ v: 0, l: "Semua harga" }, { v: 800000, l: "≤ Rp 800.000" }, { v: 1000000, l: "≤ Rp 1.000.000" }];
const FACILITIES: Facility[] = ["WiFi", "AC", "Kamar Mandi Dalam", "Parkir"];
const GENDER_LABEL: Record<KosGender, string> = { all: "Campur", male: "Putra", female: "Putri" };

export default function SeekerView() {
  const [query, setQuery] = useState("");
  const [gender, setGender] = useState<KosGender>("all");
  const [maxPrice, setMaxPrice] = useState(0);
  const [facs, setFacs] = useState<Facility[]>([]);
  const [saved, setSaved] = useState<string[]>(["k2"]);

  const results = useMemo(
    () =>
      KOS_LIST.filter((k) => {
        const q = query.trim().toLowerCase();
        return (
          (!q || `${k.name} ${k.location}`.toLowerCase().includes(q)) &&
          (gender === "all" || k.gender === gender || k.gender === "all") &&
          (!maxPrice || k.price <= maxPrice) &&
          facs.every((f) => k.facilities.includes(f))
        );
      }),
    [query, gender, maxPrice, facs]
  );

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">Halo, Rina 👋</h1>
        <p className="text-slate-500 dark:text-slate-400">Ini ringkasan pencarian kos Anda.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {SEEKER_STATS.map((s) => <StatCard key={s.id} stat={s} />)}
      </div>

      <Card className="p-5">
        <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari lokasi atau nama kos"
            className="rounded-lg border border-slate-200 bg-transparent px-3 py-2.5 text-sm outline-none focus:border-emerald-500 dark:border-slate-700"
          />
          <select
            value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="rounded-lg border border-slate-200 bg-transparent px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900"
          >
            {PRICES.map((p) => <option key={p.v} value={p.v}>{p.l}</option>)}
          </select>
          <div className="flex rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
            {GENDERS.map((g) => (
              <button key={g.id} onClick={() => setGender(g.id)}
                className={`flex-1 rounded-md py-1.5 text-sm ${gender === g.id ? "bg-white font-medium text-emerald-700 shadow-sm dark:bg-slate-700" : "text-slate-500"}`}>
                {g.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {FACILITIES.map((f) => (
            <button key={f} onClick={() => setFacs(toggle(facs, f))} aria-pressed={facs.includes(f)}
              className={`rounded-full border px-3 py-1 text-xs transition ${facs.includes(f) ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-200 text-slate-600 hover:border-emerald-500 dark:border-slate-700 dark:text-slate-300"}`}>
              {f}
            </button>
          ))}
        </div>
      </Card>

      <section>
        <SectionTitle title="Rekomendasi untuk Anda" hint={`${results.length} kos sesuai filter`} />
        {results.length === 0 ? (
          <Card className="p-10 text-center text-slate-500">Belum ada kos yang cocok. Coba longgarkan filter harga atau fasilitas.</Card>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((k) => (
              <Card key={k.id} className="group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
                <div className="relative">
                  <img src={k.image} alt={k.name} className="h-44 w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800">{GENDER_LABEL[k.gender]}</span>
                  <button onClick={() => setSaved(toggle(saved, k.id))} aria-label="Simpan kos"
                    className="absolute right-3 top-3 rounded-full bg-white/95 p-2">
                    <Heart size={16} className={saved.includes(k.id) ? "fill-red-500 text-red-500" : "text-slate-600"} />
                  </button>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold">{k.name}</h3>
                    <span className="flex items-center gap-1 text-sm"><Star size={14} className="fill-amber-400 text-amber-400" />{k.rating}</span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><MapPin size={14} />{k.location} · {k.distanceKm} km</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {k.facilities.slice(0, 3).map((f) => (
                      <span key={f} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{f}</span>
                    ))}
                  </div>
                  <p className="mt-4 text-lg font-bold text-emerald-700 dark:text-emerald-400">
                    {rupiah(k.price)}<span className="text-sm font-normal text-slate-500"> / bulan</span>
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionTitle title="Kos terdekat" hint="Pratinjau peta lokasi" />
          <Card className="relative h-72 overflow-hidden bg-emerald-50 dark:bg-slate-800">
            <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(#10b98133_1px,transparent_1px),linear-gradient(90deg,#10b98133_1px,transparent_1px)] [background-size:32px_32px]" />
            {results.map((k) => (
              <div key={k.id} style={{ left: `${k.mapPos.x}%`, top: `${k.mapPos.y}%` }} className="group absolute -translate-x-1/2 -translate-y-full">
                <MapPin size={30} className="fill-emerald-600 text-white drop-shadow" />
                <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-xs text-white group-hover:block">{k.name}</span>
              </div>
            ))}
          </Card>
        </section>

        <section>
          <SectionTitle title="Riwayat tagihan" />
          <Card className="divide-y divide-slate-100 dark:divide-slate-800">
            {SEEKER_TRANSACTIONS.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{t.title}</p>
                  <p className="text-xs text-slate-500">{t.invoice} · {t.date}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold">{rupiah(t.amount)}</p>
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))}
          </Card>
        </section>
      </div>
    </>
  );
}