// ============================================================
// validasi.ts - Fungsi murni (tanpa input/output) untuk validasi
// Dipisah supaya mudah diuji dan mudah dijelaskan.
// ============================================================
import { Kategori, Satuan } from "./types";

// Mengubah teks menjadi angka. Mengembalikan null bila bukan angka valid.
export function parseAngka(teks: string): number | null {
  const bersih = teks.trim().replace(",", ".");
  if (bersih === "") return null;
  const angka = Number(bersih);
  if (!Number.isFinite(angka)) return null;
  return angka;
}

// Angka harus > 0 (untuk jumlah transaksi). BR-02
export function parseAngkaPositif(teks: string): number | null {
  const angka = parseAngka(teks);
  if (angka === null || angka <= 0) return null;
  return angka;
}

// Angka harus >= 0 (untuk stok awal, batas minimum, harga). BR-04
export function parseAngkaNonNegatif(teks: string): number | null {
  const angka = parseAngka(teks);
  if (angka === null || angka < 0) return null;
  return angka;
}

// Validasi tanggal format YYYY-MM-DD dan benar-benar ada di kalender. BR-08
export function validasiTanggal(teks: string): string | null {
  const bersih = teks.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bersih)) return null;
  const [tahun, bulan, hari] = bersih.split("-").map(Number);
  const d = new Date(Date.UTC(tahun, bulan - 1, hari));
  const valid =
    d.getUTCFullYear() === tahun &&
    d.getUTCMonth() === bulan - 1 &&
    d.getUTCDate() === hari;
  return valid ? bersih : null;
}

export function tanggalHariIni(): string {
  const d = new Date();
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const hari = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${bulan}-${hari}`;
}

// Membulatkan 2 desimal supaya hasil hitung ml tidak aneh (0.1 + 0.2)
export function bulatkan(angka: number): number {
  return Math.round(angka * 100) / 100;
}

const DAFTAR_KATEGORI: Kategori[] = ["BIBIT", "PELARUT", "FIXATIVE", "BOTOL", "KEMASAN"];

// Menerima nomor (1-5) atau nama kategori
export function parseKategori(teks: string): Kategori | null {
  const bersih = teks.trim().toUpperCase();
  const nomor = Number(bersih);
  if (Number.isInteger(nomor) && nomor >= 1 && nomor <= DAFTAR_KATEGORI.length) {
    return DAFTAR_KATEGORI[nomor - 1];
  }
  for (const k of DAFTAR_KATEGORI) {
    if (k === bersih) return k;
  }
  return null;
}

export function daftarKategori(): Kategori[] {
  return DAFTAR_KATEGORI;
}

// Cairan dihitung dalam ml; botol dan kemasan dalam pcs
export function tentukanSatuan(kategori: Kategori): Satuan {
  return kategori === "BOTOL" || kategori === "KEMASAN" ? "pcs" : "ml";
}
