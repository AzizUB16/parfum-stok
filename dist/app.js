"use strict";
(() => {
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });

  // src/dataAwal.ts
  function dataAwal() {
    return {
      bahan: [
        { id: "B001", nama: "Bibit Vanilla", kategori: "BIBIT", satuan: "ml", stok: 500, stokMinimum: 100 },
        { id: "B002", nama: "Bibit Lavender", kategori: "BIBIT", satuan: "ml", stok: 300, stokMinimum: 100 },
        { id: "B003", nama: "Alkohol Denaturated", kategori: "PELARUT", satuan: "ml", stok: 2e3, stokMinimum: 500 },
        { id: "B004", nama: "Fixative", kategori: "FIXATIVE", satuan: "ml", stok: 300, stokMinimum: 50 },
        { id: "B005", nama: "Botol 30 ml", kategori: "BOTOL", satuan: "pcs", stok: 50, stokMinimum: 10 },
        { id: "B006", nama: "Botol 50 ml", kategori: "BOTOL", satuan: "pcs", stok: 50, stokMinimum: 10 },
        { id: "B007", nama: "Botol 100 ml", kategori: "BOTOL", satuan: "pcs", stok: 30, stokMinimum: 10 },
        { id: "B008", nama: "Sprayer", kategori: "KEMASAN", satuan: "pcs", stok: 130, stokMinimum: 30 },
        { id: "B009", nama: "Label/Stiker", kategori: "KEMASAN", satuan: "pcs", stok: 130, stokMinimum: 30 }
      ],
      transaksi: [],
      resep: [
        {
          varian: "Vanilla",
          ukuranMl: 30,
          komponen: [
            { idBahan: "B001", jumlah: 9 },
            { idBahan: "B003", jumlah: 18 },
            { idBahan: "B004", jumlah: 3 },
            { idBahan: "B005", jumlah: 1 },
            { idBahan: "B008", jumlah: 1 },
            { idBahan: "B009", jumlah: 1 }
          ]
        },
        {
          varian: "Vanilla",
          ukuranMl: 50,
          komponen: [
            { idBahan: "B001", jumlah: 15 },
            { idBahan: "B003", jumlah: 30 },
            { idBahan: "B004", jumlah: 5 },
            { idBahan: "B006", jumlah: 1 },
            { idBahan: "B008", jumlah: 1 },
            { idBahan: "B009", jumlah: 1 }
          ]
        },
        {
          varian: "Vanilla",
          ukuranMl: 100,
          komponen: [
            { idBahan: "B001", jumlah: 30 },
            { idBahan: "B003", jumlah: 60 },
            { idBahan: "B004", jumlah: 10 },
            { idBahan: "B007", jumlah: 1 },
            { idBahan: "B008", jumlah: 1 },
            { idBahan: "B009", jumlah: 1 }
          ]
        },
        {
          varian: "Lavender",
          ukuranMl: 50,
          komponen: [
            { idBahan: "B002", jumlah: 15 },
            { idBahan: "B003", jumlah: 30 },
            { idBahan: "B004", jumlah: 5 },
            { idBahan: "B006", jumlah: 1 },
            { idBahan: "B008", jumlah: 1 },
            { idBahan: "B009", jumlah: 1 }
          ]
        }
      ]
    };
  }

  // src/storage.ts
  var JALUR_DATA = "data/stok.json";
  var diBrowser = typeof window !== "undefined";
  function valid(data2) {
    return Array.isArray(data2.bahan) && Array.isArray(data2.transaksi) && Array.isArray(data2.resep);
  }
  function muatData(jalur) {
    try {
      let isi;
      if (diBrowser) {
        isi = window.localStorage.getItem(jalur);
      } else {
        const fs = __require("fs");
        isi = fs.existsSync(jalur) ? fs.readFileSync(jalur, "utf-8") : null;
      }
      if (isi === null) return dataAwal();
      const data2 = JSON.parse(isi);
      if (!valid(data2)) throw new Error("Struktur data tidak sesuai");
      return data2;
    } catch (error) {
      console.log("PERINGATAN: data rusak, memakai data awal.");
      return dataAwal();
    }
  }
  function simpanData(jalur, data2) {
    const teks = JSON.stringify(data2, null, 2);
    if (diBrowser) {
      try {
        window.localStorage.setItem(jalur, teks);
      } catch (error) {
        console.log("Gagal menyimpan ke browser.");
      }
      return;
    }
    const fs = __require("fs");
    const path = __require("path");
    fs.mkdirSync(path.dirname(jalur), { recursive: true });
    if (fs.existsSync(jalur)) fs.copyFileSync(jalur, jalur + ".bak");
    fs.writeFileSync(jalur, teks, "utf-8");
  }

  // src/bahan.ts
  function buatIdBaru(awalan, daftarId) {
    let terbesar = 0;
    for (const id of daftarId) {
      const nomor = Number(id.slice(awalan.length));
      if (Number.isInteger(nomor) && nomor > terbesar) terbesar = nomor;
    }
    return awalan + String(terbesar + 1).padStart(3, "0");
  }
  function cariBahanById(data2, id) {
    for (const bahan of data2.bahan) {
      if (bahan.id.toUpperCase() === id.trim().toUpperCase()) return bahan;
    }
    return void 0;
  }
  function tambahBahan(data2, nama, kategori, satuan, stokAwal, stokMinimum) {
    const namaBersih = nama.trim();
    if (namaBersih === "") {
      return { sukses: false, pesan: "Nama bahan tidak boleh kosong." };
    }
    for (const bahan of data2.bahan) {
      if (bahan.nama.toLowerCase() === namaBersih.toLowerCase()) {
        return { sukses: false, pesan: `Bahan "${bahan.nama}" sudah terdaftar (${bahan.id}).` };
      }
    }
    if (!(stokAwal >= 0) || !(stokMinimum >= 0)) {
      return { sukses: false, pesan: "Stok awal dan batas minimum tidak boleh negatif." };
    }
    const idBaru = buatIdBaru("B", data2.bahan.map((b) => b.id));
    data2.bahan.push({
      id: idBaru,
      nama: namaBersih,
      kategori,
      satuan,
      stok: stokAwal,
      stokMinimum
    });
    return { sukses: true, pesan: `Bahan "${namaBersih}" ditambahkan dengan ID ${idBaru}.` };
  }
  function ubahBahan(data2, id, namaBaru, stokMinimumBaru) {
    const bahan = cariBahanById(data2, id);
    if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };
    const nama = namaBaru.trim();
    if (nama !== "") {
      for (const lain of data2.bahan) {
        if (lain.id !== bahan.id && lain.nama.toLowerCase() === nama.toLowerCase()) {
          return { sukses: false, pesan: `Nama "${nama}" sudah dipakai bahan lain.` };
        }
      }
      bahan.nama = nama;
    }
    if (stokMinimumBaru !== null) {
      if (stokMinimumBaru < 0) {
        return { sukses: false, pesan: "Batas minimum tidak boleh negatif." };
      }
      bahan.stokMinimum = stokMinimumBaru;
    }
    return { sukses: true, pesan: `Data ${bahan.id} diperbarui.` };
  }
  function hapusBahan(data2, id, sudahKonfirmasi) {
    const bahan = cariBahanById(data2, id);
    if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };
    for (const resep of data2.resep) {
      for (const komponen of resep.komponen) {
        if (komponen.idBahan === bahan.id) {
          return {
            sukses: false,
            pesan: `Tidak bisa dihapus: dipakai resep ${resep.varian} ${resep.ukuranMl} ml.`
          };
        }
      }
    }
    let punyaRiwayat = false;
    for (const t of data2.transaksi) {
      if (t.idBahan === bahan.id) punyaRiwayat = true;
    }
    if (punyaRiwayat && !sudahKonfirmasi) {
      return { sukses: false, pesan: "Bahan punya riwayat transaksi. Perlu konfirmasi untuk menghapus." };
    }
    data2.bahan = data2.bahan.filter((b) => b.id !== bahan.id);
    data2.transaksi = data2.transaksi.filter((t) => t.idBahan !== bahan.id);
    return { sukses: true, pesan: `Bahan "${bahan.nama}" dihapus.` };
  }

  // src/validasi.ts
  function parseAngka(teks) {
    const bersih = teks.trim().replace(",", ".");
    if (bersih === "") return null;
    const angka = Number(bersih);
    if (!Number.isFinite(angka)) return null;
    return angka;
  }
  function parseAngkaPositif(teks) {
    const angka = parseAngka(teks);
    if (angka === null || angka <= 0) return null;
    return angka;
  }
  function parseAngkaNonNegatif(teks) {
    const angka = parseAngka(teks);
    if (angka === null || angka < 0) return null;
    return angka;
  }
  function validasiTanggal(teks) {
    const bersih = teks.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(bersih)) return null;
    const [tahun, bulan, hari] = bersih.split("-").map(Number);
    const d = new Date(Date.UTC(tahun, bulan - 1, hari));
    const valid2 = d.getUTCFullYear() === tahun && d.getUTCMonth() === bulan - 1 && d.getUTCDate() === hari;
    return valid2 ? bersih : null;
  }
  function tanggalHariIni() {
    const d = /* @__PURE__ */ new Date();
    const bulan = String(d.getMonth() + 1).padStart(2, "0");
    const hari = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${bulan}-${hari}`;
  }
  function bulatkan(angka) {
    return Math.round(angka * 100) / 100;
  }
  var DAFTAR_KATEGORI = ["BIBIT", "PELARUT", "FIXATIVE", "BOTOL", "KEMASAN"];
  function parseKategori(teks) {
    const bersih = teks.trim().toUpperCase();
    const nomor = Number(bersih);
    if (Number.isInteger(nomor) && nomor >= 1 && nomor <= DAFTAR_KATEGORI.length) {
      return DAFTAR_KATEGORI[nomor - 1];
    }
    for (const k of DAFTAR_KATEGORI) {
      if (k === bersih) return k;
    }
    return null;
  }
  function daftarKategori() {
    return DAFTAR_KATEGORI;
  }
  function tentukanSatuan(kategori) {
    return kategori === "BOTOL" || kategori === "KEMASAN" ? "pcs" : "ml";
  }

  // src/stok.ts
  function hitungStatus(bahan) {
    if (bahan.stok <= 0) return "HABIS";
    if (bahan.stok <= bahan.stokMinimum) return "MENIPIS";
    return "AMAN";
  }
  function nilaiBersih(t) {
    if (t.jenis === "MASUK") return t.jumlah;
    if (t.jenis === "KELUAR") return -t.jumlah;
    return t.jumlah;
  }
  function tambahRiwayat(data2, transaksi) {
    const id = buatIdBaru("T", data2.transaksi.map((t) => t.id));
    data2.transaksi.push({ id, ...transaksi });
  }
  function catatStokMasuk(data2, idBahan, jumlah, hargaBeli, supplier, tanggal) {
    const bahan = cariBahanById(data2, idBahan);
    if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };
    if (!(jumlah > 0)) return { sukses: false, pesan: "Jumlah harus lebih dari 0." };
    if (!(hargaBeli >= 0)) return { sukses: false, pesan: "Harga beli tidak boleh negatif." };
    bahan.stok = bulatkan(bahan.stok + jumlah);
    tambahRiwayat(data2, {
      idBahan: bahan.id,
      jenis: "MASUK",
      jumlah,
      tanggal,
      hargaBeli,
      supplier: supplier.trim() || void 0
    });
    return {
      sukses: true,
      pesan: `Stok ${bahan.nama} bertambah ${jumlah} ${bahan.satuan}. Sisa: ${bahan.stok} ${bahan.satuan}.`
    };
  }
  function catatStokKeluar(data2, idBahan, jumlah, tanggal, keterangan) {
    const bahan = cariBahanById(data2, idBahan);
    if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan." };
    if (!(jumlah > 0)) return { sukses: false, pesan: "Jumlah harus lebih dari 0." };
    if (jumlah > bahan.stok) {
      return {
        sukses: false,
        pesan: `Stok ${bahan.nama} tidak cukup (sisa ${bahan.stok} ${bahan.satuan}, diminta ${jumlah}).`
      };
    }
    bahan.stok = bulatkan(bahan.stok - jumlah);
    tambahRiwayat(data2, {
      idBahan: bahan.id,
      jenis: "KELUAR",
      jumlah,
      tanggal,
      keterangan: keterangan.trim() || "Pemakaian manual"
    });
    return {
      sukses: true,
      pesan: `Stok ${bahan.nama} berkurang ${jumlah} ${bahan.satuan}. Sisa: ${bahan.stok} ${bahan.satuan}.`
    };
  }
  function catatOpname(data2, idBahan, stokFisik, tanggal) {
    const bahan = cariBahanById(data2, idBahan);
    if (!bahan) return { sukses: false, pesan: "Bahan tidak ditemukan.", selisih: 0 };
    if (!(stokFisik >= 0)) {
      return { sukses: false, pesan: "Stok fisik tidak boleh negatif.", selisih: 0 };
    }
    const selisih = bulatkan(stokFisik - bahan.stok);
    if (selisih === 0) {
      return { sukses: true, pesan: `Stok ${bahan.nama} sudah sesuai (selisih 0).`, selisih: 0 };
    }
    tambahRiwayat(data2, {
      idBahan: bahan.id,
      jenis: "PENYESUAIAN",
      jumlah: selisih,
      tanggal,
      keterangan: `Opname: sistem ${bahan.stok}, fisik ${stokFisik}`
    });
    bahan.stok = stokFisik;
    const tanda = selisih > 0 ? "+" : "";
    return {
      sukses: true,
      pesan: `Selisih ${tanda}${selisih} ${bahan.satuan}. Stok ${bahan.nama} disesuaikan menjadi ${stokFisik} ${bahan.satuan}.`,
      selisih
    };
  }

  // src/laporan.ts
  function buatLaporan(data2, tglAwal, tglAkhir) {
    const laporan2 = [];
    for (const bahan of data2.bahan) {
      let masuk = 0;
      let keluar = 0;
      let penyesuaian = 0;
      let setelahPeriode = 0;
      for (const t of data2.transaksi) {
        if (t.idBahan !== bahan.id) continue;
        if (t.tanggal > tglAkhir) {
          setelahPeriode += nilaiBersih(t);
        } else if (t.tanggal >= tglAwal) {
          if (t.jenis === "MASUK") masuk += t.jumlah;
          else if (t.jenis === "KELUAR") keluar += t.jumlah;
          else penyesuaian += t.jumlah;
        }
      }
      const stokAkhir = bulatkan(bahan.stok - setelahPeriode);
      const stokAwal = bulatkan(stokAkhir - masuk + keluar - penyesuaian);
      laporan2.push({
        nama: bahan.nama,
        satuan: bahan.satuan,
        stokAwal,
        masuk: bulatkan(masuk),
        keluar: bulatkan(keluar),
        penyesuaian: bulatkan(penyesuaian),
        stokAkhir
      });
    }
    return laporan2;
  }
  var PENGALI_TARGET = 2;
  function daftarBelanja(data2) {
    const hasil = [];
    for (const bahan of data2.bahan) {
      if (bahan.stok <= bahan.stokMinimum) {
        const target = bulatkan(bahan.stokMinimum * PENGALI_TARGET);
        const perluDibeli = bulatkan(Math.max(target - bahan.stok, 0));
        hasil.push({
          nama: bahan.nama,
          satuan: bahan.satuan,
          stok: bahan.stok,
          stokMinimum: bahan.stokMinimum,
          targetStok: target,
          perluDibeli
        });
      }
    }
    return hasil;
  }

  // src/resep.ts
  var UKURAN_VALID = [15, 30, 50, 100, 150];
  function cariResep(data2, varian, ukuranMl) {
    for (const resep of data2.resep) {
      if (resep.varian.toLowerCase() === varian.trim().toLowerCase() && resep.ukuranMl === ukuranMl) {
        return resep;
      }
    }
    return void 0;
  }
  function simpanResep(data2, varian, ukuranMl, komponen) {
    if (varian.trim() === "") return { sukses: false, pesan: "Nama varian tidak boleh kosong." };
    if (!UKURAN_VALID.includes(ukuranMl)) {
      return { sukses: false, pesan: "Ukuran botol harus 15, 30, 50, 100, atau 150ml." };
    }
    if (komponen.length === 0) return { sukses: false, pesan: "Resep minimal punya 1 bahan." };
    for (const k of komponen) {
      if (!cariBahanById(data2, k.idBahan)) {
        return { sukses: false, pesan: `Bahan ${k.idBahan} tidak ditemukan.` };
      }
      if (!(k.jumlah > 0)) {
        return { sukses: false, pesan: "Jumlah tiap bahan dalam resep harus lebih dari 0." };
      }
    }
    const ada2 = cariResep(data2, varian, ukuranMl);
    if (ada2) {
      ada2.komponen = komponen;
      return { sukses: true, pesan: `Resep ${ada2.varian} ${ukuranMl} ml diperbarui.` };
    }
    data2.resep.push({ varian: varian.trim(), ukuranMl, komponen });
    return { sukses: true, pesan: `Resep ${varian.trim()} ${ukuranMl} ml disimpan.` };
  }
  function catatRacikan(data2, varian, ukuranMl, jumlahBotol, tanggal) {
    if (!Number.isInteger(jumlahBotol) || jumlahBotol <= 0) {
      return { sukses: false, pesan: "Jumlah botol harus bilangan bulat lebih dari 0." };
    }
    const resep = cariResep(data2, varian, ukuranMl);
    if (!resep) {
      return { sukses: false, pesan: `Resep ${varian} ${ukuranMl} ml belum diatur.` };
    }
    const kekurangan = [];
    for (const k of resep.komponen) {
      const bahan = cariBahanById(data2, k.idBahan);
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
    const ket = `Racikan ${resep.varian} ${ukuranMl} ml x${jumlahBotol}`;
    for (const k of resep.komponen) {
      const bahan = cariBahanById(data2, k.idBahan);
      const kebutuhan = bulatkan(k.jumlah * jumlahBotol);
      bahan.stok = bulatkan(bahan.stok - kebutuhan);
      const id = buatIdBaru("T", data2.transaksi.map((t) => t.id));
      data2.transaksi.push({
        id,
        idBahan: bahan.id,
        jenis: "KELUAR",
        jumlah: kebutuhan,
        tanggal,
        keterangan: ket
      });
    }
    return { sukses: true, pesan: `${ket} tercatat. Stok semua komponen sudah dikurangi.` };
  }
  function hapusResep(data2, varian, ukuranMl) {
    const i = data2.resep.findIndex((r) => r.varian.toLowerCase() === varian.toLowerCase() && r.ukuranMl === ukuranMl);
    if (i < 0) return { sukses: false, pesan: "Resep tidak ditemukan." };
    data2.resep.splice(i, 1);
    return { sukses: true, pesan: `Resep ${varian} ${ukuranMl} ml dihapus.` };
  }

  // src/tampilan.ts
  function esc(t) {
    const peta = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
    return t.replace(/[&<>"]/g, (c) => peta[c]);
  }
  var warna = (s) => s === "AMAN" ? "ok" : s === "MENIPIS" ? "warn" : "bad";
  var kunci = (r) => `${r.varian}|${r.ukuranMl}`;
  var kosong = (teks) => `<div class="c empty">${teks}</div>`;
  function htmlRingkasan(data2) {
    const n = { AMAN: 0, MENIPIS: 0, HABIS: 0 };
    data2.bahan.forEach((b) => n[hitungStatus(b)]++);
    return ["AMAN", "MENIPIS", "HABIS"].map((k) => `<div><b style="color:var(--${warna(k)})">${n[k]}</b><span>bahan ${k.toLowerCase()}</span></div>`).join("");
  }
  function kartu(b) {
    const s = hitungStatus(b);
    const p = Math.min(100, b.stok / Math.max(b.stokMinimum * 3, 1) * 100);
    const tombol = (a, t) => `<button data-a="${a}" data-id="${b.id}">${t}</button>`;
    return `<article class="c"><div class="top"><div><h3>${esc(b.nama)}</h3><small>${b.kategori.toLowerCase()}</small></div><span class="pill ${s}">${s.toLowerCase()}</span></div>
<div class="big">${b.stok} <i>${b.satuan}</i></div><div class="meter"><b style="width:${p}%;background:var(--${warna(s)})"></b></div><small>Minimum ${b.stokMinimum} ${b.satuan}</small>
<div class="acts">${tombol("in", "Masuk")}${tombol("out", "Pakai")}${tombol("opn", "Opname")}</div><div class="acts sub">${tombol("edit", "Ubah")}${tombol("del", "Hapus")}</div></article>`;
  }
  function htmlStok(data2) {
    return `<div class="bar-t"><h2>Bahan baku</h2><button class="btn" data-a="add">+ Bahan</button></div>` + (data2.bahan.length ? `<div class="grid">${data2.bahan.map(kartu).join("")}</div>` : kosong("Belum ada bahan."));
  }
  function htmlRacik(data2, pilih) {
    if (!data2.resep.length) return kosong(`Belum ada resep.<br><br><button class="btn" data-a="rnew">+ Resep</button>`);
    const opsi = data2.resep.map((r) => `<option value="${esc(kunci(r))}"${kunci(r) === pilih ? " selected" : ""}>${esc(r.varian)} ${r.ukuranMl} ml</option>`).join("");
    return `<div class="c"><h2 style="margin:0 0 14px;font:600 22px Fraunces,Georgia,serif">Catat racikan parfum</h2><div class="form"><label>Resep<select id="rs">${opsi}</select></label><label>Jumlah botol<input id="rn" value="1" inputmode="numeric"></label></div><div id="pv"></div><p class="err" id="re"></p>
<div class="btns" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn" data-a="mix">Racik sekarang</button><button class="btn g" data-a="rnew">+ Resep</button><button class="btn g" data-a="rdel">Hapus resep</button></div></div>`;
  }
  function htmlPratinjau(data2, pilih, botolTeks) {
    const r = data2.resep.find((x) => kunci(x) === pilih);
    const n = parseAngkaPositif(botolTeks);
    if (!r || n === null || n !== Math.floor(n)) return `<p class="mut">Isi jumlah botol dengan bilangan bulat lebih dari 0.</p>`;
    return r.komponen.map((k) => {
      const b = cariBahanById(data2, k.idBahan);
      if (!b) return "";
      const perlu = bulatkan(k.jumlah * n), cukup = b.stok >= perlu;
      return `<div class="row"><span class="n">${esc(b.nama)}</span><span style="color:var(--${cukup ? "ok" : "bad"})">perlu ${perlu} / ada ${b.stok} ${b.satuan}${cukup ? " \u2713" : " \u2717"}</span></div>`;
    }).join("");
  }
  function htmlBelanja(baris) {
    if (!baris.length) return kosong("Semua stok aman. Belum ada yang perlu dibeli.");
    return `<div class="bar-t"><h2>Daftar belanja</h2><button class="btn g" data-a="copy">Salin daftar</button></div><div class="c">` + baris.map((b) => `<div class="row"><div><span class="n">${esc(b.nama)}</span><br><small>stok ${b.stok} dari minimum ${b.stokMinimum} ${b.satuan}</small></div><b>beli ${b.perluDibeli} ${b.satuan}</b></div>`).join("") + `</div><p class="mut">Jumlah beli = target stok \u2212 stok sekarang.</p>`;
  }
  function htmlLaporan(baris) {
    return `<div class="tw"><table><thead><tr><th>Bahan</th><th>Awal</th><th>Masuk</th><th>Keluar</th><th>Penyesuaian</th><th>Akhir</th></tr></thead><tbody>` + baris.map((b) => `<tr><td>${esc(b.nama)} <small>${b.satuan}</small></td><td>${b.stokAwal}</td><td>${b.masuk}</td><td>${b.keluar}</td><td>${b.penyesuaian}</td><td><b>${b.stokAkhir}</b></td></tr>`).join("") + `</tbody></table></div>`;
  }
  function htmlFilterLaporan(a, b) {
    return `<div class="bar-t"><h2>Laporan stok per periode</h2></div><div class="c"><div class="form" style="grid-template-columns:1fr 1fr"><label>Dari<input id="la" value="${a}" autocomplete="off"></label><label>Sampai<input id="lb" value="${b}" autocomplete="off"></label></div><p class="err" id="le"></p><div id="lp"></div></div><p class="mut">Format tanggal YYYY-MM-DD. Awal + masuk \u2212 keluar + penyesuaian = akhir.</p>`;
  }
  function htmlRiwayat(data2) {
    if (!data2.transaksi.length) return kosong("Belum ada transaksi. Catat stok masuk atau pemakaian dari tab Stok.");
    return `<div class="bar-t"><h2>Riwayat transaksi</h2></div><div class="c">` + data2.transaksi.slice(-60).reverse().map((t) => {
      const b = cariBahanById(data2, t.idBahan);
      const naik = t.jenis === "MASUK" || t.jenis === "PENYESUAIAN" && t.jumlah > 0;
      return `<div class="row"><div><span class="n">${esc(b ? b.nama : "(dihapus)")}</span><br><small>${t.tanggal} \xB7 ${t.jenis.toLowerCase()}${t.keterangan ? " \xB7 " + esc(t.keterangan) : ""}</small></div><b style="color:var(--${naik ? "ok" : "bad"})">${naik ? "+" : "\u2212"}${Math.abs(t.jumlah)} ${b ? b.satuan : ""}</b></div>`;
    }).join("") + `</div>`;
  }

  // src/input.ts
  function tampilToast(pesan) {
    const t = document.getElementById("toast");
    if (!pesan) return;
    t.textContent = pesan;
    t.classList.add("on");
    window.setTimeout(() => t.classList.remove("on"), 2600);
  }
  function tanyaForm(judul, isian, proses, tombol = "Simpan") {
    return new Promise((selesai) => {
      const dlg = document.getElementById("dlg");
      const f = document.getElementById("df");
      document.getElementById("dt").textContent = judul;
      f.innerHTML = isian.map((i) => {
        const kontrol = i.opsi ? `<select name="${i.k}">${i.opsi.map((o) => `<option>${esc(o)}</option>`).join("")}</select>` : `<input name="${i.k}" value="${esc(i.v ?? "")}" ${i.mode ? `inputmode="${i.mode}"` : ""} autocomplete="off">`;
        return `<label${i.half ? ' class="half"' : ""}>${i.l}${kontrol}</label>`;
      }).join("") + `<p class="err" id="er"></p><div class="btns"><button type="button" class="btn g" id="bc">Batal</button><button type="submit" class="btn">${tombol}</button></div>`;
      document.getElementById("bc").onclick = () => dlg.close();
      f.onsubmit = (e) => {
        e.preventDefault();
        const v = {};
        isian.forEach((i) => {
          v[i.k] = f.elements.namedItem(i.k).value;
        });
        const h = proses(v);
        if (h.sukses) {
          dlg.close();
          tampilToast(h.pesan);
          selesai(true);
        } else document.getElementById("er").textContent = h.pesan;
      };
      dlg.onclose = () => selesai(false);
      dlg.showModal();
    });
  }
  function konfirmasi(judul, tombol) {
    return tanyaForm(judul, [], () => ({ sukses: true, pesan: "" }), tombol);
  }

  // src/menu.ts
  var salah = (pesan) => ({ sukses: false, pesan });
  var TGL = { k: "t", l: "Tanggal (YYYY-MM-DD)", v: tanggalHariIni() };
  function menuStokMasuk(data2, id) {
    const b = cariBahanById(data2, id);
    if (!b) {
      tampilToast("Bahan tidak ditemukan.");
      return Promise.resolve(false);
    }
    return tanyaForm(`Stok masuk: ${b.nama}`, [
      TGL,
      { k: "j", l: `Jumlah (${b.satuan})`, mode: "decimal" },
      { k: "h", l: "Harga beli (opsional)", mode: "decimal", half: true },
      { k: "s", l: "Supplier (opsional)", half: true }
    ], (v) => {
      const t = validasiTanggal(v.t);
      if (t === null) return salah("Tanggal tidak valid.");
      const j = parseAngkaPositif(v.j);
      if (j === null) return salah("Jumlah harus angka lebih dari 0.");
      const h = v.h.trim() === "" ? 0 : parseAngkaNonNegatif(v.h);
      if (h === null) return salah("Harga beli harus angka, minimal 0.");
      return catatStokMasuk(data2, id, j, h, v.s, t);
    });
  }
  function menuPemakaian(data2, id) {
    const b = cariBahanById(data2, id);
    if (!b) {
      tampilToast("Bahan tidak ditemukan.");
      return Promise.resolve(false);
    }
    return tanyaForm(`Pemakaian: ${b.nama}`, [TGL, { k: "j", l: `Jumlah (${b.satuan})`, mode: "decimal" }, { k: "c", l: "Catatan (opsional)" }], (v) => {
      const t = validasiTanggal(v.t);
      if (t === null) return salah("Tanggal tidak valid.");
      const j = parseAngkaPositif(v.j);
      if (j === null) return salah("Jumlah harus angka lebih dari 0.");
      return catatStokKeluar(data2, id, j, t, v.c);
    });
  }
  function menuOpname(data2, id) {
    const b = cariBahanById(data2, id);
    if (!b) {
      tampilToast("Bahan tidak ditemukan.");
      return Promise.resolve(false);
    }
    return tanyaForm(`Opname: ${b.nama}`, [TGL, { k: "f", l: `Stok fisik di rak (${b.satuan}), sistem: ${b.stok}`, mode: "decimal" }], (v) => {
      const t = validasiTanggal(v.t);
      if (t === null) return salah("Tanggal tidak valid.");
      const f = parseAngkaNonNegatif(v.f);
      if (f === null) return salah("Stok fisik harus angka, minimal 0.");
      return catatOpname(data2, id, f, t);
    }, "Cocokkan");
  }
  function menuTambahBahan(data2) {
    return tanyaForm("Bahan baru", [
      { k: "n", l: "Nama bahan" },
      { k: "k", l: "Kategori", opsi: daftarKategori() },
      { k: "s", l: "Stok awal", v: "0", mode: "decimal", half: true },
      { k: "m", l: "Stok minimum", mode: "decimal", half: true }
    ], (v) => {
      const kat = parseKategori(v.k);
      if (kat === null) return salah("Kategori tidak valid.");
      const s = parseAngkaNonNegatif(v.s);
      if (s === null) return salah("Stok awal harus angka, minimal 0.");
      const m = parseAngkaNonNegatif(v.m);
      if (m === null) return salah("Stok minimum harus angka, minimal 0.");
      return tambahBahan(data2, v.n, kat, tentukanSatuan(kat), s, m);
    });
  }
  function menuUbahBahan(data2, id) {
    const b = cariBahanById(data2, id);
    if (!b) {
      tampilToast("Bahan tidak ditemukan.");
      return Promise.resolve(false);
    }
    return tanyaForm("Ubah bahan", [{ k: "n", l: "Nama bahan", v: b.nama }, { k: "m", l: `Stok minimum (${b.satuan})`, v: String(b.stokMinimum), mode: "decimal" }], (v) => {
      const m = parseAngkaNonNegatif(v.m);
      if (m === null) return salah("Stok minimum harus angka, minimal 0.");
      return ubahBahan(data2, id, v.n, m);
    });
  }
  async function menuHapusBahan(data2, id) {
    const b = cariBahanById(data2, id);
    if (!b) {
      tampilToast("Bahan tidak ditemukan.");
      return false;
    }
    if (!await konfirmasi(`Hapus \u201C${b.nama}\u201D?`, "Hapus")) return false;
    const h = hapusBahan(data2, id, true);
    tampilToast(h.pesan);
    return h.sukses;
  }
  function menuRacikan(data2, kunciResep2, botolTeks) {
    const [varian, ukuran] = kunciResep2.split("|");
    const n = parseAngkaPositif(botolTeks);
    if (n === null || n !== Math.floor(n)) return salah("Jumlah botol harus bilangan bulat lebih dari 0.");
    return catatRacikan(data2, varian, Number(ukuran), n, tanggalHariIni());
  }
  function menuTambahResep(data2) {
    const nama = data2.bahan.map((b) => b.nama), kosong2 = "(tidak dipakai)";
    const isian = [{ k: "v", l: "Nama varian (mis. Jasmine)", half: true }, { k: "u", l: "Ukuran (ml)", opsi: ["30", "50", "100"], half: true }];
    for (let i = 1; i <= 6; i++) isian.push({ k: "b" + i, l: "Bahan " + i, opsi: [kosong2, ...nama], half: true }, { k: "j" + i, l: "Takaran per botol", mode: "decimal", half: true });
    return tanyaForm("Resep baru (takaran per 1 botol)", isian, (v) => {
      const komponen = [];
      for (let i = 1; i <= 6; i++) {
        if (v["b" + i] === kosong2) continue;
        const b = data2.bahan.find((x) => x.nama === v["b" + i]);
        if (!b) continue;
        if (komponen.some((k) => k.idBahan === b.id)) return salah(`Bahan \u201C${b.nama}\u201D dipilih dua kali.`);
        const j = parseAngkaPositif(v["j" + i]);
        if (j === null) return salah(`Takaran ${b.nama} harus angka lebih dari 0.`);
        komponen.push({ idBahan: b.id, jumlah: j });
      }
      return simpanResep(data2, v.v, Number(v.u), komponen);
    });
  }
  async function menuHapusResep(data2, kunciResep2) {
    const [varian, ukuran] = kunciResep2.split("|");
    if (!await konfirmasi(`Hapus resep \u201C${varian} ${ukuran} ml\u201D?`, "Hapus")) return false;
    const h = hapusResep(data2, varian, Number(ukuran));
    tampilToast(h.pesan);
    return h.sukses;
  }

  // src/hpp.ts
  var rupiah = (angka) => new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(angka);
  function pembelianTerakhir(data2, idBahan) {
    for (let i = data2.transaksi.length - 1; i >= 0; i--) {
      const transaksi = data2.transaksi[i];
      if (transaksi.idBahan === idBahan && transaksi.jenis === "MASUK") return transaksi;
    }
    return void 0;
  }
  function rincianBiaya(data2, resep) {
    return resep.komponen.map((komponen) => {
      const bahan = cariBahanById(data2, komponen.idBahan);
      if (!bahan) {
        return { nama: komponen.idBahan, jumlah: komponen.jumlah, satuan: "", hargaUnit: null, subtotal: null, catatan: "Bahan tidak ditemukan" };
      }
      const pembelian = pembelianTerakhir(data2, bahan.id);
      if (!pembelian || !(pembelian.hargaBeli && pembelian.hargaBeli > 0) || !(pembelian.jumlah > 0)) {
        return { nama: bahan.nama, jumlah: komponen.jumlah, satuan: bahan.satuan, hargaUnit: null, subtotal: null, catatan: "Harga pembelian belum dicatat" };
      }
      const hargaUnit = pembelian.hargaBeli / pembelian.jumlah;
      return { nama: bahan.nama, jumlah: komponen.jumlah, satuan: bahan.satuan, hargaUnit, subtotal: komponen.jumlah * hargaUnit };
    });
  }
  var kunciResep = (resep) => `${resep.varian}|${resep.ukuranMl}`;
  function htmlHpp(data2, pilihan) {
    if (!data2.resep.length) {
      return `<div class="c empty">Belum ada resep untuk dihitung HPP-nya.<br><br><button class="btn" data-a="rnew">+ Buat resep</button></div>`;
    }
    const resep = data2.resep.find((item) => kunciResep(item) === pilihan) ?? data2.resep[0];
    const opsi = data2.resep.map((item) => {
      const key = kunciResep(item);
      return `<option value="${esc(key)}"${key === kunciResep(resep) ? " selected" : ""}>${esc(item.varian)} ${item.ukuranMl} ml</option>`;
    }).join("");
    const biaya = rincianBiaya(data2, resep);
    const belumLengkap = biaya.some((item) => item.subtotal === null);
    const total = biaya.reduce((sum, item) => sum + (item.subtotal ?? 0), 0);
    const hargaJual = data2.transaksi.length;
    const baris = biaya.map((item) => `<div class="row">
    <div><span class="n">${esc(item.nama)}</span><br><small>${item.jumlah} ${esc(item.satuan)} \xD7 ${item.hargaUnit === null ? "harga belum tersedia" : `${rupiah(item.hargaUnit)} / ${esc(item.satuan)}`}</small></div>
    <b>${item.subtotal === null ? "\u2014" : rupiah(item.subtotal)}</b>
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

  // src/index.ts
  var NAMA = { stok: "Stok", racik: "Racik", hpp: "HPP", belanja: "Belanja", laporan: "Laporan", riwayat: "Riwayat" };
  var data = muatData(JALUR_DATA);
  var tab = "stok";
  var pilihResep = "";
  var pilihHpp = "";
  var periode = { a: tanggalHariIni().slice(0, 8) + "01", b: tanggalHariIni() };
  var el = (id) => document.getElementById(id);
  var ada = (id) => document.getElementById(id) !== null;
  var nilai = (id) => document.getElementById(id).value;
  function pratinjau() {
    if (ada("pv")) el("pv").innerHTML = htmlPratinjau(data, nilai("rs"), nilai("rn"));
  }
  function laporan() {
    const a = validasiTanggal(periode.a), b = validasiTanggal(periode.b);
    const pesan = a === null || b === null ? "Tanggal tidak valid. Gunakan format YYYY-MM-DD." : a > b ? "Tanggal awal tidak boleh setelah tanggal akhir." : "";
    el("le").textContent = pesan;
    el("lp").innerHTML = pesan || a === null || b === null ? "" : htmlLaporan(buatLaporan(data, a, b));
  }
  function gambar() {
    const rusak = data.bahan.filter((b) => b.stok <= b.stokMinimum).length;
    el("sum").innerHTML = htmlRingkasan(data);
    el("nav").innerHTML = Object.keys(NAMA).map((k) => `<button data-t="${k}" class="${k === tab ? "on" : ""}">${NAMA[k]}${k === "belanja" && rusak ? ` (${rusak})` : ""}</button>`).join("");
    const isi = {
      stok: () => htmlStok(data),
      racik: () => htmlRacik(data, pilihResep),
      hpp: () => htmlHpp(data, pilihHpp),
      belanja: () => htmlBelanja(daftarBelanja(data)),
      laporan: () => htmlFilterLaporan(periode.a, periode.b),
      riwayat: () => htmlRiwayat(data)
    };
    el("main").innerHTML = isi[tab]();
    if (tab === "racik") pratinjau();
    if (tab === "laporan") laporan();
  }
  async function jalankan(aksi) {
    if (await aksi) {
      simpanData(JALUR_DATA, data);
      gambar();
    }
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-t],[data-a]");
    if (!t) return;
    if (t.dataset.t) {
      tab = t.dataset.t;
      gambar();
      return;
    }
    const id = t.dataset.id ?? "";
    switch (t.dataset.a) {
      case "in":
        void jalankan(menuStokMasuk(data, id));
        break;
      case "out":
        void jalankan(menuPemakaian(data, id));
        break;
      case "opn":
        void jalankan(menuOpname(data, id));
        break;
      case "add":
        void jalankan(menuTambahBahan(data));
        break;
      case "edit":
        void jalankan(menuUbahBahan(data, id));
        break;
      case "del":
        void jalankan(menuHapusBahan(data, id));
        break;
      case "rnew":
        void jalankan(menuTambahResep(data));
        break;
      case "rdel":
        void jalankan(menuHapusResep(data, nilai("rs")));
        break;
      case "mix": {
        const h = menuRacikan(data, nilai("rs"), nilai("rn"));
        tampilToast(h.pesan);
        if (h.sukses) {
          simpanData(JALUR_DATA, data);
          gambar();
        } else el("re").textContent = h.pesan;
        break;
      }
      case "copy": {
        const teks = `Daftar belanja HL Parfum (${tanggalHariIni()})
` + daftarBelanja(data).map((b) => `- ${b.nama}: ${b.perluDibeli} ${b.satuan}`).join("\n");
        navigator.clipboard.writeText(teks).then(() => tampilToast("Daftar belanja disalin"), () => tampilToast("Gagal menyalin"));
        break;
      }
    }
  });
  document.addEventListener("change", (e) => {
    const target = e.target;
    if (target.id === "hp") pilihHpp = target.value;
  });
  document.addEventListener("input", (e) => {
    const id = e.target.id;
    if (id === "rs") pilihResep = nilai("rs");
    if (id === "rs" || id === "rn") {
      el("re").textContent = "";
      pratinjau();
    }
    if (id === "la" || id === "lb") {
      periode.a = nilai("la").trim();
      periode.b = nilai("lb").trim();
      laporan();
    }
  });
  el("reset").onclick = () => {
    void jalankan(tanyaForm("Kembalikan data awal?", [], () => {
      data = dataAwal();
      return { sukses: true, pesan: "Data dikembalikan" };
    }, "Kembalikan"));
  };
  gambar();
})();
