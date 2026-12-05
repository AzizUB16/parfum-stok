// ============================================================
// hpp.ts - Tampilan dan kalkulasi HPP dari data aplikasi
// ============================================================
import { DataAplikasi, Resep, Transaksi } from "./types";
import { cariBahanById } from "./bahan";
import { esc } from "./tampilan";

interface BiayaKomponen {
  nama: string;
  jumlah: number;
  satuan: string;
  hargaUnit: number | null;
  subtotal: number | null;
  catatan?: string;
}

const rupiah = (angka: number): string => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(angka);

function pembelianTerakhir(data: DataAplikasi, idBahan: string): Transaksi | undefined {
  // Riwayat ditambahkan berurutan; pembelian terbaru menjadi entri terakhir.
  for (let i = data.transaksi.length - 1; i >= 0; i--) {
    const transaksi = data.transaksi[i];
    if (transaksi.idBahan === idBahan && transaksi.jenis === "MASUK") return transaksi;
  }
  return undefined;
}

function rincianBiaya(data: DataAplikasi, resep: Resep): BiayaKomponen[] {
  return resep.komponen.map((komponen) => {
    const bahan = cariBahanById(data, komponen.idBahan);
    if (!bahan) {
      return { nama: komponen.idBahan, jumlah: komponen.jumlah, satuan: "", hargaUnit: null, subtotal: null, catatan: "Bahan tidak ditemukan" };
    }
    const pembelian = pembelianTerakhir(data, bahan.id);
    if (!pembelian || !(pembelian.hargaBeli && pembelian.hargaBeli > 0) || !(pembelian.jumlah > 0)) {
      return { nama: bahan.nama, jumlah: komponen.jumlah, satuan: bahan.satuan, hargaUnit: null, subtotal: null, catatan: "Harga pembelian belum dicatat" };
    }
    const hargaUnit = pembelian.hargaBeli / pembelian.jumlah;
    return { nama: bahan.nama, jumlah: komponen.jumlah, satuan: bahan.satuan, hargaUnit, subtotal: komponen.jumlah * hargaUnit };
  });
}

const kunciResep = (resep: Resep): string => `${resep.varian}|${resep.ukuranMl}`;

export function htmlHpp(data: DataAplikasi, pilihan: string): string {
  if (!data.resep.length) {
    return `<div class="c empty">Belum ada resep untuk dihitung HPP-nya.<br><br><button class="btn" data-a="rnew">+ Buat resep</button></div>`;
  }

  const resep = data.resep.find((item) => kunciResep(item) === pilihan) ?? data.resep[0];
  const opsi = data.resep.map((item) => {
    const key = kunciResep(item);
    return `<option value="${esc(key)}"${key === kunciResep(resep) ? " selected" : ""}>${esc(item.varian)} ${item.ukuranMl} ml</option>`;
  }).join("");
  const biaya = rincianBiaya(data, resep);
  const belumLengkap = biaya.some((item) => item.subtotal === null);
  const total = biaya.reduce((sum, item) => sum + (item.subtotal ?? 0), 0);
  const hargaJual = data.transaksi.length; // harga jual tidak disimpan dalam model aplikasi.
  void hargaJual;

  const baris = biaya.map((item) => `<div class="row">
    <div><span class="n">${esc(item.nama)}</span><br><small>${item.jumlah} ${esc(item.satuan)} × ${item.hargaUnit === null ? "harga belum tersedia" : `${rupiah(item.hargaUnit)} / ${esc(item.satuan)}`}</small></div>
    <b>${item.subtotal === null ? "—" : rupiah(item.subtotal)}</b>
  </div>`).join("");

  return `<div class="bar-t"><h2>Harga pokok produksi (HPP)</h2></div>
    <div class="c">
      <div class="form"><label>Resep<select id="hp">${opsi}</select></label></div>
      <p class="mut">HPP dihitung dari takaran satu resep dan harga pembelian terakhir yang dicatat pada tab Stok.</p>
      ${baris || `<p class="mut">Resep ini belum memiliki komponen bahan.</p>`}
      <div class="row"><span class="n">Total HPP per botol ${esc(resep.varian)} ${resep.ukuranMl} ml</span><b>${belumLengkap ? "Belum dapat dihitung" : rupiah(total)}</b></div>
      ${belumLengkap ? `<p class="mut">Lengkapi harga pembelian terakhir untuk setiap bahan: catat stok masuk dan isi kolom Harga beli. HPP belum mencakup biaya lain seperti tenaga kerja atau kemasan yang tidak ada di resep.</p>` : `<p class="mut">HPP ini hanya mencakup bahan yang ada di resep. Harga jual belum dicatat di aplikasi, jadi profit dan margin belum dapat dihitung.</p>`}
    </div>`;
}
