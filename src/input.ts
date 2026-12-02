// ============================================================
// input.ts - Form dialog di web (pengganti pembacaan terminal)
// Pola sama dengan HasilProses: fungsi "proses" mengembalikan
// berhasil/gagal. Bila gagal, pesan tampil di dialog dan form
// tetap terbuka (input salah diulang). NFR-02
// ============================================================
import { HasilProses } from "./types";
import { esc } from "./tampilan";

export interface Isian { k: string; l: string; v?: string; opsi?: string[]; half?: boolean; mode?: "decimal" | "numeric"; }

export function tampilToast(pesan: string): void {
  const t = document.getElementById("toast") as HTMLElement;
  if (!pesan) return;
  t.textContent = pesan;
  t.classList.add("on");
  window.setTimeout(() => t.classList.remove("on"), 2600);
}

export function tanyaForm(judul: string, isian: Isian[], proses: (v: Record<string, string>) => HasilProses, tombol = "Simpan"): Promise<boolean> {
  return new Promise((selesai) => {
    const dlg = document.getElementById("dlg") as HTMLDialogElement;
    const f = document.getElementById("df") as HTMLFormElement;
    (document.getElementById("dt") as HTMLElement).textContent = judul;
    f.innerHTML = isian.map((i) => {
      const kontrol = i.opsi
        ? `<select name="${i.k}">${i.opsi.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`
        : `<input name="${i.k}" value="${esc(i.v ?? "")}" ${i.mode ? `inputmode="${i.mode}"` : ""} autocomplete="off">`;
      return `<label${i.half ? ' class="half"' : ""}>${i.l}${kontrol}</label>`;
    }).join("") + `<p class="err" id="er"></p><div class="btns"><button type="button" class="btn g" id="bc">Batal</button><button type="submit" class="btn">${tombol}</button></div>`;
    (document.getElementById("bc") as HTMLElement).onclick = () => dlg.close();
    f.onsubmit = (e) => {
      e.preventDefault();
      const v: Record<string, string> = {};
      isian.forEach((i) => { v[i.k] = (f.elements.namedItem(i.k) as HTMLInputElement).value; });
      const h = proses(v);
      if (h.sukses) { dlg.close(); tampilToast(h.pesan); selesai(true); }
      else (document.getElementById("er") as HTMLElement).textContent = h.pesan;
    };
    dlg.onclose = () => selesai(false);
    dlg.showModal();
  });
}

export function konfirmasi(judul: string, tombol: string): Promise<boolean> {
  return tanyaForm(judul, [], () => ({ sukses: true, pesan: "" }), tombol);
}
