// ============================================================
// laporan.ts - Laporan stok, daftar belanja, riwayat (FR-11, FR-12, FR-14)
// ============================================================
import { BarisBelanja, BarisLaporan, DataAplikasi, Transaksi } from "./types";
import { nilaiBersih } from "./stok";
import { bulatkan } from "./validasi";

// Laporan periode [tglAwal, tglAkhir]. Tanggal berformat YYYY-MM-DD
// sehingga boleh dibandingkan sebagai teks.
export function buatLaporan(data: DataAplikasi, tglAwal: string, tglAkhir: string): BarisLaporan[] {
  const laporan: BarisLaporan[] = [];

  for (const bahan of data.bahan) {
    let masuk = 0;
    let keluar = 0;
    let penyesuaian = 0;
    let setelahPeriode = 0; // pengaruh transaksi SETELAH tglAkhir

    for (const t of data.transaksi) {
      if (t.idBahan !== bahan.id) continue;
      if (t.tanggal > tglAkhir) {
        setelahPeriode += nilaiBersih(t);
      } else if (t.tanggal >= tglAwal) {
        if (t.jenis === "MASUK") masuk += t.jumlah;
        else if (t.jenis === "KELUAR") keluar += t.jumlah;
        else penyesuaian += t.jumlah;
      }
    }

    // stok akhir periode = stok sekarang dikurangi pengaruh transaksi sesudah periode
    const stokAkhir = bulatkan(bahan.stok - setelahPeriode);
    const stokAwal = bulatkan(stokAkhir - masuk + keluar - penyesuaian);
    laporan.push({
      nama: bahan.nama,
      satuan: bahan.satuan,
      stokAwal,
      masuk: bulatkan(masuk),
      keluar: bulatkan(keluar),
      penyesuaian: bulatkan(penyesuaian),
      stokAkhir,
    });
  }
  return laporan;
}

// Daftar belanja: bahan MENIPIS/HABIS, target stok = 2 x batas minimum
// (angka pengali 2 adalah asumsi awal, dapat dikonfirmasi ke mitra)
export const PENGALI_TARGET = 2;

export function daftarBelanja(data: DataAplikasi): BarisBelanja[] {
  const hasil: BarisBelanja[] = [];
  for (const bahan of data.bahan) {
    if (bahan.stok <= bahan.stokMinimum) {
      const target = bulatkan(bahan.stokMinimum * PENGALI_TARGET);
      const perluDibeli = bulatkan(Math.max(target - bahan.stok, 0));
      hasil.push({
        nama: bahan.nama,
        satuan: bahan.satuan,
        stok: bahan.stok,
        stokMinimum: bahan.stokMinimum,
        targetStok: target,
        perluDibeli,
      });
    }
  }
  return hasil;
}

// Riwayat transaksi satu bahan, urut tanggal (FR-14)
export function riwayatBahan(data: DataAplikasi, idBahan: string): Transaksi[] {
  const hasil: Transaksi[] = [];
  for (const t of data.transaksi) {
    if (t.idBahan === idBahan) hasil.push(t);
  }
  hasil.sort((a, b) => (a.tanggal < b.tanggal ? -1 : a.tanggal > b.tanggal ? 1 : 0));
  return hasil;
}
