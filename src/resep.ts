// ============================================================
// resep.ts - Resep racikan dan pencatatan racikan (FR-08, FR-09)
// ============================================================
import { DataAplikasi, HasilProses, KomponenResep, Resep, UkuranMl } from "./types";
import { buatIdBaru, cariBahanById } from "./bahan";
import { bulatkan } from "./validasi";

const UKURAN_VALID: number[] = [15,30, 50, 100,150];

export function cariResep(data: DataAplikasi, varian: string, ukuranMl: number): Resep | undefined {
  for (const resep of data.resep) {
    if (resep.varian.toLowerCase() === varian.trim().toLowerCase() && resep.ukuranMl === ukuranMl) {
      return resep;
    }
  }
  return undefined;
}

// Daftar nama varian unik (untuk ditampilkan di menu)
export function daftarVarian(data: DataAplikasi): string[] {
  const hasil: string[] = [];
  for (const resep of data.resep) {
    if (!hasil.includes(resep.varian)) hasil.push(resep.varian);
  }
  return hasil;
}

// Menyimpan resep baru, atau menimpa resep varian+ukuran yang sama
export function simpanResep(
  data: DataAplikasi,
  varian: string,
  ukuranMl: number,
  komponen: KomponenResep[]
): HasilProses {
  if (varian.trim() === "") return { sukses: false, pesan: "Nama varian tidak boleh kosong." };
  if (!UKURAN_VALID.includes(ukuranMl)) {
    return { sukses: false, pesan: "Ukuran botol harus 15, 30, 50, 100, atau 150ml." };
  }
  if (komponen.length === 0) return { sukses: false, pesan: "Resep minimal punya 1 bahan." };

  for (const k of komponen) {
    if (!cariBahanById(data, k.idBahan)) {
      return { sukses: false, pesan: `Bahan ${k.idBahan} tidak ditemukan.` };
    }
    if (!(k.jumlah > 0)) {
      return { sukses: false, pesan: "Jumlah tiap bahan dalam resep harus lebih dari 0." };
    }
  }

  const ada = cariResep(data, varian, ukuranMl);
  if (ada) {
    ada.komponen = komponen;
    return { sukses: true, pesan: `Resep ${ada.varian} ${ukuranMl} ml diperbarui.` };
  }
  data.resep.push({ varian: varian.trim(), ukuranMl: ukuranMl as UkuranMl, komponen });
  return { sukses: true, pesan: `Resep ${varian.trim()} ${ukuranMl} ml disimpan.` };
}

// Mencatat racikan. BR-06: semua komponen cukup, atau tidak ada yang dikurangi.
export function catatRacikan(
  data: DataAplikasi,
  varian: string,
  ukuranMl: number,
  jumlahBotol: number,
  tanggal: string
): HasilProses {
  if (!Number.isInteger(jumlahBotol) || jumlahBotol <= 0) {
    return { sukses: false, pesan: "Jumlah botol harus bilangan bulat lebih dari 0." };
  }
  const resep = cariResep(data, varian, ukuranMl);
  if (!resep) {
    return { sukses: false, pesan: `Resep ${varian} ${ukuranMl} ml belum diatur.` };
  }

  // TAHAP 1: cek semua komponen dulu, belum ada stok yang diubah
  const kekurangan: string[] = [];
  for (const k of resep.komponen) {
    const bahan = cariBahanById(data, k.idBahan);
    if (!bahan) {
      kekurangan.push(`${k.idBahan} (bahan tidak ditemukan)`);
      continue;
    }
    const kebutuhan = bulatkan(k.jumlah * jumlahBotol);
    if (bahan.stok < kebutuhan) {
      kekurangan.push(`${bahan.nama} (butuh ${kebutuhan}, sisa ${bahan.stok} ${bahan.satuan})`);
    }
  }
  if (kekurangan.length > 0) {
    return { sukses: false, pesan: "Stok tidak cukup: " + kekurangan.join("; ") + ". Tidak ada stok yang dikurangi." };
  }

  // TAHAP 2: semua cukup, baru kurangi dan catat riwayat
  const ket = `Racikan ${resep.varian} ${ukuranMl} ml x${jumlahBotol}`;
  for (const k of resep.komponen) {
    const bahan = cariBahanById(data, k.idBahan)!;
    const kebutuhan = bulatkan(k.jumlah * jumlahBotol);
    bahan.stok = bulatkan(bahan.stok - kebutuhan);
    const id = buatIdBaru("T", data.transaksi.map((t) => t.id));
    data.transaksi.push({
      id,
      idBahan: bahan.id,
      jenis: "KELUAR",
      jumlah: kebutuhan,
      tanggal,
      keterangan: ket,
    });
  }
  return { sukses: true, pesan: `${ket} tercatat. Stok semua komponen sudah dikurangi.` };
}

// Menghapus satu resep (varian + ukuran). Stok dan riwayat tidak berubah.
export function hapusResep(data: DataAplikasi, varian: string, ukuranMl: number): HasilProses {
  const i = data.resep.findIndex((r) => r.varian.toLowerCase() === varian.toLowerCase() && r.ukuranMl === ukuranMl);
  if (i < 0) return { sukses: false, pesan: "Resep tidak ditemukan." };
  data.resep.splice(i, 1);
  return { sukses: true, pesan: `Resep ${varian} ${ukuranMl} ml dihapus.` };
}
