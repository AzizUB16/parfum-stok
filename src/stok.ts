// ============================================================
// stok.ts - Stok masuk, keluar, status, peringatan, opname
// (FR-03 s.d. FR-07, FR-10)
// ============================================================
import { Bahan, DataAplikasi, HasilOpname, HasilProses, StatusStok, Transaksi } from "./types";
import { buatIdBaru, cariBahanById } from "./bahan";
import { bulatkan } from "./validasi";

// Menentukan status stok. BR-05
export function hitungStatus(bahan: Bahan): StatusStok {
  if (bahan.stok <= 0) return "HABIS";
  if (bahan.stok <= bahan.stokMinimum) return "MENIPIS";
  return "AMAN";
}

// Mengumpulkan semua bahan yang MENIPIS atau HABIS (FR-07)
export function cekStokMenipis(data: DataAplikasi): Bahan[] {
  const hasil: Bahan[] = [];
  for (const bahan of data.bahan) {
    if (hitungStatus(bahan) !== "AMAN") hasil.push(bahan);
  }
  return hasil;
}

// Pengaruh satu transaksi terhadap stok (+ menambah, - mengurangi)
export function nilaiBersih(t: Transaksi): number {
  if (t.jenis === "MASUK") return t.jumlah;
  if (t.jenis === "KELUAR") return -t.jumlah;
  return t.jumlah; // PENYESUAIAN sudah bertanda
}

// Mencatat satu transaksi ke riwayat
function tambahRiwayat(data: DataAplikasi, transaksi: Omit<Transaksi, "id">): void {
  const id = buatIdBaru("T", data.transaksi.map((t) => t.id));
  data.transaksi.push({ id, ...transaksi });
}

// Stok masuk / pembelian (FR-03). Aturan: BR-02
export function catatStokMasuk(
  data: DataAplikasi,
  idBahan: string,
  jumlah: number,
  hargaBeli: number,
  supplier: string,
  tanggal: string
): HasilProses {
  const bahan = cariBahanById(data, idBahan);
  if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };
  if (!(jumlah > 0)) return { sukses: false, pesan: "Jumlah harus lebih dari 0." };
  if (!(hargaBeli >= 0)) return { sukses: false, pesan: "Harga beli tidak boleh negatif." };

  bahan.stok = bulatkan(bahan.stok + jumlah);
  tambahRiwayat(data, {
    idBahan: bahan.id,
    jenis: "MASUK",
    jumlah,
    tanggal,
    hargaBeli,
    supplier: supplier.trim() || undefined,
  });
  return {
    sukses: true,
    pesan: `Stok ${bahan.nama} bertambah ${jumlah} ${bahan.satuan}. Sisa: ${bahan.stok} ${bahan.satuan}.`,
  };
}

// Stok keluar manual / pemakaian (FR-04, FR-05). Aturan: BR-02, BR-03
export function catatStokKeluar(
  data: DataAplikasi,
  idBahan: string,
  jumlah: number,
  tanggal: string,
  keterangan: string
): HasilProses {
  const bahan = cariBahanById(data, idBahan);
  if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };
  if (!(jumlah > 0)) return { sukses: false, pesan: "Jumlah harus lebih dari 0." };
  if (jumlah > bahan.stok) {
    return {
      sukses: false,
      pesan: `Stok ${bahan.nama} tidak cukup (sisa ${bahan.stok} ${bahan.satuan}, diminta ${jumlah}).`,
    };
  }

  bahan.stok = bulatkan(bahan.stok - jumlah);
  tambahRiwayat(data, {
    idBahan: bahan.id,
    jenis: "KELUAR",
    jumlah,
    tanggal,
    keterangan: keterangan.trim() || "Pemakaian manual",
  });
  return {
    sukses: true,
    pesan: `Stok ${bahan.nama} berkurang ${jumlah} ${bahan.satuan}. Sisa: ${bahan.stok} ${bahan.satuan}.`,
  };
}

// Stok opname: samakan stok sistem dengan hasil hitung fisik (FR-10)
export function catatOpname(
  data: DataAplikasi,
  idBahan: string,
  stokFisik: number,
  tanggal: string
): HasilOpname {
  const bahan = cariBahanById(data, idBahan);
  if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan.", selisih: 0 };
  if (!(stokFisik >= 0)) {
    return { sukses: false, pesan: "Stok fisik tidak boleh negatif.", selisih: 0 };
  }

  const selisih = bulatkan(stokFisik - bahan.stok);
  if (selisih === 0) {
    return { sukses: true, pesan: `Stok ${bahan.nama} sudah sesuai (selisih 0).`, selisih: 0 };
  }

  tambahRiwayat(data, {
    idBahan: bahan.id,
    jenis: "PENYESUAIAN",
    jumlah: selisih,
    tanggal,
    keterangan: `Opname: sistem ${bahan.stok}, fisik ${stokFisik}`,
  });
  bahan.stok = stokFisik;
  const tanda = selisih > 0 ? "+" : "";
  return {
    sukses: true,
    pesan: `Selisih ${tanda}${selisih} ${bahan.satuan}. Stok ${bahan.nama} disesuaikan menjadi ${stokFisik} ${bahan.satuan}.`,
    selisih,
  };
}
