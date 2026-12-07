import { Building2, BedDouble, FileText, Heart, Percent, Receipt, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import type { PaymentStatus, PropertyStatus, RequestStatus, Stat, StatIcon } from "@/types/dashboard";

export const rupiah = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
      {hint && <p className="text-sm text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

const STAT_ICONS: Record<StatIcon, typeof Wallet> = {
  building: Building2, percent: Percent, wallet: Wallet, bed: BedDouble, heart: Heart, file: FileText, receipt: Receipt,
};

export function StatCard({ stat }: { stat: Stat }) {
  const Icon = STAT_ICONS[stat.icon];
  const up = stat.trend > 0;
  const flat = stat.trend === 0;
  const Trend = up ? TrendingUp : TrendingDown;
  return (
    <Card className="p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <Icon className="h-4.5 w-4.5" size={18} />
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
      <p className={`mt-1 inline-flex items-center gap-1 text-xs font-medium ${flat ? "text-slate-400" : up ? "text-emerald-600" : "text-red-500"}`}>
        {!flat && <Trend size={14} />}
        {flat ? "Tidak berubah" : `${up ? "+" : ""}${stat.trend}% dari bulan lalu`}
      </p>
    </Card>
  );
}

type AnyStatus = PropertyStatus | PaymentStatus | RequestStatus;
const BADGES: Record<AnyStatus, { label: string; cls: string }> = {
  occupied: { label: "Terisi", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" },
  paid: { label: "Lunas", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" },
  approved: { label: "Disetujui", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" },
  maintenance: { label: "Perawatan", cls: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400" },
  pending: { label: "Menunggu", cls: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400" },
  vacant: { label: "Kosong", cls: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400" },
  cancelled: { label: "Batal", cls: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400" },
  rejected: { label: "Ditolak", cls: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400" },
};

export function StatusBadge({ status }: { status: AnyStatus }) {
  const b = BADGES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${b.cls}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {b.label}
    </span>
  );
}