"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ImagePlus,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import Navbar from "@/components/navbar";
import {
  apiRequest,
  getStoredRole,
  getToken,
  type Kos,
  type KosGender,
} from "@/app/lib/api";
import {
  FACILITY_PRESETS,
  formatRupiah,
  genderToFilterParam,
  KOS_GENDER_META,
} from "@/app/lib/kos-utils";

const GENDER_CHOICES: KosGender[] = ["female", "male", "all"];

export default function AddKosPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [pricePerMonth, setPricePerMonth] = useState("");
  const [gender, setGender] = useState<KosGender>("female");
  const [facilities, setFacilities] = useState<string[]>([""]);
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push("/auth?redirect=/owner/add-kos");
      return;
    }
    const role = getStoredRole();
    if (role && role !== "owner") {
      router.replace("/society/list-kos");
    }
  }, [router]);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const togglePresetFacility = (preset: string) => {
    const exists = facilities.some(
      (f) => f.trim().toLowerCase() === preset.toLowerCase()
    );
    if (exists) {
      const next = facilities.filter(
        (f) => f.trim().toLowerCase() !== preset.toLowerCase()
      );
      setFacilities(next.length > 0 ? next : [""]);
    } else {
      const cleaned = facilities.filter((f) => f.trim() !== "");
      setFacilities([...cleaned, preset]);
    }
  };

  const addFacilityInput = () => setFacilities((prev) => [...prev, ""]);

  const removeFacilityInput = (idx: number) => {
    setFacilities((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length > 0 ? next : [""];
    });
  };

  const updateFacilityInput = (idx: number, val: string) => {
    setFacilities((prev) => prev.map((item, i) => (i === idx ? val : item)));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const validFiles: File[] = [];
    const newUrls: string[] = [];
    const rejected: string[] = [];

    for (const file of selected) {
      const isValidType = ["image/jpeg", "image/jpg", "image/png"].includes(
        file.type
      );
      const isValidSize = file.size <= 2 * 1024 * 1024;
      if (!isValidType || !isValidSize) {
        rejected.push(file.name);
      } else {
        validFiles.push(file);
        newUrls.push(URL.createObjectURL(file));
      }
    }

    if (rejected.length > 0) {
      setError(
        `Beberapa file dilewati (${rejected.join(", ")}). Gunakan format JPG/PNG maksimal 2 MB.`
      );
    } else {
      setError("");
    }

    setImages((prev) => [...prev, ...validFiles]);
    setPreviewUrls((prev) => [...prev, ...newUrls]);
    e.target.value = "";
  };

  const removeSelectedImage = (idx: number) => {
    URL.revokeObjectURL(previewUrls[idx]);
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const token = getToken();
    if (!token) {
      router.push("/auth?redirect=/owner/add-kos");
      return;
    }

    if (!name.trim() || !address.trim() || !pricePerMonth) {
      setError("Nama kos, alamat, dan harga per bulan wajib diisi.");
      return;
    }

    if (Number(pricePerMonth) <= 0) {
      setError("Harga sewa per bulan harus lebih besar dari 0.");
      return;
    }

    setLoading(true);
    try {
      const createdKos = await apiRequest<Kos>(
        "/kos",
        "POST",
        {
          name: name.trim(),
          address: address.trim(),
          price_per_month: Number(pricePerMonth),
          gender,
        },
        token
      );

      const kosId = createdKos.id;
      const cleanFacilities = Array.from(
        new Set(facilities.map((f) => f.trim()).filter(Boolean))
      );

      const warnings: string[] = [];

      for (const facility of cleanFacilities) {
        try {
          await apiRequest(
            `/kos/${kosId}/facilities`,
            "POST",
            { facility },
            token
          );
        } catch (err: unknown) {
          warnings.push(
            `Fasilitas "${facility}" gagal ditambahkan: ${
              err instanceof Error ? err.message : "error"
            }`
          );
        }
      }

      for (const file of images) {
        const form = new FormData();
        form.append("file", file);
        try {
          await apiRequest(`/images/${kosId}`, "POST", form, token);
        } catch (err: unknown) {
          warnings.push(
            `Foto "${file.name}" gagal diunggah: ${
              err instanceof Error ? err.message : "error"
            }`
          );
        }
      }

      if (warnings.length > 0) {
        alert(
          `Kos berhasil disimpan, namun ada catatan:\n- ${warnings.join("\n- ")}`
        );
      }

      const targetFilter = genderToFilterParam(gender);
      router.push(`/owner/list-kos?gender=${targetFilter}`);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal menambahkan kos baru."
      );
    } finally {
      setLoading(false);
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

        <div className="overflow-hidden rounded-3xl border border-[#d5dfdb] bg-white shadow-sm">
          <div className="border-b border-[#edf2f0] bg-[#14342b] px-6 py-6 text-white sm:px-8">
            <h1 className="text-2xl font-bold">Tambah Kos Baru</h1>
            <p className="mt-1 text-sm text-white/75">
              Lengkapi detail kos, pilih tipe penghuni (Kos Putri, Kos Putra, atau Campur), fasilitas, dan foto kamar.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Tipe Kos Selector */}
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
                      className={`rounded-2xl border p-4 text-left transition ${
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
                        {active && (
                          <Check className="h-4 w-4 text-[#14342b]" />
                        )}
                      </div>
                      <p className="mt-2 text-xs text-[#5d7a71]">
                        {meta.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Basic Info */}
            <div className="grid gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#14342b]">
                  Nama Kos
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Kos Melati Putri"
                  className="w-full rounded-xl border border-[#d5dfdb] bg-white px-4 py-3 text-sm text-[#14342b] placeholder:text-[#9aaea7] focus:border-[#1f6f5b] focus:outline-none focus:ring-4 focus:ring-[#1f6f5b]/15"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#14342b]">
                  Alamat Lengkap
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Contoh: Jl. Soekarno Hatta No. 15, Lowokwaru, Malang"
                  className="w-full rounded-xl border border-[#d5dfdb] bg-white px-4 py-3 text-sm text-[#14342b] placeholder:text-[#9aaea7] focus:border-[#1f6f5b] focus:outline-none focus:ring-4 focus:ring-[#1f6f5b]/15"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#14342b]">
                  Harga Sewa per Bulan (Rp)
                </label>
                <input
                  type="number"
                  min={10000}
                  step={1000}
                  value={pricePerMonth}
                  onChange={(e) => setPricePerMonth(e.target.value)}
                  placeholder="Contoh: 1200000"
                  className="w-full rounded-xl border border-[#d5dfdb] bg-white px-4 py-3 text-sm text-[#14342b] placeholder:text-[#9aaea7] focus:border-[#1f6f5b] focus:outline-none focus:ring-4 focus:ring-[#1f6f5b]/15"
                  required
                />
                {pricePerMonth && Number(pricePerMonth) > 0 && (
                  <p className="mt-1 text-xs font-medium text-[#1f6f5b]">
                    Tampilan harga: {formatRupiah(pricePerMonth)} / bulan
                  </p>
                )}
              </div>
            </div>

            {/* Facilities */}
            <div className="border-t border-[#edf2f0] pt-5">
              <label className="block text-sm font-semibold text-[#14342b]">
                Fasilitas Kos
              </label>
              <p className="mt-0.5 text-xs text-[#5d7a71]">
                Pilih cepat fasilitas populer atau tambahkan secara manual di bawah.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {FACILITY_PRESETS.map((preset) => {
                  const selected = facilities.some(
                    (f) => f.trim().toLowerCase() === preset.toLowerCase()
                  );
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => togglePresetFacility(preset)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? "border-[#14342b] bg-[#14342b] text-white"
                          : "border-[#d5dfdb] bg-[#f6f8f7] text-[#35534a] hover:border-[#1f6f5b]"
                      }`}
                    >
                      {selected ? (
                        <Check className="h-3.5 w-3.5 text-[#e9a23b]" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" />
                      )}
                      {preset}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 space-y-2.5">
                {facilities.map((fac, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={fac}
                      onChange={(e) => updateFacilityInput(i, e.target.value)}
                      placeholder="Contoh: Balkon, Meja Belajar, Kulkas Bersama"
                      className="flex-1 rounded-xl border border-[#d5dfdb] bg-white px-4 py-2.5 text-sm text-[#14342b] focus:border-[#1f6f5b] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => removeFacilityInput(i)}
                      aria-label="Hapus baris fasilitas"
                      className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-red-50 px-3 text-red-600 transition hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addFacilityInput}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#d5dfdb] bg-[#f6f8f7] px-4 py-2 text-xs font-semibold text-[#14342b] transition hover:bg-[#eaf4f0]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Baris Fasilitas
                </button>
              </div>
            </div>

            {/* Images */}
            <div className="border-t border-[#edf2f0] pt-5">
              <label className="block text-sm font-semibold text-[#14342b]">
                Foto Kos
              </label>
              <p className="mt-0.5 text-xs text-[#5d7a71]">
                Format JPG/PNG, maksimal 2 MB per foto. Foto pertama akan menjadi sampul utama.
              </p>

              <label className="mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#c5d4ce] bg-[#f6f8f7] p-6 text-center transition hover:border-[#1f6f5b] hover:bg-[#eaf4f0]/50">
                <ImagePlus className="h-8 w-8 text-[#1f6f5b]" />
                <span className="text-sm font-semibold text-[#14342b]">
                  Klik untuk pilih foto kos
                </span>
                <span className="text-xs text-[#6b857c]">
                  Bisa memilih beberapa gambar sekaligus
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {previewUrls.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {previewUrls.map((src, i) => (
                    <div
                      key={i}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-[#d5dfdb]"
                    >
                      <img
                        src={src}
                        alt={`Preview ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeSelectedImage(i)}
                        aria-label="Hapus foto"
                        className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white transition hover:bg-red-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      {i === 0 && (
                        <span className="absolute bottom-1.5 left-1.5 rounded-md bg-[#14342b]/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                          Sampul
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex flex-col-reverse gap-3 border-t border-[#edf2f0] pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => router.push("/owner/list-kos")}
                className="rounded-xl border border-[#d5dfdb] px-5 py-3 text-sm font-semibold text-[#35534a] transition hover:bg-[#f6f8f7]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#14342b] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1f6f5b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4 text-[#e9a23b]" />
                {loading ? "Menyimpan Kos..." : "Simpan Kos"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
