export type Role = "seeker" | "owner";
export type KosGender = "male" | "female" | "all";
export type PropertyStatus = "occupied" | "vacant" | "maintenance";
export type PaymentStatus = "paid" | "pending" | "cancelled";
export type RequestStatus = "pending" | "approved" | "rejected";
export type StatIcon = "building" | "percent" | "wallet" | "bed" | "heart" | "file" | "receipt";
export type Facility = "WiFi" | "AC" | "Kamar Mandi Dalam" | "Parkir" | "Dapur" | "Laundry";

export interface User { id: string; name: string; email: string; role: Role }

export interface Kos {
  id: string; name: string; location: string; image: string;
  gender: KosGender; price: number; rating: number; reviews: number;
  facilities: Facility[]; distanceKm: number;
  mapPos: { x: number; y: number }; // posisi pin pada peta (persen)
}
export interface Property {
  id: string; name: string; room: string; tenant?: string;
  price: number; status: PropertyStatus;
}
export interface Stat {
  id: string; label: string; value: string;
  trend: number; // persen vs bulan lalu, negatif = turun
  icon: StatIcon;
}
export interface Transaction {
  id: string; invoice: string; title: string; counterparty: string;
  amount: number; date: string; status: PaymentStatus;
}
export interface RentRequest {
  id: string; applicant: string; kosName: string; room: string;
  startDate: string; durationMonths: number; status: RequestStatus;
}
export interface NavItem { id: string; label: string }