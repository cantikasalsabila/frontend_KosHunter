"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  MapPin,
  MessageSquareText,
  Pencil,
  Send,
  Trash2,
} from "lucide-react";
import Navbar from "@/components/navbar";
import {
  apiRequest,
  clearAuthStorage,
  getImageUrl,
  getToken,
  type Booking,
  type Kos,
  type Review,
  type User,
} from "@/app/lib/api";
import { getGenderMeta } from "@/app/lib/kos-utils";

export default function SocietyReviewPage() {
  const router = useRouter();

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [acceptedBookings, setAcceptedBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<Record<number, Review[]>>({});
  const [commentInput, setCommentInput] = useState<Record<number, string>>({});
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const fetchInitial = async () => {
      const token = getToken();
      if (!token) {
        router.push("/auth?redirect=/society/review");
        return;
      }

      try {
        const [me, allBookings] = await Promise.all([
          apiRequest<User>("/me", "GET", undefined, token),
          apiRequest<Booking[]>("/bookings", "GET", undefined, token),
        ]);

        setCurrentUser(me);
        if (me.role !== "society") {
          router.replace("/owner/review");
          return;
        }

        const accepted = (Array.isArray(allBookings) ? allBookings : []).filter(
          (b) => b.status === "accept" && b.kos
        );
        setAcceptedBookings(accepted);

        const uniqueKosIds = Array.from(
          new Set(accepted.map((b) => b.kos.id))
        );
        const entries = await Promise.all(
          uniqueKosIds.map(async (kosId) => {
            try {
              const list = await apiRequest<Review[]>(
                `/kos/${kosId}/reviews`,
                "GET",
                undefined,
                token
              );
              return [kosId, Array.isArray(list) ? list : []] as const;
            } catch {
              return [kosId, []] as const;
            }
          })
        );
        setReviews(Object.fromEntries(entries));
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 401) {
          clearAuthStorage();
          router.push("/auth?redirect=/society/review");
          return;
        }
        setFeedback({
          type: "error",
          text: err instanceof Error ? err.message : "Gagal memuat data ulasan.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchInitial();
  }, [router]);

  const uniqueKosList = useMemo(() => {
    const map = new Map<number, Kos>();
    for (const b of acceptedBookings) {
      if (b.kos && !map.has(b.kos.id)) {
        map.set(b.kos.id, b.kos);
      }
    }
    return Array.from(map.values());
  }, [acceptedBookings]);

  const refreshKosReviews = async (kosId: number) => {
    const token = getToken();
    const list = await apiRequest<Review[]>(
      `/kos/${kosId}/reviews`,
      "GET",
      undefined,
      token
    );
    setReviews((prev) => ({
      ...prev,
      [kosId]: Array.isArray(list) ? list : [],
    }));
  };

  const handleAddReview = async (kosId: number) => {
    const text = (commentInput[kosId] || "").trim();
    if (!text) {
      setFeedback({ type: "error", text: "Tulis komentar ulasan terlebih dahulu." });
      return;
    }

    const token = getToken();
    if (!token) return router.push("/auth");

    setBusyKey(`add-${kosId}`);
    setFeedback(null);
    try {
      await apiRequest(
        `/kos/${kosId}/reviews`,
        "POST",
        { comment: text },
        token
      );
      setCommentInput((prev) => ({ ...prev, [kosId]: "" }));
      await refreshKosReviews(kosId);
      setFeedback({ type: "success", text: "Ulasan berhasil dikirim." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mengirim ulasan.",
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleUpdateReview = async (reviewId: number, kosId: number) => {
    const trimmed = editingText.trim();
    if (!trimmed) {
      setFeedback({ type: "error", text: "Isi ulasan tidak boleh kosong." });
      return;
    }

    const token = getToken();
    if (!token) return router.push("/auth");

    setBusyKey(`edit-${reviewId}`);
    setFeedback(null);
    try {
      await apiRequest(`/reviews/${reviewId}`, "PUT", { comment: trimmed }, token);
      setEditingReviewId(null);
      setEditingText("");
      await refreshKosReviews(kosId);
      setFeedback({ type: "success", text: "Ulasan berhasil diperbarui." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memperbarui ulasan.",
      });
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteReview = async (reviewId: number, kosId: number) => {
    const token = getToken();
    if (!token) return router.push("/auth");

    setBusyKey(`del-${reviewId}`);
    setFeedback(null);
    try {
      await apiRequest(`/reviews/${reviewId}`, "DELETE", undefined, token);
      await refreshKosReviews(kosId);
      setFeedback({ type: "success", text: "Ulasan berhasil dihapus." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus ulasan.",
      });
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-[#14342b]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#14342b]">
            Ulasan Kos Saya
          </h1>
          <p className="mt-1 text-sm text-[#5d7a71]">
            Bagikan pengalaman Anda untuk kos yang booking-nya telah diterima oleh pemilik.
          </p>
        </div>

        {feedback && (
          <div
            className={`mb-6 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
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

        {loading ? (
          <div className="rounded-2xl border border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
            Memuat data ulasan...
          </div>
        ) : uniqueKosList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d5dfdb] bg-white p-12 text-center">
            <MessageSquareText className="mx-auto h-12 w-12 text-[#8da19a]" />
            <p className="mt-3 text-base font-semibold text-[#14342b]">
              Anda belum memiliki kos yang diterima untuk direview.
            </p>
            <button
              type="button"
              onClick={() => router.push("/society/list-kos")}
              className="mt-4 rounded-xl bg-[#14342b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1f6f5b]"
            >
              Cari & Booking Kos
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {uniqueKosList.map((kos) => {
              const imgUrl = getImageUrl(kos.images?.[0]?.file);
              const genderMeta = getGenderMeta(kos.gender);
              const kosReviews = reviews[kos.id] ?? [];

              return (
                <article
                  key={kos.id}
                  className="overflow-hidden rounded-2xl border border-[#d5dfdb] bg-white shadow-sm"
                >
                  <div className="relative h-44 bg-[#eef3f1]">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={kos.name}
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
                  </div>

                  <div className="p-5">
                    <h2 className="text-lg font-bold capitalize text-[#14342b]">
                      {kos.name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-[#5d7a71]">
                      <MapPin className="h-3.5 w-3.5 text-[#1f6f5b]" />
                      {kos.address}
                    </p>

                    <div className="mt-4">
                      <textarea
                        rows={2}
                        value={commentInput[kos.id] || ""}
                        onChange={(e) =>
                          setCommentInput((prev) => ({
                            ...prev,
                            [kos.id]: e.target.value,
                          }))
                        }
                        placeholder="Tulis pengalaman Anda tinggal di kos ini..."
                        className="w-full rounded-xl border border-[#d5dfdb] p-3 text-sm text-[#14342b] focus:border-[#1f6f5b] focus:outline-none focus:ring-4 focus:ring-[#1f6f5b]/15"
                      />
                      <button
                        type="button"
                        disabled={busyKey === `add-${kos.id}`}
                        onClick={() => handleAddReview(kos.id)}
                        className="mt-2.5 inline-flex items-center gap-2 rounded-xl bg-[#14342b] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1f6f5b] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5 text-[#e9a23b]" />
                        {busyKey === `add-${kos.id}`
                          ? "Mengirim..."
                          : "Kirim Ulasan"}
                      </button>
                    </div>

                    <div className="mt-5 border-t border-[#edf2f0] pt-4">
                      <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[#1f6f5b]">
                        Ulasan Pengguna ({kosReviews.length})
                      </h3>

                      {kosReviews.length > 0 ? (
                        <div className="space-y-2.5">
                          {kosReviews.map((r) => {
                            const isMine =
                              currentUser &&
                              (r.user_id === currentUser.id ||
                                r.user?.id === currentUser.id);
                            const isEditing = editingReviewId === r.id;

                            return (
                              <div
                                key={r.id}
                                className="rounded-xl border border-[#d5dfdb] bg-[#f6f8f7] p-3"
                              >
                                {isEditing ? (
                                  <div className="space-y-2">
                                    <textarea
                                      rows={2}
                                      value={editingText}
                                      onChange={(e) =>
                                        setEditingText(e.target.value)
                                      }
                                      className="w-full rounded-lg border border-[#d5dfdb] bg-white p-2 text-sm focus:border-[#1f6f5b] focus:outline-none"
                                    />
                                    <div className="flex justify-end gap-2">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingReviewId(null);
                                          setEditingText("");
                                        }}
                                        className="rounded-lg border border-[#d5dfdb] bg-white px-3 py-1 text-xs font-semibold text-[#35534a]"
                                      >
                                        Batal
                                      </button>
                                      <button
                                        type="button"
                                        disabled={busyKey === `edit-${r.id}`}
                                        onClick={() =>
                                          handleUpdateReview(r.id, kos.id)
                                        }
                                        className="rounded-lg bg-[#14342b] px-3 py-1 text-xs font-semibold text-white"
                                      >
                                        Simpan
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      <p className="text-sm text-[#14342b]">
                                        {r.comment}
                                      </p>
                                      <p className="mt-1 text-xs text-[#5d7a71]">
                                        — {r.user?.name || "Penghuni"}
                                      </p>
                                    </div>
                                    {isMine && (
                                      <div className="flex shrink-0 items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingReviewId(r.id);
                                            setEditingText(r.comment);
                                          }}
                                          aria-label="Edit ulasan"
                                          className="rounded-lg p-1.5 text-[#1f6f5b] hover:bg-[#eaf4f0]"
                                        >
                                          <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          disabled={busyKey === `del-${r.id}`}
                                          onClick={() =>
                                            handleDeleteReview(r.id, kos.id)
                                          }
                                          aria-label="Hapus ulasan"
                                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm text-[#6b857c]">
                          Belum ada ulasan untuk kos ini.
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
