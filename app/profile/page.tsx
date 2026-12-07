"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Mail, Phone, ShieldCheck, User as UserIcon } from "lucide-react";
import Navbar from "@/components/navbar";
import { apiRequest, clearAuthStorage, getToken, type User } from "@/app/lib/api";

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      const token = getToken();
      if (!token) {
        router.push("/auth?redirect=/profile");
        return;
      }

      try {
        const data = await apiRequest<User>("/me", "GET", undefined, token);
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
        localStorage.setItem("role", data.role);
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 401) {
          clearAuthStorage();
          router.push("/auth?redirect=/profile");
          return;
        }
        setError(err instanceof Error ? err.message : "Gagal memuat data profil.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const homePath = user?.role === "owner" ? "/owner/list-kos" : "/society/list-kos";

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-[#14342b]">
      <Navbar />

      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <button
          type="button"
          onClick={() => router.push(homePath)}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1f6f5b] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Kos
        </button>

        {loading ? (
          <div className="rounded-3xl border border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
            Memuat data profil...
          </div>
        ) : error || !user ? (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
            <p className="font-semibold">{error || "Gagal memuat data profil."}</p>
            <button
              type="button"
              onClick={() => router.push("/auth")}
              className="mt-4 rounded-xl bg-[#14342b] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Masuk Ulang
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-[#d5dfdb] bg-white shadow-sm">
            <div className="bg-[#14342b] px-8 py-8 text-white">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e9a23b] text-2xl font-bold text-[#14342b]">
                  {user.name?.charAt(0)?.toUpperCase() || <UserIcon className="h-7 w-7" />}
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#e9a23b]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {user.role === "owner" ? "Pemilik Kos (Owner)" : "Pencari Kos (Society)"}
                  </span>
                  <h1 className="mt-2 text-2xl font-bold">{user.name}</h1>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#edf2f0] p-6 sm:p-8">
              <div className="flex items-center gap-4 py-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf4f0] text-[#1f6f5b]">
                  <UserIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#6b857c]">
                    Nama Lengkap
                  </p>
                  <p className="text-base font-semibold text-[#14342b]">{user.name}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 py-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf4f0] text-[#1f6f5b]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#6b857c]">
                    Alamat Email
                  </p>
                  <p className="text-base font-semibold text-[#14342b]">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 py-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf4f0] text-[#1f6f5b]">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-[#6b857c]">
                    Nomor Telepon
                  </p>
                  <p className="text-base font-semibold text-[#14342b]">
                    {user.phone || "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
