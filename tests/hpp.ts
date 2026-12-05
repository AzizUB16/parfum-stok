// ============================================================
// Pengujian otomatis fitur HPP dan harga modal acuan
// ============================================================
import { dataAwal } from "../src/dataAwal";
import { ubahHargaBahan } from "../src/bahan";
import { catatStokMasuk } from "../src/stok";
import { hitungHpp } from "../src/hpp";

function cek(kondisi: boolean, pesan: string): void {
  if (!kondisi) throw new Error(`GAGAL: ${pesan}`);
  console.log(`LULUS: ${pesan}`);
}

const data = dataAwal();
const resep = data.resep.find((item) => item.varian === "Vanilla" && item.ukuranMl === 50)!;

// Harga acuan bisa disimpan dan digunakan untuk menghitung total biaya resep.
cek(ubahHargaBahan(data, "B001", 1000).sukses, "harga acuan bahan dapat diatur");
cek(ubahHargaBahan(data, "B003", 20).sukses, "harga acuan bahan kedua dapat diatur");
cek(ubahHargaBahan(data, "B004", 500).sukses, "harga acuan bahan ketiga dapat diatur");
cek(ubahHargaBahan(data, "B006", 2000).sukses, "harga acuan kemasan dapat diatur");
cek(ubahHargaBahan(data, "B008", 700).sukses, "harga acuan sprayer dapat diatur");
cek(ubahHargaBahan(data, "B009", 300).sukses, "harga acuan label dapat diatur");
const hasil = hitungHpp(data, resep);
cek(hasil.total === 21200, "HPP Vanilla 50 ml dihitung dari harga satuan tiap komponen");

// Pembelian stok masuk dengan biaya total memperbarui harga unit secara otomatis.
const dataPembelian = dataAwal();
cek(catatStokMasuk(dataPembelian, "B001", 100, 150000, "Supplier", "2026-12-05").sukses, "stok masuk dengan harga berhasil dicatat");
cek(dataPembelian.bahan.find((b) => b.id === "B001")?.hargaPerUnit === 1500, "harga satuan otomatis dihitung dari total pembelian/jumlah");
cek(!ubahHargaBahan(dataPembelian, "B001", 0).sukses, "harga nol ditolak");
cek(hitungHpp(dataAwal(), dataAwal().resep[0]).total === null, "HPP meminta harga bila harga modal belum diatur");
