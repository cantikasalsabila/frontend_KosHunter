"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import Navbar from "@/components/navbar";
import KosCard from "@/components/kos-card";
import KosDetailModal from "@/components/kos-detail-modal";
import {
  apiRequest,
  clearAuthStorage,
  getToken,
  type Kos,
  type KosFilterType,
  type User,
} from "@/app/lib/api";
import {
  countByFilter,
  filterKosList,
  KOS_FILTER_OPTIONS,
  parseFilterParam,
} from "@/app/lib/kos-utils";

function OwnerListKosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [kosList, setKosList] = useState<Kos[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<KosFilterType>(() =>
    parseFilterParam(searchParams.get("gender"))
  );

  const [detailKos, setDetailKos] = useState<Kos | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Kos | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    const param = searchParams.get("gender");
    if (param !== null) {
      setFilter(parseFilterParam(param));
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchOwnerData = async () => {
      const token = getToken();
      if (!token) {
        router.push(
          `/auth?redirect=${encodeURIComponent(
            window.location.pathname + window.location.search
          )}`
        );
        return;
      }

      try {
        const [me, allKos] = await Promise.all([
          apiRequest<User>("/me", "GET", undefined, token),
          apiRequest<Kos[]>("/kos", "GET", undefined, token),
        ]);

        localStorage.setItem("role", me.role);
        localStorage.setItem("user", JSON.stringify(me));

        if (me.role !== "owner") {
          router.replace("/society/list-kos");
          return;
        }

        const owned = (Array.isArray(allKos) ? allKos : []).filter(
          (item) => item.user_id === me.id || item.user?.id === me.id
        );
        setKosList(owned);
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 401) {
          clearAuthStorage();
          router.push(
            `/auth?redirect=${encodeURIComponent(
              window.location.pathname + window.location.search
            )}`
          );
          return;
        }
        setError(
          err instanceof Error ? err.message : "Gagal memuat daftar kos."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOwnerData();
  }, [router]);

  const counts = useMemo(() => countByFilter(kosList), [kosList]);

  const filteredKos = useMemo(
    () =>
      filterKosList(kosList, {
        filter,
        search: searchQuery,
      }),
    [kosList, filter, searchQuery]
  );

  const handleFilterChange = (nextFilter: KosFilterType) => {
    setFilter(nextFilter);
    const params = new URLSearchParams(searchParams.toString());
    if (nextFilter === "all") {
      params.delete("gender");
    } else {
      params.set("gender", nextFilter);
    }
    const qs = params.toString();
    router.replace(qs ? `/owner/list-kos?${qs}` : "/owner/list-kos", {
      scroll: false,
    });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const token = getToken();
    if (!token) {
      router.push("/auth");
      return;
    }

    setDeletingId(deleteTarget.id);
    setFeedback(null);
    try {
      await apiRequest(`/kos/${deleteTarget.id}`, "DELETE", undefined, token);
      setKosList((prev) => prev.filter((k) => k.id !== deleteTarget.id));
      setFeedback({
        type: "success",
        text: `Kos "${deleteTarget.name}" berhasil dihapus.`,
      });
      setDeleteTarget(null);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus kos.",
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-[#14342b]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#14342b]">
              Kelola Daftar Kos Anda
            </h1>
            <p className="mt-1 text-sm text-[#5d7a71]">
              Atur properti Kos Putri, Kos Putra, dan Kos Campur milik Anda dalam satu tempat.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/owner/add-kos")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#14342b] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f6f5b]"
          >
            <Plus className="h-4 w-4 text-[#e9a23b]" />
            Tambah Kos Baru
          </button>
        </div>

        {/* Summary cards by Kos type */}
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
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#d5dfdb] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {KOS_FILTER_OPTIONS.map((opt) => {
              const active = filter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleFilterChange(opt.key)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#14342b] text-white"
                      : "border border-[#d5dfdb] bg-[#f6f8f7] text-[#35534a] hover:border-[#1f6f5b]"
                  }`}
                >
                  {opt.label} ({counts[opt.key]})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b857c]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, alamat, fasilitas..."
              className="w-full rounded-xl border border-[#d5dfdb] bg-[#f6f8f7] py-2 pl-10 pr-3 text-sm text-[#14342b] placeholder:text-[#8da19a] focus:border-[#1f6f5b] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Feedback Alert */}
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

        {/* Content */}
        <div className="mt-6">
          {loading ? (
            <div className="rounded-2xl border border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
              Memuat data kos...
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
              {error}
            </div>
          ) : filteredKos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d5dfdb] bg-white p-12 text-center">
              <Building2 className="mx-auto h-12 w-12 text-[#8da19a]" />
              <h2 className="mt-3 text-lg font-bold text-[#14342b]">
                {kosList.length === 0
                  ? "Belum ada kos terdaftar"
                  : "Tidak ada kos yang cocok dengan filter"}
              </h2>
              <p className="mt-1 text-sm text-[#5d7a71]">
                {kosList.length === 0
                  ? "Tambahkan kos pertama Anda (Kos Putri, Kos Putra, atau Kos Campur)."
                  : "Coba ubah filter tipe kos atau kata kunci pencarian."}
              </p>
              <button
                type="button"
                onClick={() =>
                  kosList.length === 0
                    ? router.push("/owner/add-kos")
                    : (setSearchQuery(""), handleFilterChange("all"))
                }
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#14342b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
              >
                {kosList.length === 0 ? (
                  <>
                    <Plus className="h-4 w-4 text-[#e9a23b]" />
                    Tambah Kos Sekarang
                  </>
                ) : (
                  "Tampilkan Semua Kos"
                )}
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredKos.map((kos) => (
                <KosCard
                  key={kos.id}
                  kos={kos}
                  mode="owner"
                  onDetail={setDetailKos}
                  onEdit={(id) => router.push(`/owner/edit-kos/${id}`)}
                  onDelete={setDeleteTarget}
                  busy={deletingId === kos.id}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Detail Modal */}
      <KosDetailModal
        kos={detailKos}
        mode="owner"
        onClose={() => setDetailKos(null)}
        onEdit={(id) => router.push(`/owner/edit-kos/${id}`)}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => !deletingId && setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#d5dfdb] bg-white p-6 shadow-2xl"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <Trash2 className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-[#14342b]">
              Hapus Kos Ini?
            </h3>
            <p className="mt-2 text-sm text-[#5d7a71]">
              Anda yakin ingin menghapus{" "}
              <span className="font-semibold text-[#14342b]">
                {deleteTarget.name}
              </span>
              ? Semua foto dan fasilitas terkait juga akan terhapus permanen.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-[#d5dfdb] px-4 py-2.5 text-sm font-semibold text-[#35534a] hover:bg-[#f6f8f7]"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={confirmDelete}
                className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
              >
                {deletingId ? "Menghapus..." : "Ya, Hapus Kos"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ListKosOwner() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f8f7] text-[#14342b]">
          Memuat daftar kos...
        </div>
      }
    >
      <OwnerListKosContent />
    </Suspense>
  );
}
