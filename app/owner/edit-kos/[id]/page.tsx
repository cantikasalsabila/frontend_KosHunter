"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ImagePlus,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import Navbar from "@/components/navbar";
import {
  apiRequest,
  clearAuthStorage,
  getImageUrl,
  getToken,
  unwrapData,
  type Facility,
  type Kos,
  type KosGender,
  type KosImage,
} from "@/app/lib/api";
import {
  FACILITY_PRESETS,
  formatRupiah,
  genderToFilterParam,
  KOS_GENDER_META,
} from "@/app/lib/kos-utils";

const GENDER_CHOICES: KosGender[] = ["female", "male", "all"];

export default function EditKosPage() {
  const router = useRouter();
  const params = useParams();
  const id = String(params.id);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [pricePerMonth, setPricePerMonth] = useState("");
  const [gender, setGender] = useState<KosGender>("female");

  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [newFacility, setNewFacility] = useState("");
  const [images, setImages] = useState<KosImage[]>([]);

  const [loading, setLoading] = useState(true);
  const [savingKos, setSavingKos] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [busyFacilityId, setBusyFacilityId] = useState<number | null>(null);
  const [busyImageId, setBusyImageId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const token = getToken();
      if (!token) {
        router.push(`/auth?redirect=${encodeURIComponent(`/owner/edit-kos/${id}`)}`);
        return;
      }

      try {
        const [rawKos, rawFacilities, rawImages] = await Promise.all([
          apiRequest<Kos | { data: Kos }>(`/kos/${id}`, "GET", undefined, token),
          apiRequest<Facility[] | { data: Facility[] }>(
            `/kos/${id}/facilities`,
            "GET",
            undefined,
            token
          ),
          apiRequest<{ data: KosImage[] } | KosImage[]>(
            `/images/${id}`,
            "GET",
            undefined,
            token
          ),
        ]);

        const kosData = unwrapData(rawKos);
        setName(kosData.name || "");
        setAddress(kosData.address || "");
        setPricePerMonth(String(kosData.price_per_month ?? ""));
        setGender((kosData.gender as KosGender) || "all");

        const facList = unwrapData(rawFacilities);
        setFacilities(Array.isArray(facList) ? facList : []);

        const imgList = unwrapData(rawImages);
        setImages(Array.isArray(imgList) ? imgList : []);
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status === 401) {
          clearAuthStorage();
          router.push(`/auth?redirect=${encodeURIComponent(`/owner/edit-kos/${id}`)}`);
          return;
        }
        setFeedback({
          type: "error",
          text: err instanceof Error ? err.message : "Gagal memuat data kos.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, router]);

  const handleSaveKos = async (e: FormEvent) => {
    e.preventDefault();
    const token = getToken();
    if (!token) return router.push("/auth");

    setSavingKos(true);
    setFeedback(null);
    try {
      await apiRequest(
        `/kos/${id}`,
        "PUT",
        {
          name: name.trim(),
          address: address.trim(),
          price_per_month: Number(pricePerMonth),
          gender,
        },
        token
      );

      const targetFilter = genderToFilterParam(gender);
      router.push(`/owner/list-kos?gender=${targetFilter}`);
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memperbarui data kos.",
      });
    } finally {
      setSavingKos(false);
    }
  };

  // --- Facilities CRUD ---
  const handleAddFacility = async (facilityText: string) => {
    const trimmed = facilityText.trim();
    if (!trimmed) {
      setFeedback({ type: "error", text: "Nama fasilitas tidak boleh kosong." });
      return;
    }

    const token = getToken();
    if (!token) return router.push("/auth");

    setFeedback(null);
    try {
      const res = await apiRequest<Facility | { data: Facility }>(
        `/kos/${id}/facilities`,
        "POST",
        { facility: trimmed },
        token
      );
      const created = unwrapData(res);
      setFacilities((prev) => [...prev, created]);
      setNewFacility("");
      setFeedback({ type: "success", text: `Fasilitas "${trimmed}" ditambahkan.` });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menambah fasilitas.",
      });
    }
  };

  const handleUpdateFacility = async (fid: number, facilityText: string) => {
    const trimmed = facilityText.trim();
    if (!trimmed) {
      setFeedback({ type: "error", text: "Nama fasilitas tidak boleh kosong." });
      return;
    }
    const token = getToken();
    if (!token) return;

    setBusyFacilityId(fid);
    setFeedback(null);
    try {
      await apiRequest(`/facilities/${fid}`, "PUT", { facility: trimmed }, token);
      setFacilities((prev) =>
        prev.map((f) => (f.id === fid ? { ...f, facility: trimmed } : f))
      );
      setFeedback({ type: "success", text: "Fasilitas berhasil diperbarui." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memperbarui fasilitas.",
      });
    } finally {
      setBusyFacilityId(null);
    }
  };

  const handleDeleteFacility = async (fid: number) => {
    const token = getToken();
    if (!token) return;

    setBusyFacilityId(fid);
    setFeedback(null);
    try {
      await apiRequest(`/facilities/${fid}`, "DELETE", undefined, token);
      setFacilities((prev) => prev.filter((f) => f.id !== fid));
      setFeedback({ type: "success", text: "Fasilitas berhasil dihapus." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus fasilitas.",
      });
    } finally {
      setBusyFacilityId(null);
    }
  };

  // --- Images CRUD ---
  const handleUploadImages = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const token = getToken();
    if (!token) return router.push("/auth");

    const files = Array.from(e.target.files);
    e.target.value = "";

    setUploadingImages(true);
    setFeedback(null);

    const uploaded: KosImage[] = [];
    const errors: string[] = [];

    for (const file of files) {
      const form = new FormData();
      form.append("file", file);
      try {
        const res = await apiRequest<{ data: KosImage } | KosImage>(
          `/images/${id}`,
          "POST",
          form,
          token
        );
        uploaded.push(unwrapData(res));
      } catch (err: unknown) {
        errors.push(
          `${file.name}: ${err instanceof Error ? err.message : "gagal"}`
        );
      }
    }

    if (uploaded.length > 0) {
      setImages((prev) => [...prev, ...uploaded]);
    }

    if (errors.length > 0) {
      setFeedback({
        type: "error",
        text: `Sebagian foto gagal diunggah (${errors.join("; ")})`,
      });
    } else if (uploaded.length > 0) {
      setFeedback({
        type: "success",
        text: `${uploaded.length} foto berhasil diunggah.`,
      });
    }

    setUploadingImages(false);
  };

  const handleDeleteImage = async (imageId: number) => {
    const token = getToken();
    if (!token) return;

    setBusyImageId(imageId);
    setFeedback(null);
    try {
      await apiRequest(`/images/${imageId}`, "DELETE", undefined, token);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
      setFeedback({ type: "success", text: "Foto kos berhasil dihapus." });
    } catch (err: unknown) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus foto.",
      });
    } finally {
      setBusyImageId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f8f7] text-[#14342b]">
      <Navbar />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <button
          type="button"
          onClick={() => router.push("/owner/list-kos")}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#1f6f5b] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Daftar Kos
        </button>

        {loading ? (
          <div className="rounded-3xl border border-[#d5dfdb] bg-white p-12 text-center text-[#5d7a71]">
            Memuat data kos...
          </div>
        ) : (
          <div className="space-y-6">
            {feedback && (
              <div
                className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium ${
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

            {/* Main Info Card */}
            <form
              onSubmit={handleSaveKos}
              className="overflow-hidden rounded-3xl border border-[#d5dfdb] bg-white shadow-sm"
            >
              <div className="border-b border-[#edf2f0] bg-[#14342b] px-6 py-5 text-white sm:px-8">
                <h1 className="text-xl font-bold">Edit Informasi Kos</h1>
                <p className="mt-1 text-xs text-white/75">
                  Perbarui nama, alamat, harga, serta tipe penghuni (Putri / Putra / Campur).
                </p>
              </div>

              <div className="space-y-5 p-6 sm:p-8">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#14342b]">
                    Tipe Penghuni Kos
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {GENDER_CHOICES.map((g) => {
                      const meta = KOS_GENDER_META[g];
                      const active = gender === g;
                      return (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGender(g)}
                          className={`rounded-2xl border p-3.5 text-left transition ${
                            active
                              ? "border-[#14342b] bg-[#eaf4f0] ring-2 ring-[#14342b]/20"
                              : "border-[#d5dfdb] bg-white hover:border-[#1f6f5b]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                            >
                              <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                              {meta.label}
                            </span>
                            {active && <Check className="h-4 w-4 text-[#14342b]" />}
                          </div>
                          <p className="mt-1.5 text-xs text-[#5d7a71]">
                            {meta.shortLabel}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#14342b]">
                    Nama Kos
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#d5dfdb] px-4 py-3 text-sm focus:border-[#1f6f5b] focus:outline-none focus:ring-4 focus:ring-[#1f6f5b]/15"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#14342b]">
                    Alamat
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-[#d5dfdb] px-4 py-3 text-sm focus:border-[#1f6f5b] focus:outline-none focus:ring-4 focus:ring-[#1f6f5b]/15"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-[#14342b]">
                    Harga per Bulan (Rp)
                  </label>
                  <input
                    type="number"
                    min={10000}
                    value={pricePerMonth}
                    onChange={(e) => setPricePerMonth(e.target.value)}
                    className="w-full rounded-xl border border-[#d5dfdb] px-4 py-3 text-sm focus:border-[#1f6f5b] focus:outline-none focus:ring-4 focus:ring-[#1f6f5b]/15"
                    required
                  />
                  {pricePerMonth && Number(pricePerMonth) > 0 && (
                    <p className="mt-1 text-xs font-medium text-[#1f6f5b]">
                      {formatRupiah(pricePerMonth)} / bulan
                    </p>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingKos}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#14342b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1f6f5b] disabled:opacity-60"
                  >
                    <Save className="h-4 w-4 text-[#e9a23b]" />
                    {savingKos ? "Menyimpan..." : "Simpan Perubahan Kos"}
                  </button>
                </div>
              </div>
            </form>

            {/* Facilities Card */}
            <section className="rounded-3xl border border-[#d5dfdb] bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-bold text-[#14342b]">Fasilitas Kos</h2>
              <p className="mt-1 text-xs text-[#5d7a71]">
                Kelola daftar fasilitas yang tersedia untuk penghuni.
              </p>

              <div className="mt-4 space-y-2.5">
                {facilities.map((f) => (
                  <div key={f.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={f.facility}
                      onChange={(e) =>
                        setFacilities((prev) =>
                          prev.map((item) =>
                            item.id === f.id
                              ? { ...item, facility: e.target.value }
                              : item
                          )
                        )
                      }
                      className="flex-1 rounded-xl border border-[#d5dfdb] px-3.5 py-2 text-sm focus:border-[#1f6f5b] focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={busyFacilityId === f.id}
                      onClick={() => handleUpdateFacility(f.id, f.facility)}
                      className="rounded-xl bg-[#14342b] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1f6f5b] disabled:opacity-50"
                    >
                      Simpan
                    </button>
                    <button
                      type="button"
                      disabled={busyFacilityId === f.id}
                      onClick={() => handleDeleteFacility(f.id)}
                      aria-label="Hapus fasilitas"
                      className="rounded-xl bg-red-500 p-2 text-white transition hover:bg-red-600 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {FACILITY_PRESETS.filter(
                  (preset) =>
                    !facilities.some(
                      (f) => f.facility.toLowerCase() === preset.toLowerCase()
                    )
                ).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAddFacility(preset)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#d5dfdb] bg-[#f6f8f7] px-3 py-1 text-xs font-medium text-[#35534a] hover:border-[#1f6f5b] hover:bg-[#eaf4f0]"
                  >
                    <Plus className="h-3 w-3" />
                    {preset}
                  </button>
                ))}
              </div>

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newFacility}
                  onChange={(e) => setNewFacility(e.target.value)}
                  placeholder="Tambah fasilitas baru..."
                  className="flex-1 rounded-xl border border-[#d5dfdb] px-4 py-2.5 text-sm focus:border-[#1f6f5b] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddFacility(newFacility)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1f6f5b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14342b]"
                >
                  <Plus className="h-4 w-4" />
                  Tambah
                </button>
              </div>
            </section>

            {/* Images Card */}
            <section className="rounded-3xl border border-[#d5dfdb] bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#14342b]">Foto Kos</h2>
                  <p className="mt-0.5 text-xs text-[#5d7a71]">
                    Tambah atau hapus foto kamar dan lingkungan kos (JPG/PNG, maks 2 MB).
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#14342b] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1f6f5b]">
                  <ImagePlus className="h-4 w-4 text-[#e9a23b]" />
                  {uploadingImages ? "Mengunggah..." : "Upload Foto"}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={handleUploadImages}
                    disabled={uploadingImages}
                    className="hidden"
                  />
                </label>
              </div>

              {images.length === 0 ? (
                <p className="mt-4 rounded-2xl border border-dashed border-[#d5dfdb] p-6 text-center text-sm text-[#6b857c]">
                  Belum ada foto untuk kos ini.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((img, idx) => {
                    const url = getImageUrl(img.file);
                    return (
                      <div
                        key={img.id}
                        className="group relative aspect-video overflow-hidden rounded-2xl border border-[#d5dfdb] bg-[#eef3f1]"
                      >
                        {url && (
                          <img
                            src={url}
                            alt={`Foto kos ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        )}
                        <button
                          type="button"
                          disabled={busyImageId === img.id}
                          onClick={() => handleDeleteImage(img.id)}
                          aria-label="Hapus foto"
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-red-600 disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
