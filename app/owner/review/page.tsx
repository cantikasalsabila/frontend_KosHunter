"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, MapPin, MessageSquareText } from "lucide-react";
import Navbar from "@/components/navbar";
import {
  apiRequest,
  clearAuthStorage,
  getImageUrl,
  getToken,
  type Kos,
  type Review,
  type User,
} from "@/app/lib/api";
import { getGenderMeta } from "@/app/lib/kos-utils";

export default function OwnerReviewPage() {
  const router = useRouter();
  const [kosList, setKosList] = useState<Kos[]>([]);
  const [reviews, setReviews] = useState<Record<number, Review[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOwnerReviews = async () => {
      const token = getToken();
      if (!token) {
        router.push("/auth?redirect=/owner/review");
        return;
      }

      try {
        const [me, allKos] = await Promise.all([
          apiRequest<User>("/me", "GET", undefined, token),
          apiRequest<Kos[]>("/kos", "GET", undefined, token),
        ]);

        if (me.role !== "owner") {
          router.replace("/society/review");
          return;
        }

        const owned = (Array.isArray(allKos) ? allKos : []).filter(
          (k) => k.user_id === me.id || k.user?.id === me.id
        );
        setKosList(owned);

        const reviewEntries = await Promise.all(
          owned.map(async (kos) => {
            try {
              const list = await apiRequest<Review[]>(
                `/kos/${kos.id}/reviews`,
                "GET",
                undefined,
                token
              );
              return [kos.id, Array.isArray(list) ? list : []] as const;
            } catch {
              return [kos.id, []] as const;
            }
          })
        );

        setReviews(Object.fromEntries(reviewEntries));
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 401) {
          clearAuthStorage();
          router.push("/auth?redirect=/owner/review");
          return;
        }
        setError(err instanceof Error ? err.message : "Gagal memuat ulasan.");
      } finally {
        setLoading(false);
      }
    };

    fetchOwnerReviews();
  }, [router]);

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-[#14342b]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#14342b]">
            Ulasan Penghuni Kos
          </h1>
          <p className="mt-1 text-sm text-[#5d7a71]">
            Pantau masukan dan ulasan dari penyewa untuk setiap properti kos Anda.
          </p>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
            Memuat ulasan...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            {error}
          </div>
        ) : kosList.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
            Anda belum memiliki kos yang terdaftar.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {kosList.map((kos) => {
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

                    <div className="mt-4 border-t border-[#edf2f0] pt-4">
                      <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#1f6f5b]">
                        <MessageSquareText className="h-4 w-4" />
                        Ulasan ({kosReviews.length})
                      </h3>

                      {kosReviews.length > 0 ? (
                        <div className="space-y-2.5">
                          {kosReviews.map((r) => (
                            <div
                              key={r.id}
                              className="rounded-xl border border-[#d5dfdb] bg-[#f6f8f7] p-3"
                            >
                              <p className="text-sm text-[#14342b]">{r.comment}</p>
                              <p className="mt-1 text-xs font-medium text-[#5d7a71]">
                                — {r.user?.name || "Penghuni"}
                              </p>
                            </div>
                          ))}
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
