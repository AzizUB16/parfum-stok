// ============================================================
// tampilan.ts - Membuat tampilan (HTML) dari data
// ============================================================
import { Bahan, BarisBelanja, BarisLaporan, DataAplikasi, Resep } from "./types";
import { cariBahanById } from "./bahan";
import { hitungStatus } from "./stok";
import { bulatkan, parseAngkaPositif } from "./validasi";

export function esc(t: string): string {
  const peta: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
  return t.replace(/[&<>\"]/g, (c) => peta[c]);
}
const warna = (s: string): string => (s === "AMAN" ? "ok" : s === "MENIPIS" ? "warn" : "bad");
const kunci = (r: Resep): string => `${r.varian}|${r.ukuranMl}`;
const kosong = (teks: string): string => `<div class="c empty">${teks}</div>`;
const rupiah = (angka: number): string => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(angka);

export function htmlRingkasan(data: DataAplikasi): string {
  const n = { AMAN: 0, MENIPIS: 0, HABIS: 0 };
  data.bahan.forEach((b) => n[hitungStatus(b)]++);
  return (["AMAN", "MENIPIS", "HABIS"] as const)
    .map((k) => `<div><b style="color:var(--${warna(k)})">${n[k]}</b><span>bahan ${k.toLowerCase()}</span></div>`).join("");
}

function kartu(b: Bahan): string {
  const s = hitungStatus(b);
  const p = Math.min(100, (b.stok / Math.max(b.stokMinimum * 3, 1)) * 100);
  const tombol = (a: string, t: string): string => `<button data-a="${a}" data-id="${b.id}">${t}</button>`;
  const harga = b.hargaPerUnit && b.hargaPerUnit > 0
    ? `<small>Harga acuan HPP ${rupiah(b.hargaPerUnit)}/${b.satuan}</small>`
    : `<small>Harga HPP belum diatur</small>`;
  return `<article class="c"><div class="top"><div><h3>${esc(b.nama)}</h3><small>${b.kategori.toLowerCase()}</small></div><span class="pill ${s}">${s.toLowerCase()}</span></div>
<div class="big">${b.stok} <i>${b.satuan}</i></div><div class="meter"><b style="width:${p}%;background:var(--${warna(s)})"></b></div><small>Minimum ${b.stokMinimum} ${b.satuan}</small><br>${harga}
<div class="acts">${tombol("in", "Masuk")}${tombol("out", "Pakai")}${tombol("opn", "Opname")}</div><div class="acts sub">${tombol("price", "Atur harga HPP")}${tombol("edit", "Ubah")}${tombol("del", "Hapus")}</div></article>`;
}
export function htmlStok(data: DataAplikasi): string {
  return `<div class="bar-t"><h2>Bahan baku</h2><button class="btn" data-a="add">+ Bahan</button></div>` +
    (data.bahan.length ? `<div class="grid">${data.bahan.map(kartu).join("")}</div>` : kosong("Belum ada bahan."));
}

export function htmlRacik(data: DataAplikasi, pilih: string): string {
  if (!data.resep.length) return kosong(`Belum ada resep.<br><br><button class="btn" data-a="rnew">+ Resep</button>`);
  const opsi = data.resep.map((r) => `<option value="${esc(kunci(r))}"${kunci(r) === pilih ? " selected" : ""}>${esc(r.varian)} ${r.ukuranMl} ml</option>`).join("");
  return `<div class="c"><h2 style="margin:0 0 14px;font:600 22px Fraunces,Georgia,serif">Catat racikan parfum</h2><div class="form"><label>Resep<select id="rs">${opsi}</select></label><label>Jumlah botol<input id="rn" value="1" inputmode="numeric" autocomplete="off"></label></div><div id="pv"></div><p class="err" id="re"></p>
<div class="btns" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn" data-a="mix">Racik sekarang</button><button class="btn g" data-a="rnew">+ Resep</button><button class="btn g" data-a="rdel">Hapus resep</button></div></div>`;
}
export function htmlPratinjau(data: DataAplikasi, pilih: string, botolTeks: string): string {
  const r = data.resep.find((x) => kunci(x) === pilih);
  const n = parseAngkaPositif(botolTeks);
  if (!r || n === null || n !== Math.floor(n)) return `<p class="mut">Isi jumlah botol dengan bilangan bulat lebih dari 0.</p>`;
  return r.komponen.map((k) => {
    const b = cariBahanById(data, k.idBahan);
    if (!b) return "";
    const perlu = bulatkan(k.jumlah * n), cukup = b.stok >= perlu;
    return `<div class="row"><span class="n">${esc(b.nama)}</span><span style="color:var(--${cukup ? "ok" : "bad"})">perlu ${perlu} / ada ${b.stok} ${b.satuan}${cukup ? " ✓" : " ✗"}</span></div>`;
  }).join("");
}

export function htmlBelanja(baris: BarisBelanja[]): string {
  if (!baris.length) return kosong("Semua stok aman. Belum ada yang perlu dibeli.");
  return `<div class="bar-t"><h2>Daftar belanja</h2><button class="btn g" data-a="copy">Salin daftar</button></div><div class="c">` +
    baris.map((b) => `<div class="row"><div><span class="n">${esc(b.nama)}</span><br><small>stok ${b.stok} dari minimum ${b.stokMinimum} ${b.satuan}</small></div><b>beli ${b.perluDibeli} ${b.satuan}</b></div>`).join("") +
    `</div><p class="mut">Jumlah beli = target stok − stok sekarang.</p>`;
}

export function htmlLaporan(baris: BarisLaporan[]): string {
  return `<div class="tw"><table><thead><tr><th>Bahan</th><th>Awal</th><th>Masuk</th><th>Keluar</th><th>Penyesuaian</th><th>Akhir</th></tr></thead><tbody>` +
    baris.map((b) => `<tr><td>${esc(b.nama)} <small>${b.satuan}</small></td><td>${b.stokAwal}</td><td>${b.masuk}</td><td>${b.keluar}</td><td>${b.penyesuaian}</td><td><b>${b.stokAkhir}</b></td></tr>`).join("") +
    `</tbody></table></div>`;
}
export function htmlFilterLaporan(a: string, b: string): string {
  return `<div class="bar-t"><h2>Laporan stok per periode</h2></div><div class="c"><div class="form" style="grid-template-columns:1fr 1fr"><label>Dari<input id="la" value="${a}" autocomplete="off"></label><label>Sampai<input id="lb" value="${b}" autocomplete="off"></label></div><p class="err" id="le"></p><div id="lp"></div></div>`;
}

export function htmlRiwayat(data: DataAplikasi): string {
  if (!data.transaksi.length) return kosong("Belum ada transaksi. Catat stok masuk atau pemakaian dari tab Stok.");
  return `<div class="bar-t"><h2>Riwayat transaksi</h2></div><div class="c">` + data.transaksi.slice(-60).reverse().map((t) => {
    const b = cariBahanById(data, t.idBahan);
    const naik = t.jenis === "MASUK" || (t.jenis === "PENYESUAIAN" && t.jumlah > 0);
    return `<div class="row"><div><span class="n">${esc(b ? b.nama : "(dihapus)")}</span><br><small>${t.tanggal} · ${t.jenis.toLowerCase()}${t.keterangan ? " · " + esc(t.keterangan) : ""}</small></div><b style="color:var(--${naik ? "ok" : "bad"})">${naik ? "+" : ""}${t.jumlah} ${b ? b.satuan : ""}</b></div>`;
  }).join("") + `</div>`;
}
