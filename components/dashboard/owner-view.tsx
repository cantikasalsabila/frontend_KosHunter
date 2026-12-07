"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { OWNER_PAYMENTS, OWNER_STATS, PROPERTIES, REQUESTS } from "@/data/dashboard-mock";
import type { PropertyStatus, RentRequest } from "@/types/dashboard";
import { Card, SectionTitle, StatCard, StatusBadge, rupiah } from "./ui";

type Filter = "all" | PropertyStatus;
const TABS: { id: Filter; label: string }[] = [
  { id: "all", label: "Semua" }, { id: "occupied", label: "Terisi" },
  { id: "vacant", label: "Kosong" }, { id: "maintenance", label: "Perawatan" },
];

export default function OwnerView() {
  const [filter, setFilter] = useState<Filter>("all");
  const [requests, setRequests] = useState<RentRequest[]>(REQUESTS);

  const rows = PROPERTIES.filter((p) => filter === "all" || p.status === filter);
  const decide = (id: string, status: "approved" | "rejected") =>
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  const pending = requests.filter((r) => r.status === "pending").length;

  return (
    <>
      <div>
        <h1 className="text-2xl font-bold">Halo, Budi 👋</h1>
        <p className="text-slate-500 dark:text-slate-400">
          {pending > 0 ? `${pending} permintaan sewa menunggu keputusan Anda.` : "Semua permintaan sewa sudah ditanggapi."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {OWNER_STATS.map((s) => <StatCard key={s.id} stat={s} />)}
      </div>

      <section>
        <SectionTitle title="Properti saya" hint="Status kamar saat ini" />
        <Card>
          <div className="flex gap-2 overflow-x-auto border-b border-slate-100 p-3 dark:border-slate-800">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setFilter(t.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm ${filter === t.id ? "bg-emerald-600 text-white" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Kamar</th>
                  <th className="px-4 py-3 font-medium">Penyewa</th>
                  <th className="px-4 py-3 font-medium">Harga / bulan</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3"><p className="font-medium">{p.room}</p><p className="text-xs text-slate-500">{p.name}</p></td>
                    <td className="px-4 py-3">{p.tenant ?? <span className="text-slate-400">Belum ada</span>}</td>
                    <td className="px-4 py-3">{rupiah(p.price)}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <SectionTitle title="Permintaan sewa baru" />
          <Card className="divide-y divide-slate-100 dark:divide-slate-800">
            {requests.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-medium">{r.applicant}</p>
                  <p className="text-xs text-slate-500">Kamar {r.room} · mulai {r.startDate} · {r.durationMonths} bulan</p>
                </div>
                {r.status === "pending" ? (
                  <div className="flex gap-2">
                    <button onClick={() => decide(r.id, "rejected")} className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10">
                      <X size={14} /> Tolak
                    </button>
                    <button onClick={() => decide(r.id, "approved")} className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm text-white hover:bg-emerald-700">
                      <Check size={14} /> Setujui
                    </button>
                  </div>
                ) : (
                  <StatusBadge status={r.status} />
                )}
              </div>
            ))}
          </Card>
        </section>

        <section>
          <SectionTitle title="Pembayaran terbaru" />
          <Card className="divide-y divide-slate-100 dark:divide-slate-800">
            {OWNER_PAYMENTS.map((t) => (
              <div key={t.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{t.counterparty}</p>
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