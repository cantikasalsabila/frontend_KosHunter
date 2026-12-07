import type { Kos, NavItem, Property, RentRequest, Role, Stat, Transaction, User } from "@/types/dashboard";

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

export const USERS: Record<Role, User> = {
  seeker: { id: "u1", name: "Rina Wulandari", email: "rina@email.com", role: "seeker" },
  owner: { id: "u2", name: "Budi Santoso", email: "budi@email.com", role: "owner" },
};

export const NAV: Record<Role, NavItem[]> = {
  seeker: [
    { id: "ringkasan", label: "Ringkasan" }, { id: "cari", label: "Cari kos" },
    { id: "disimpan", label: "Kos disimpan" }, { id: "pengajuan", label: "Pengajuan sewa" },
    { id: "tagihan", label: "Tagihan" },
  ],
  owner: [
    { id: "ringkasan", label: "Ringkasan" }, { id: "properti", label: "Properti saya" },
    { id: "permintaan", label: "Permintaan sewa" }, { id: "pembayaran", label: "Pembayaran" },
  ],
};

export const KOS_LIST: Kos[] = [
  { id: "k1", name: "Kos Melati Residence", location: "Gubeng, Surabaya", image: img("photo-1600585154340-be6161a56a0c"), gender: "all", price: 750000, rating: 4.7, reviews: 128, facilities: ["WiFi", "AC", "Parkir"], distanceKm: 0.8, mapPos: { x: 28, y: 35 } },
  { id: "k2", name: "Kos Anggrek Putri", location: "Wonokromo, Surabaya", image: img("photo-1615874959474-d609969a20ed"), gender: "female", price: 800000, rating: 4.9, reviews: 96, facilities: ["WiFi", "AC", "Kamar Mandi Dalam", "Laundry"], distanceKm: 1.4, mapPos: { x: 62, y: 28 } },
  { id: "k3", name: "Kos Nusantara Putra", location: "Keputih, Surabaya", image: img("photo-1599427303058-f04cbcf4756f"), gender: "male", price: 700000, rating: 4.5, reviews: 74, facilities: ["WiFi", "Parkir", "Dapur"], distanceKm: 2.1, mapPos: { x: 45, y: 68 } },
  { id: "k4", name: "Kos Cempaka Asri", location: "Rungkut, Surabaya", image: img("photo-1522708323590-d24dbb6b0267"), gender: "all", price: 1100000, rating: 4.8, reviews: 61, facilities: ["WiFi", "AC", "Kamar Mandi Dalam", "Parkir"], distanceKm: 3.2, mapPos: { x: 78, y: 62 } },
];

export const SEEKER_STATS: Stat[] = [
  { id: "s1", label: "Kos disimpan", value: "12", trend: 20, icon: "heart" },
  { id: "s2", label: "Pengajuan aktif", value: "2", trend: 0, icon: "file" },
  { id: "s3", label: "Tagihan bulan ini", value: "Rp 750.000", trend: -5, icon: "receipt" },
];

export const OWNER_STATS: Stat[] = [
  { id: "o1", label: "Total properti", value: "24 kamar", trend: 8.3, icon: "building" },
  { id: "o2", label: "Tingkat okupansi", value: "87%", trend: 4.2, icon: "percent" },
  { id: "o3", label: "Pendapatan bulan ini", value: "Rp 18,4 jt", trend: 12.5, icon: "wallet" },
  { id: "o4", label: "Kamar kosong", value: "3", trend: -25, icon: "bed" },
];

export const PROPERTIES: Property[] = [
  { id: "p1", name: "Kos Melati Residence", room: "A-01", tenant: "Dewi Lestari", price: 750000, status: "occupied" },
  { id: "p2", name: "Kos Melati Residence", room: "A-02", price: 750000, status: "vacant" },
  { id: "p3", name: "Kos Melati Residence", room: "A-03", tenant: "Andi Pratama", price: 800000, status: "occupied" },
  { id: "p4", name: "Kos Melati Residence", room: "B-01", price: 850000, status: "maintenance" },
  { id: "p5", name: "Kos Melati Residence", room: "B-02", tenant: "Sari Ayuningtyas", price: 850000, status: "occupied" },
];

export const REQUESTS: RentRequest[] = [
  { id: "r1", applicant: "Fajar Ramadhan", kosName: "Kos Melati Residence", room: "A-02", startDate: "1 Okt 2026", durationMonths: 6, status: "pending" },
  { id: "r2", applicant: "Nabila Putri", kosName: "Kos Melati Residence", room: "B-03", startDate: "5 Okt 2026", durationMonths: 12, status: "pending" },
];

export const OWNER_PAYMENTS: Transaction[] = [
  { id: "t1", invoice: "INV-2609-014", title: "Sewa A-01 · Sep 2026", counterparty: "Dewi Lestari", amount: 750000, date: "28 Sep 2026", status: "paid" },
  { id: "t2", invoice: "INV-2609-012", title: "Sewa B-02 · Sep 2026", counterparty: "Sari Ayuningtyas", amount: 850000, date: "26 Sep 2026", status: "pending" },
  { id: "t3", invoice: "INV-2609-011", title: "Sewa B-01 · Sep 2026", counterparty: "Rudi Hartono", amount: 850000, date: "24 Sep 2026", status: "cancelled" },
];

export const SEEKER_TRANSACTIONS: Transaction[] = [
  { id: "t5", invoice: "INV-2609-101", title: "Sewa Kamar A-01 · Okt 2026", counterparty: "Kos Melati Residence", amount: 750000, date: "Jatuh tempo 1 Okt", status: "pending" },
  { id: "t6", invoice: "INV-2608-088", title: "Sewa Kamar A-01 · Sep 2026", counterparty: "Kos Melati Residence", amount: 750000, date: "1 Sep 2026", status: "paid" },
  { id: "t7", invoice: "INV-2608-054", title: "Deposit kamar", counterparty: "Kos Melati Residence", amount: 500000, date: "25 Agu 2026", status: "paid" },
];