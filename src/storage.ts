// ============================================================
// storage.ts - Menyimpan dan memuat data (FR-13)
// Di browser: localStorage. Di Node (pengujian): file JSON.
// ============================================================
import { DataAplikasi } from "./types";
import { dataAwal } from "./dataAwal";

// Di browser dipakai sebagai nama kunci localStorage; di Node sebagai jalur file
export const JALUR_DATA = "data/stok.json";
const diBrowser = typeof window !== "undefined";

function valid(data: DataAplikasi): boolean {
  return Array.isArray(data.bahan) && Array.isArray(data.transaksi) && Array.isArray(data.resep);
}

export function muatData(jalur: string): DataAplikasi {
  try {
    let isi: string | null;
    if (diBrowser) {
      isi = window.localStorage.getItem(jalur);
    } else {
      const fs = require("fs");
      isi = fs.existsSync(jalur) ? fs.readFileSync(jalur, "utf-8") : null;
    }
    if (isi === null) return dataAwal();
    const data = JSON.parse(isi) as DataAplikasi;
    if (!valid(data)) throw new Error("Struktur data tidak sesuai");
    return data;
  } catch (error) {
    console.log("PERINGATAN: data rusak, memakai data awal.");
    return dataAwal();
  }
}

// Di Node, file lama dicadangkan dulu ke .bak (NFR-04)
export function simpanData(jalur: string, data: DataAplikasi): void {
  const teks = JSON.stringify(data, null, 2);
  if (diBrowser) {
    try { window.localStorage.setItem(jalur, teks); } catch (error) { console.log("Gagal menyimpan ke browser."); }
    return;
  }
  const fs = require("fs");
  const path = require("path");
  fs.mkdirSync(path.dirname(jalur), { recursive: true });
  if (fs.existsSync(jalur)) fs.copyFileSync(jalur, jalur + ".bak");
  fs.writeFileSync(jalur, teks, "utf-8");
}
