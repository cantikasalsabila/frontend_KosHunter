export type UserRole = "owner" | "society";
export type KosGender = "male" | "female" | "all";
export type KosFilterType = "all" | "male" | "female" | "campur";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role: UserRole | string;
}

export interface Facility {
  id: number;
  kos_id?: number;
  facility: string;
}

export interface KosImage {
  id: number;
  kos_id?: number;
  file: string;
}

export interface Kos {
  id: number;
  user_id?: number;
  name: string;
  address: string;
  price_per_month: string | number;
  gender: KosGender;
  facilities?: Facility[];
  images?: KosImage[];
  user?: User;
  created_at?: string;
  updated_at?: string;
}

export interface Booking {
  id: number;
  user_id?: number;
  kos_id?: number;
  kos: Kos;
  user?: User;
  start_date: string;
  end_date: string;
  status: "pending" | "accept" | "reject";
}

export interface Review {
  id: number;
  user_id?: number;
  kos_id?: number;
  comment: string;
  created_at?: string;
  user?: User;
}

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export const STORAGE_URL = API_URL.replace(/\/api\/?$/, "") + "/storage";

export function getImageUrl(file?: string | null): string | null {
  if (!file) return null;
  if (file.startsWith("http://") || file.startsWith("https://")) return file;
  const cleaned = file.replace(/^public\//, "").replace(/^\/+/, "");
  return `${STORAGE_URL}/${cleaned}`;
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function getStoredRole(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("role");
}

export function clearAuthStorage(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event("fekos-auth-change"));
}

export function parseApiError(data: unknown, fallback = "Terjadi kesalahan"): string {
  if (!data || typeof data !== "object") return fallback;
  const obj = data as Record<string, unknown>;
  if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
  if (typeof obj.error === "string" && obj.error.trim()) return obj.error;
  // Laravel validation errors object: { field: ["msg"] }
  const firstVal = Object.values(obj).find(
    (v) => Array.isArray(v) && v.length > 0 && typeof v[0] === "string"
  );
  if (Array.isArray(firstVal) && typeof firstVal[0] === "string") {
    return firstVal[0];
  }
  return fallback;
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  method: string = "GET",
  body?: unknown,
  token?: string | null
): Promise<T> {
  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  const authToken = token ?? getToken();
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body
      ? isFormData
        ? (body as FormData)
        : JSON.stringify(body)
      : undefined,
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const err = new Error(parseApiError(data, `Request gagal (${res.status})`)) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }

  return data as T;
}

export function unwrapData<T>(payload: T | { data: T }): T {
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    (payload as { data: T }).data !== undefined
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}
