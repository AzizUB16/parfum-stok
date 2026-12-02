// ============================================================
// uji.ts - Pengujian otomatis (TC-01 s.d. TC-19 pada PRD)
// Jalankan dengan: npm test
// ============================================================
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { DataAplikasi } from "../src/types";
import { dataAwal } from "../src/dataAwal";
import { cariBahanById, tambahBahan } from "../src/bahan";
import { catatOpname, catatStokKeluar, catatStokMasuk, hitungStatus } from "../src/stok";
import { catatRacikan } from "../src/resep";
import { buatLaporan } from "../src/laporan";
import { muatData, simpanData } from "../src/storage";
import { parseAngkaPositif, validasiTanggal } from "../src/validasi";

let lulus = 0;
let gagal = 0;

// Menjalankan satu test case dan mencetak hasilnya
function uji(id: string, deskripsi: string, cek: () => boolean): void {
  let ok = false;
  try {
    ok = cek();
  } catch (error) {
    ok = false;
  }
  if (ok) lulus++;
  else gagal++;
  console.log(`${ok ? "LULUS" : "GAGAL"}  ${id}  ${deskripsi}`);
}

// Data segar untuk tiap test supaya tidak saling mempengaruhi
function segar(): DataAplikasi {
  return dataAwal();
}

console.log("=== PENGUJIAN HL PARFUM STOK ===\n");

// ---- Kelola bahan ----
uji("TC-01", "Tambah bahan baru", () => {
  const d = segar();
  const h = tambahBahan(d, "Bibit Jasmine", "BIBIT", "ml", 500, 100);
  return h.sukses && d.bahan.length === 10 && d.bahan[9].nama === "Bibit Jasmine";
});

uji("TC-02", "Tambah bahan duplikat (huruf beda) ditolak", () => {
  const d = segar();
  const h = tambahBahan(d, "bibit vanilla", "BIBIT", "ml", 100, 10);
  return !h.sukses && d.bahan.length === 9;
});

uji("TC-03", "Nama bahan kosong ditolak", () => {
  const d = segar();
  return !tambahBahan(d, "   ", "BIBIT", "ml", 100, 10).sukses;
});

// ---- Stok masuk ----
uji("TC-04", "Stok masuk normal: 500 -> 700", () => {
  const d = segar();
  const h = catatStokMasuk(d, "B001", 200, 150000, "Supplier A", "2026-11-06");
  return h.sukses && cariBahanById(d, "B001")!.stok === 700 && d.transaksi.length === 1;
});

uji("TC-05", "Stok masuk jumlah 0 dan negatif ditolak", () => {
  const d = segar();
  const a = catatStokMasuk(d, "B001", 0, 0, "", "2026-11-06");
  const b = catatStokMasuk(d, "B001", -5, 0, "", "2026-11-06");
  return !a.sukses && !b.sukses && cariBahanById(d, "B001")!.stok === 500;
});

uji("TC-06", "Input huruf pada kolom angka ditolak", () => {
  return parseAngkaPositif("abc") === null && parseAngkaPositif("") === null && parseAngkaPositif("12,5") === 12.5;
});

uji("TC-07", "Bahan tidak ditemukan", () => {
  const d = segar();
  return !catatStokMasuk(d, "B999", 10, 0, "", "2026-11-06").sukses && cariBahanById(d, "B999") === undefined;
});

// ---- Pemakaian & batas ----
uji("TC-08", "Pemakaian melebihi stok ditolak, stok tidak berubah", () => {
  const d = segar();
  cariBahanById(d, "B003")!.stok = 100;
  const h = catatStokKeluar(d, "B003", 150, "2026-11-06", "uji");
  return !h.sukses && cariBahanById(d, "B003")!.stok === 100 && d.transaksi.length === 0;
});

uji("TC-09", "Pemakaian tepat sama dengan stok -> HABIS", () => {
  const d = segar();
  cariBahanById(d, "B004")!.stok = 50;
  const h = catatStokKeluar(d, "B004", 50, "2026-11-06", "uji");
  return h.sukses && cariBahanById(d, "B004")!.stok === 0 && hitungStatus(cariBahanById(d, "B004")!) === "HABIS";
});

uji("TC-10", "Stok sama dengan batas minimum -> MENIPIS", () => {
  const d = segar();
  const b = cariBahanById(d, "B001")!;
  b.stok = 100; b.stokMinimum = 100;
  return hitungStatus(b) === "MENIPIS";
});

