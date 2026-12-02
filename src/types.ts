// ============================================================
// types.ts - Definisi tipe data yang dipakai seluruh program
// ============================================================

export type Kategori = "BIBIT" | "PELARUT" | "FIXATIVE" | "BOTOL" | "KEMASAN";
export type Satuan = "ml" | "pcs";
export type JenisTransaksi = "MASUK" | "KELUAR" | "PENYESUAIAN";
export type StatusStok = "AMAN" | "MENIPIS" | "HABIS";
export type UkuranMl = 30 | 50 | 100;

// Satu jenis bahan baku (mis. "Bibit Vanilla")
export interface Bahan {
  id: string;          // contoh: "B001"
  nama: string;
  kategori: Kategori;
  satuan: Satuan;
  stok: number;        // sisa stok saat ini
  stokMinimum: number; // batas minimum sebelum dianggap menipis
}

// Satu kejadian perubahan stok (riwayat)
export interface Transaksi {
  id: string;          // contoh: "T001"
  idBahan: string;
  jenis: JenisTransaksi;
  jumlah: number;      // MASUK/KELUAR: selalu positif. PENYESUAIAN: bertanda (+/-)
  tanggal: string;     // format YYYY-MM-DD
  keterangan?: string;
  hargaBeli?: number;  // hanya untuk MASUK
  supplier?: string;   // hanya untuk MASUK
}

// Satu baris takaran dalam resep
export interface KomponenResep {
  idBahan: string;
  jumlah: number;      // jumlah bahan untuk 1 botol
}

// Resep racikan: varian + ukuran botol -> daftar takaran
export interface Resep {
  varian: string;
  ukuranMl: UkuranMl;
  komponen: KomponenResep[];
}

// Hasil dari proses yang bisa berhasil/gagal
export interface HasilProses {
  sukses: boolean;
  pesan: string;
}

export interface HasilOpname extends HasilProses {
  selisih: number;
}

// Satu baris laporan stok
export interface BarisLaporan {
  nama: string;
  satuan: Satuan;
  stokAwal: number;
  masuk: number;
  keluar: number;
  penyesuaian: number;
  stokAkhir: number;
}

// Satu baris daftar belanja
export interface BarisBelanja {
  nama: string;
  satuan: Satuan;
  stok: number;
  stokMinimum: number;
  targetStok: number;
  perluDibeli: number;
}

// Seluruh data aplikasi (yang disimpan ke file JSON)
export interface DataAplikasi {
  bahan: Bahan[];
  transaksi: Transaksi[];
  resep: Resep[];
}
