// ============================================================
// bahan.ts - Mengelola data bahan baku (FR-01, FR-02)
// ============================================================
import { Bahan, DataAplikasi, HasilProses, Kategori, Satuan } from "./types";

// Membuat ID berikutnya, mis. dari ["B001","B002"] menjadi "B003"
export function buatIdBaru(awalan: string, daftarId: string[]): string {
  let terbesar = 0;
  for (const id of daftarId) {
    const nomor = Number(id.slice(awalan.length));
    if (Number.isInteger(nomor) && nomor > terbesar) terbesar = nomor;
  }
  return awalan + String(terbesar + 1).padStart(3, "0");
}

// Mencari bahan berdasarkan ID (tidak peka huruf besar/kecil)
export function cariBahanById(data: DataAplikasi, id: string): Bahan | undefined {
  for (const bahan of data.bahan) {
    if (bahan.id.toUpperCase() === id.trim().toUpperCase()) return bahan;
  }
  return undefined;
}

// Mencari bahan berdasarkan kata kunci pada nama atau kategori (FR-02)
export function cariBahan(data: DataAplikasi, kataKunci: string): Bahan[] {
  const kunci = kataKunci.trim().toLowerCase();
  const hasil: Bahan[] = [];
  for (const bahan of data.bahan) {
    const cocok = bahan.nama.toLowerCase().includes(kunci) || bahan.kategori.toLowerCase().includes(kunci);
    if (cocok) hasil.push(bahan);
  }
  return hasil;
}

// Menambah bahan baru. Aturan: BR-01, BR-04
export function tambahBahan(
  data: DataAplikasi,
  nama: string,
  kategori: Kategori,
  satuan: Satuan,
  stokAwal: number,
  stokMinimum: number
): HasilProses {
  const namaBersih = nama.trim();
  if (namaBersih === "") return { sukses: false, pesan: "Nama bahan tidak boleh kosong." };
  for (const bahan of data.bahan) {
    if (bahan.nama.toLowerCase() === namaBersih.toLowerCase()) {
      return { sukses: false, pesan: `Bahan "${bahan.nama}" sudah terdaftar (${bahan.id}).` };
    }
  }
  if (!(stokAwal >= 0) || !(stokMinimum >= 0)) {
    return { sukses: false, pesan: "Stok awal dan batas minimum tidak boleh negatif." };
  }
  const idBaru = buatIdBaru("B", data.bahan.map((b) => b.id));
  data.bahan.push({ id: idBaru, nama: namaBersih, kategori, satuan, stok: stokAwal, stokMinimum });
  return { sukses: true, pesan: `Bahan "${namaBersih}" ditambahkan dengan ID ${idBaru}.` };
}

// Menetapkan harga modal acuan saat ini per satuan (ml/pcs), dapat diperbarui mengikuti harga pasar.
export function ubahHargaBahan(data: DataAplikasi, id: string, hargaPerUnit: number): HasilProses {
  const bahan = cariBahanById(data, id);
  if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };
  if (!Number.isFinite(hargaPerUnit) || hargaPerUnit <= 0) {
    return { sukses: false, pesan: "Harga per satuan harus lebih dari 0." };
  }
  bahan.hargaPerUnit = hargaPerUnit;
  return { sukses: true, pesan: `Harga HPP ${bahan.nama} diperbarui.` };
}

// Mengubah nama dan/atau batas minimum. Nilai kosong/null = tidak diubah.
export function ubahBahan(
  data: DataAplikasi,
  id: string,
  namaBaru: string,
  stokMinimumBaru: number | null
): HasilProses {
  const bahan = cariBahanById(data, id);
  if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };

  const nama = namaBaru.trim();
  if (nama !== "") {
    for (const lain of data.bahan) {
      if (lain.id !== bahan.id && lain.nama.toLowerCase() === nama.toLowerCase()) {
        return { sukses: false, pesan: `Nama "${nama}" sudah dipakai bahan lain.` };
      }
    }
    bahan.nama = nama;
  }
  if (stokMinimumBaru !== null) {
    if (stokMinimumBaru < 0) return { sukses: false, pesan: "Batas minimum tidak boleh negatif." };
    bahan.stokMinimum = stokMinimumBaru;
  }
  return { sukses: true, pesan: `Data ${bahan.id} diperbarui.` };
}

// Menghapus bahan. BR-07: bahan yang punya riwayat butuh konfirmasi.
export function hapusBahan(data: DataAplikasi, id: string, sudahKonfirmasi: boolean): HasilProses {
  const bahan = cariBahanById(data, id);
  if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };

  for (const resep of data.resep) {
    for (const komponen of resep.komponen) {
      if (komponen.idBahan === bahan.id) {
        return { sukses: false, pesan: `Tidak bisa dihapus: dipakai resep ${resep.varian} ${resep.ukuranMl} ml.` };
      }
    }
  }

  const punyaRiwayat = data.transaksi.some((t) => t.idBahan === bahan.id);
  if (punyaRiwayat && !sudahKonfirmasi) {
    return { sukses: false, pesan: "Bahan punya riwayat transaksi. Perlu konfirmasi untuk menghapus." };
  }

  data.bahan = data.bahan.filter((b) => b.id !== bahan.id);
  data.transaksi = data.transaksi.filter((t) => t.idBahan !== bahan.id);
  return { sukses: true, pesan: `Bahan "${bahan.nama}" dihapus.` };
}
