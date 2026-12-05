// ============================================================
// hpp.ts - Kalkulasi HPP resep berdasarkan harga modal acuan
// ============================================================
import { DataAplikasi, Resep } from "./types";
import { cariBahanById } from "./bahan";
import { esc } from "./tampilan";

export interface BiayaKomponen {
  nama: string;
  jumlah: number;
  satuan: string;
  hargaUnit: number | null;
  subtotal: number | null;
}

export interface HasilHpp {
  biaya: BiayaKomponen[];
  total: number | null;
}

const rupiah = (angka: number): string => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
}).format(angka);

// Menghitung biaya resep memakai harga modal acuan per ml/pcs.
// null berarti setidaknya satu bahan belum memiliki harga.
export function hitungHpp(data: DataAplikasi, resep: Resep): HasilHpp {
  const biaya = resep.komponen.map((komponen): BiayaKomponen => {
    const bahan = cariBahanById(data, komponen.idBahan);
    if (!bahan || !Number.isFinite(bahan.hargaPerUnit) || !(bahan.hargaPerUnit! > 0)) {
      return {
        nama: bahan?.nama ?? komponen.idBahan,
        jumlah: komponen.jumlah,
        satuan: bahan?.satuan ?? "",
        hargaUnit: null,
        subtotal: null,
      };
    }
    const hargaUnit = bahan.hargaPerUnit!;
    return { nama: bahan.nama, jumlah: komponen.jumlah, satuan: bahan.satuan, hargaUnit, subtotal: komponen.jumlah * hargaUnit };
  });
  const lengkap = biaya.every((item) => item.subtotal !== null);
  return { biaya, total: lengkap ? biaya.reduce((sum, item) => sum + item.subtotal!, 0) : null };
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
  const hasil = hitungHpp(data, resep);
  const belumLengkap = hasil.total === null;
  const baris = hasil.biaya.map((item) => `<div class="row">
    <div><span class="n">${esc(item.nama)}</span><br><small>${item.jumlah} ${esc(item.satuan)} × ${item.hargaUnit === null ? "harga belum diatur" : `${rupiah(item.hargaUnit)} / ${esc(item.satuan)}`}</small></div>
    <b>${item.subtotal === null ? "—" : rupiah(item.subtotal)}</b>
  </div>`).join("");

  return `<div class="bar-t"><h2>Harga pokok produksi (HPP)</h2></div>
    <div class="c">
      <div class="form"><label>Resep<select id="hp">${opsi}</select></label></div>
      <p class="mut">HPP per botol = jumlah tiap bahan dalam resep × harga modal acuan per ml/pcs. Harga acuan bisa diatur dari tab Stok → Atur harga HPP, dan diperbarui kapan saja mengikuti harga supplier/pasar. Harga tidak diambil otomatis dari internet.</p>
      ${baris || `<p class="mut">Resep ini belum memiliki komponen bahan.</p>`}
      <div class="row"><span class="n">Total HPP per botol ${esc(resep.varian)} ${resep.ukuranMl} ml</span><b>${belumLengkap ? "Belum dapat dihitung" : rupiah(hasil.total!)}</b></div>
      ${belumLengkap ? `<p class="mut">Atur harga modal untuk setiap bahan resep melalui tab Stok → Atur harga HPP. Masukkan harga per ml untuk bahan cair atau per pcs untuk botol/kemasan. Untuk harga pembelian, isi stok masuk dengan total biaya pembelian; aplikasi menghitung harga per satuannya.</p>` : `<p class="mut">Perkiraan biaya bahan saja; belum termasuk tenaga kerja, listrik, dan biaya operasional lainnya.</p>`}
    </div>`;
}
