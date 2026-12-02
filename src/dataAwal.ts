// ============================================================
// dataAwal.ts - Data contoh saat program pertama kali dijalankan.
// CATATAN: angka stok dan takaran resep di bawah hanya CONTOH
// (rasio bibit:alkohol:fixative = 30:60:10). Ganti dengan data
// asli HL Parfum setelah dikonfirmasi ke mitra.
// ============================================================
import { DataAplikasi } from "./types";

export function dataAwal(): DataAplikasi {
  return {
    bahan: [
      { id: "B001", nama: "Bibit Vanilla", kategori: "BIBIT", satuan: "ml", stok: 500, stokMinimum: 100 },
      { id: "B002", nama: "Bibit Lavender", kategori: "BIBIT", satuan: "ml", stok: 300, stokMinimum: 100 },
      { id: "B003", nama: "Alkohol Denaturated", kategori: "PELARUT", satuan: "ml", stok: 2000, stokMinimum: 500 },
      { id: "B004", nama: "Fixative", kategori: "FIXATIVE", satuan: "ml", stok: 300, stokMinimum: 50 },
      { id: "B005", nama: "Botol 30 ml", kategori: "BOTOL", satuan: "pcs", stok: 50, stokMinimum: 10 },
      { id: "B006", nama: "Botol 50 ml", kategori: "BOTOL", satuan: "pcs", stok: 50, stokMinimum: 10 },
      { id: "B007", nama: "Botol 100 ml", kategori: "BOTOL", satuan: "pcs", stok: 30, stokMinimum: 10 },
      { id: "B008", nama: "Sprayer", kategori: "KEMASAN", satuan: "pcs", stok: 130, stokMinimum: 30 },
      { id: "B009", nama: "Label/Stiker", kategori: "KEMASAN", satuan: "pcs", stok: 130, stokMinimum: 30 },
    ],
    transaksi: [],
    resep: [
      {
        varian: "Vanilla", ukuranMl: 30,
        komponen: [
          { idBahan: "B001", jumlah: 9 }, { idBahan: "B003", jumlah: 18 }, { idBahan: "B004", jumlah: 3 },
          { idBahan: "B005", jumlah: 1 }, { idBahan: "B008", jumlah: 1 }, { idBahan: "B009", jumlah: 1 },
        ],
      },
      {
        varian: "Vanilla", ukuranMl: 50,
        komponen: [
          { idBahan: "B001", jumlah: 15 }, { idBahan: "B003", jumlah: 30 }, { idBahan: "B004", jumlah: 5 },
          { idBahan: "B006", jumlah: 1 }, { idBahan: "B008", jumlah: 1 }, { idBahan: "B009", jumlah: 1 },
        ],
      },
      {
        varian: "Vanilla", ukuranMl: 100,
        komponen: [
          { idBahan: "B001", jumlah: 30 }, { idBahan: "B003", jumlah: 60 }, { idBahan: "B004", jumlah: 10 },
          { idBahan: "B007", jumlah: 1 }, { idBahan: "B008", jumlah: 1 }, { idBahan: "B009", jumlah: 1 },
        ],
      },
      {
        varian: "Lavender", ukuranMl: 50,
        komponen: [
          { idBahan: "B002", jumlah: 15 }, { idBahan: "B003", jumlah: 30 }, { idBahan: "B004", jumlah: 5 },
          { idBahan: "B006", jumlah: 1 }, { idBahan: "B008", jumlah: 1 }, { idBahan: "B009", jumlah: 1 },
        ],
      },
    ],
  };
}
