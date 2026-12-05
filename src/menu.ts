// ============================================================
// menu.ts - Alur interaksi tiap aksi. Hanya file ini (dan
// input/tampilan/index) yang berhubungan dengan layar. Semua
// aturan bisnis tetap dikerjakan modul logika.
// ============================================================
import { DataAplikasi, HasilProses, KomponenResep } from "./types";
import { cariBahanById, hapusBahan, tambahBahan, ubahBahan, ubahHargaBahan } from "./bahan";
import { catatOpname, catatStokKeluar, catatStokMasuk } from "./stok";
import { catatRacikan, hapusResep, simpanResep } from "./resep";
import { daftarKategori, parseAngkaNonNegatif, parseAngkaPositif, parseKategori, tanggalHariIni, tentukanSatuan, validasiTanggal } from "./validasi";
import { Isian, konfirmasi, tampilToast, tanyaForm } from "./input";

const salah = (pesan: string): HasilProses => ({ sukses: false, pesan });
const TGL: Isian = { k: "t", l: "Tanggal (YYYY-MM-DD)", v: tanggalHariIni() };

export function menuStokMasuk(data: DataAplikasi, id: string): Promise<boolean> {
  const b = cariBahanById(data, id);
  if (!b) { tampilToast("Bahan tidak ditemukan."); return Promise.resolve(false); }
  return tanyaForm(`Stok masuk: ${b.nama}`, [TGL, { k: "j", l: `Jumlah (${b.satuan})`, mode: "decimal" },
    { k: "h", l: "Total harga beli (opsional, Rp)", mode: "decimal", half: true }, { k: "s", l: "Supplier (opsional)", half: true }], (v) => {
    const t = validasiTanggal(v.t); if (t === null) return salah("Tanggal tidak valid.");
    const j = parseAngkaPositif(v.j); if (j === null) return salah("Jumlah harus angka lebih dari 0.");
    const h = v.h.trim() === "" ? 0 : parseAngkaNonNegatif(v.h); if (h === null) return salah("Total harga beli harus angka, minimal 0.");
    return catatStokMasuk(data, id, j, h, v.s, t);
  });
}

// Atur harga acuan secara manual agar HPP tetap bisa dihitung untuk stok awal
// dan dapat diperbarui kapan pun harga pasar/supplier berubah.
export function menuUbahHargaBahan(data: DataAplikasi, id: string): Promise<boolean> {
  const b = cariBahanById(data, id);
  if (!b) { tampilToast("Bahan tidak ditemukan."); return Promise.resolve(false); }
  return tanyaForm(`Harga modal acuan: ${b.nama}`, [
    { k: "h", l: `Harga per ${b.satuan} (Rp)`, v: b.hargaPerUnit === undefined ? "" : String(b.hargaPerUnit), mode: "decimal" },
  ], (v) => {
    const harga = parseAngkaPositif(v.h);
    if (harga === null) return salah("Harga per satuan harus angka lebih dari 0.");
    return ubahHargaBahan(data, id, harga);
  }, "Simpan harga");
}

export function menuPemakaian(data: DataAplikasi, id: string): Promise<boolean> {
  const b = cariBahanById(data, id);
  if (!b) { tampilToast("Bahan tidak ditemukan."); return Promise.resolve(false); }
  return tanyaForm(`Pemakaian: ${b.nama}`, [TGL, { k: "j", l: `Jumlah (${b.satuan})`, mode: "decimal" }, { k: "c", l: "Catatan (opsional)" }], (v) => {
    const t = validasiTanggal(v.t); if (t === null) return salah("Tanggal tidak valid.");
    const j = parseAngkaPositif(v.j); if (j === null) return salah("Jumlah harus angka lebih dari 0.");
    return catatStokKeluar(data, id, j, t, v.c);
  });
}

export function menuOpname(data: DataAplikasi, id: string): Promise<boolean> {
  const b = cariBahanById(data, id);
  if (!b) { tampilToast("Bahan tidak ditemukan."); return Promise.resolve(false); }
  return tanyaForm(`Opname: ${b.nama}`, [TGL, { k: "f", l: `Stok fisik di rak (${b.satuan}), sistem: ${b.stok}`, mode: "decimal" }], (v) => {
    const t = validasiTanggal(v.t); if (t === null) return salah("Tanggal tidak valid.");
    const f = parseAngkaNonNegatif(v.f); if (f === null) return salah("Stok fisik harus angka, minimal 0.");
    return catatOpname(data, id, f, t);
  }, "Cocokkan");
}

