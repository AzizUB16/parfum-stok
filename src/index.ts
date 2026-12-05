// ============================================================
// index.ts - Titik masuk program: tab, tampilan, dan event
// Dibangun ke dist/app.js dengan: npm run build
// ============================================================
import { DataAplikasi } from "./types";
import { JALUR_DATA, muatData, simpanData } from "./storage";
import { dataAwal } from "./dataAwal";
import { buatLaporan, daftarBelanja } from "./laporan";
import { tanggalHariIni, validasiTanggal } from "./validasi";
import { menuHapusBahan, menuHapusResep, menuOpname, menuPemakaian, menuRacikan, menuStokMasuk, menuTambahBahan, menuTambahResep, menuUbahBahan, menuUbahHargaBahan } from "./menu";
import { htmlBelanja, htmlFilterLaporan, htmlLaporan, htmlPratinjau, htmlRacik, htmlRingkasan, htmlRiwayat, htmlStok } from "./tampilan";
import { htmlHpp } from "./hpp";
import { tampilToast, tanyaForm } from "./input";

type Tab = "stok" | "racik" | "hpp" | "belanja" | "laporan" | "riwayat";
const NAMA: Record<Tab, string> = { stok: "Stok", racik: "Racik", hpp: "HPP", belanja: "Belanja", laporan: "Laporan", riwayat: "Riwayat" };

let data: DataAplikasi = muatData(JALUR_DATA);
let tab: Tab = "stok";
let pilihResep = "";
let pilihHpp = "";
const periode = { a: tanggalHariIni().slice(0, 8) + "01", b: tanggalHariIni() };

const el = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
const ada = (id: string): boolean => document.getElementById(id) !== null;
const nilai = (id: string): string => (document.getElementById(id) as HTMLInputElement).value;

function pratinjau(): void {
  if (ada("pv")) el("pv").innerHTML = htmlPratinjau(data, nilai("rs"), nilai("rn"));
}
function laporan(): void {
  const a = validasiTanggal(periode.a), b = validasiTanggal(periode.b);
  const pesan = a === null || b === null ? "Tanggal tidak valid. Gunakan format YYYY-MM-DD." : a > b ? "Tanggal awal tidak boleh setelah tanggal akhir." : "";
  el("le").textContent = pesan;
  el("lp").innerHTML = pesan || a === null || b === null ? "" : htmlLaporan(buatLaporan(data, a, b));
}

function gambar(): void {
  const rusak = data.bahan.filter((b) => b.stok <= b.stokMinimum).length;
  el("sum").innerHTML = htmlRingkasan(data);
  el("nav").innerHTML = (Object.keys(NAMA) as Tab[]).map((k) =>
    `<button data-t="${k}" class="${k === tab ? "on" : ""}">${NAMA[k]}${k === "belanja" && rusak ? ` (${rusak})` : ""}</button>`).join("");
  const isi: Record<Tab, () => string> = {
    stok: () => htmlStok(data),
    racik: () => htmlRacik(data, pilihResep),
    hpp: () => htmlHpp(data, pilihHpp),
    belanja: () => htmlBelanja(daftarBelanja(data)),
    laporan: () => htmlFilterLaporan(periode.a, periode.b),
    riwayat: () => htmlRiwayat(data),
  };
  el("main").innerHTML = isi[tab]();
  if (tab === "racik") pratinjau();
  if (tab === "laporan") laporan();
}

async function jalankan(aksi: Promise<boolean>): Promise<void> {
  if (await aksi) { simpanData(JALUR_DATA, data); gambar(); }
}

document.addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-t],[data-a]");
  if (!t) return;
  if (t.dataset.t) { tab = t.dataset.t as Tab; gambar(); return; }
  const id = t.dataset.id ?? "";
  switch (t.dataset.a) {
    case "in": void jalankan(menuStokMasuk(data, id)); break;
    case "price": void jalankan(menuUbahHargaBahan(data, id)); break;
    case "out": void jalankan(menuPemakaian(data, id)); break;
    case "opn": void jalankan(menuOpname(data, id)); break;
    case "add": void jalankan(menuTambahBahan(data)); break;
    case "edit": void jalankan(menuUbahBahan(data, id)); break;
    case "del": void jalankan(menuHapusBahan(data, id)); break;
    case "rnew": void jalankan(menuTambahResep(data)); break;
    case "rdel": void jalankan(menuHapusResep(data, nilai("rs"))); break;
    case "mix": {
      const h = menuRacikan(data, nilai("rs"), nilai("rn"));
      tampilToast(h.pesan);
      if (h.sukses) { simpanData(JALUR_DATA, data); gambar(); } else el("re").textContent = h.pesan;
      break;
    }
    case "copy": {
      const teks = `Daftar belanja HL Parfum (${tanggalHariIni()})\n` + daftarBelanja(data).map((b) => `- ${b.nama}: ${b.perluDibeli} ${b.satuan}`).join("\n");
      navigator.clipboard.writeText(teks).then(() => tampilToast("Daftar belanja disalin"), () => tampilToast("Gagal menyalin"));
      break;
    }
  }
});

document.addEventListener("change", (e) => {
  const target = e.target as HTMLElement;
  if (target.id === "hp") pilihHpp = (target as HTMLSelectElement).value;
});

document.addEventListener("input", (e) => {
  const id = (e.target as HTMLElement).id;
  if (id === "rs") pilihResep = nilai("rs");
  if (id === "rs" || id === "rn") { el("re").textContent = ""; pratinjau(); }
  if (id === "la" || id === "lb") { periode.a = nilai("la").trim(); periode.b = nilai("lb").trim(); laporan(); }
});

el("reset").onclick = () => {
  void jalankan(tanyaForm("Kembalikan data awal?", [], () => { data = dataAwal(); return { sukses: true, pesan: "Data dikembalikan" }; }, "Kembalikan"));
};

gambar();