uji("TC-11", "Stok di atas batas minimum -> AMAN", () => {
  const d = segar();
  const b = cariBahanById(d, "B001")!;
  b.stok = 101; b.stokMinimum = 100;
  return hitungStatus(b) === "AMAN";
});

// ---- Racikan ----
uji("TC-12", "Racikan normal Vanilla 50 ml x2 mengurangi semua komponen", () => {
  const d = segar();
  const h = catatRacikan(d, "Vanilla", 50, 2, "2026-11-06");
  return (
    h.sukses &&
    cariBahanById(d, "B001")!.stok === 470 && // 500 - 15*2
    cariBahanById(d, "B003")!.stok === 1940 && // 2000 - 30*2
    cariBahanById(d, "B004")!.stok === 290 &&  // 300 - 5*2
    cariBahanById(d, "B006")!.stok === 48 &&   // 50 - 1*2
    d.transaksi.length === 6
  );
});

uji("TC-13", "Racikan ditolak total bila satu komponen kurang (semua-atau-tidak)", () => {
  const d = segar();
  cariBahanById(d, "B006")!.stok = 1; // botol 50 ml tinggal 1, pesan 2
  const h = catatRacikan(d, "Vanilla", 50, 2, "2026-11-06");
  return (
    !h.sukses &&
    cariBahanById(d, "B001")!.stok === 500 &&
    cariBahanById(d, "B003")!.stok === 2000 &&
    d.transaksi.length === 0
  );
});

uji("TC-14", "Racikan tanpa resep ditolak", () => {
  const d = segar();
  const h = catatRacikan(d, "Jasmine", 50, 1, "2026-11-06");
  return !h.sukses && h.pesan.includes("belum diatur");
});

// ---- Opname ----
uji("TC-15", "Opname dengan selisih -20", () => {
  const d = segar();
  cariBahanById(d, "B004")!.stok = 300;
  const h = catatOpname(d, "B004", 280, "2026-11-06");
  return h.sukses && h.selisih === -20 && cariBahanById(d, "B004")!.stok === 280 && d.transaksi.length === 1;
});

uji("TC-16", "Opname tanpa selisih tidak membuat transaksi", () => {
  const d = segar();
  const h = catatOpname(d, "B004", 300, "2026-11-06");
  return h.sukses && h.selisih === 0 && d.transaksi.length === 0;
});

// ---- Laporan ----
uji("TC-17", "Laporan: stok awal + masuk - keluar + penyesuaian = stok akhir", () => {
  const d = segar();
  catatStokMasuk(d, "B001", 200, 0, "", "2026-11-03");    // 500 -> 700
  catatStokKeluar(d, "B001", 50, "2026-11-05", "uji");    // 700 -> 650
  catatOpname(d, "B001", 640, "2026-11-06");              // 650 -> 640 (selisih -10)
  catatStokKeluar(d, "B001", 40, "2026-11-20", "uji");    // 640 -> 600 (di luar periode)
  const baris = buatLaporan(d, "2026-11-01", "2026-11-10").find((r) => r.nama === "Bibit Vanilla")!;
  return (
    baris.stokAwal === 500 && baris.masuk === 200 && baris.keluar === 50 &&
    baris.penyesuaian === -10 && baris.stokAkhir === 640 &&
    baris.stokAwal + baris.masuk - baris.keluar + baris.penyesuaian === baris.stokAkhir
  );
});

uji("TC-18", "Tanggal tidak valid ditolak", () => {
  return (
    validasiTanggal("31-13-2026") === null &&
    validasiTanggal("2026-02-30") === null &&
    validasiTanggal("2026-11-06") === "2026-11-06"
  );
});

// ---- Persistensi ----
uji("TC-19", "Data tetap ada setelah simpan lalu muat ulang", () => {
  const jalur = path.join(os.tmpdir(), `uji-stok-${Date.now()}.json`);
  const d = segar();
  catatStokMasuk(d, "B001", 100, 0, "", "2026-11-06");
  simpanData(jalur, d);
  const dimuat = muatData(jalur);
  fs.unlinkSync(jalur);
  return cariBahanById(dimuat, "B001")!.stok === 600 && dimuat.transaksi.length === 1;
});

console.log(`\nRingkasan: ${lulus} lulus, ${gagal} gagal dari ${lulus + gagal} test case.`);
if (gagal > 0) process.exit(1);