export function menuTambahBahan(data: DataAplikasi): Promise<boolean> {
  return tanyaForm("Bahan baru", [{ k: "n", l: "Nama bahan" }, { k: "k", l: "Kategori", opsi: daftarKategori() },
    { k: "s", l: "Stok awal", v: "0", mode: "decimal", half: true }, { k: "m", l: "Stok minimum", mode: "decimal", half: true }], (v) => {
    const kat = parseKategori(v.k); if (kat === null) return salah("Kategori tidak valid.");
    const s = parseAngkaNonNegatif(v.s); if (s === null) return salah("Stok awal harus angka, minimal 0.");
    const m = parseAngkaNonNegatif(v.m); if (m === null) return salah("Stok minimum harus angka, minimal 0.");
    return tambahBahan(data, v.n, kat, tentukanSatuan(kat), s, m);
  });
}

export function menuUbahBahan(data: DataAplikasi, id: string): Promise<boolean> {
  const b = cariBahanById(data, id);
  if (!b) { tampilToast("Bahan tidak ditemukan."); return Promise.resolve(false); }
  return tanyaForm("Ubah bahan", [{ k: "n", l: "Nama bahan", v: b.nama }, { k: "m", l: `Stok minimum (${b.satuan})`, v: String(b.stokMinimum), mode: "decimal" }], (v) => {
    const m = parseAngkaNonNegatif(v.m); if (m === null) return salah("Stok minimum harus angka, minimal 0.");
    return ubahBahan(data, id, v.n, m);
  });
}

export async function menuHapusBahan(data: DataAplikasi, id: string): Promise<boolean> {
  const b = cariBahanById(data, id);
  if (!b) { tampilToast("Bahan tidak ditemukan."); return false; }
  if (!(await konfirmasi(`Hapus “${b.nama}”?`, "Hapus"))) return false;
  const h = hapusBahan(data, id, true);
  tampilToast(h.pesan);
  return h.sukses;
}

export function menuRacikan(data: DataAplikasi, kunciResep: string, botolTeks: string): HasilProses {
  const [varian, ukuran] = kunciResep.split("|");
  const n = parseAngkaPositif(botolTeks);
  if (n === null || n !== Math.floor(n)) return salah("Jumlah botol harus bilangan bulat lebih dari 0.");
  return catatRacikan(data, varian, Number(ukuran), n, tanggalHariIni());
}

export function menuTambahResep(data: DataAplikasi): Promise<boolean> {
  const nama = data.bahan.map((b) => b.nama), kosong = "(tidak dipakai)";
  const isian: Isian[] = [{ k: "v", l: "Nama varian (mis. Jasmine)", half: true }, { k: "u", l: "Ukuran (ml)", opsi: ["30", "50", "100"], half: true }];
  for (let i = 1; i <= 6; i++) isian.push({ k: "b" + i, l: "Bahan " + i, opsi: [kosong, ...nama], half: true }, { k: "j" + i, l: "Takaran per botol", mode: "decimal", half: true });
  return tanyaForm("Resep baru (takaran per 1 botol)", isian, (v) => {
    const komponen: KomponenResep[] = [];
    for (let i = 1; i <= 6; i++) {
      if (v["b" + i] === kosong) continue;
      const b = data.bahan.find((x) => x.nama === v["b" + i]);
      if (!b) continue;
      if (komponen.some((k) => k.idBahan === b.id)) return salah(`Bahan “${b.nama}” dipilih dua kali.`);
      const j = parseAngkaPositif(v["j" + i]); if (j === null) return salah(`Takaran ${b.nama} harus angka lebih dari 0.`);
      komponen.push({ idBahan: b.id, jumlah: j });
    }
    return simpanResep(data, v.v, Number(v.u), komponen);
  });
}

export async function menuHapusResep(data: DataAplikasi, kunciResep: string): Promise<boolean> {
  const [varian, ukuran] = kunciResep.split("|");
  if (!(await konfirmasi(`Hapus resep “${varian} ${ukuran} ml”?`, "Hapus"))) return false;
  const h = hapusResep(data, varian, Number(ukuran));
  tampilToast(h.pesan);
  return h.sukses;
}
