# Parfum Stock - Aplikasi Pengelolaan Stok Bahan Baku Parfum

Proyek UAS Project Based Learning - Mata Kuliah Dasar Pemrograman
Program Studi Teknologi Rekayasa Perangkat Lunak, Fakultas Vokasi, Universitas Brawijaya
Dosen pengampu: Harnan Malik Abdullah, ST., M.Sc.

## Identitas Kelompok (Kelompok 10)

| Nama | NIM |
|---|---|
| Naufal Ghufranuttamam Pitoyo | 264140807111014 |
| Morreno Agha Sanjaya | 264140807111017 |
| 'Abdul 'Aziz | 264140807111021 |

## Profil Mitra

| | |
|---|---|
| Nama usaha | HL Parfum |
| Pemilik/pengelola | Santo Maulana Yusuf |
| Alamat | Jl. Candi Panggung No. 11, Mojolangu, Kec. Lowokwaru, Kota Malang, Jawa Timur 65142 |
| Bidang usaha | Parfum isi ulang (refill) 30 ml, 50 ml, 100 ml |
| Survei onsite | Jumat, 6 November |

## Permasalahan

Pencatatan stok bahan baku (bibit parfum, alkohol, fixative, botol, kemasan) masih manual di buku catatan.
Pemakaian sering lupa dicatat, sehingga stok di catatan tidak sesuai stok fisik, bahan habis mendadak,
pemborosan sulit dipantau, dan tidak ada laporan untuk merencanakan pembelian ulang.

## Solusi

Aplikasi web dengan tampilan grafis (TypeScript, dibangun ke JavaScript) dengan fitur:

1. Data bahan baku (tambah, ubah, hapus) dengan batas minimum stok
2. Catat stok masuk (pembelian)
3. Catat pemakaian manual
4. Catat racikan otomatis dari resep (mengurangi semua komponen sekaligus, semua-atau-tidak)
5. Tambah dan hapus resep langsung dari tab Racik
6. Peringatan stok menipis/habis
7. Stok opname (koreksi selisih stok fisik)
8. Laporan stok per periode, daftar belanja, dan riwayat transaksi
9. Penyimpanan otomatis di browser (localStorage)

Catatan: stok awal dan takaran resep pada `src/dataAwal.ts` hanya contoh. Ganti dengan data asli mitra.

## Cara Menjalankan

Prasyarat: Node.js (versi 18 atau lebih baru), Visual Studio Code, Git.

```bash
git clone <url-repository-kelompok>
cd hl-parfum-stok
npm install
npm start        # membangun dist/app.js lalu membuka server lokal
npm test         # menjalankan 19 test case (logika)
```

Tanpa instalasi: folder ini sudah berisi `dist/app.js` hasil build, jadi `index.html` bisa dibuka langsung di browser
(klik dua kali, atau Live Server di VS Code). Setelah mengubah file di `src/`, jalankan `npm run build`.

Data tersimpan di browser perangkat yang dipakai (kunci `data/stok.json`). Tombol "Kembalikan data awal" ada di bagian bawah halaman.

## Struktur Proyek

```
index.html      kerangka halaman
src/
  index.ts      tab, tampilan utama, dan penanganan klik
  menu.ts       alur form tiap aksi (memanggil fungsi logika)
  input.ts      form dialog di web (pengganti input terminal)
  tampilan.ts   pembuatan tampilan HTML (kartu, tabel, laporan)
  bahan.ts      kelola data bahan
  stok.ts       stok masuk/keluar, status, peringatan, opname
  resep.ts      resep, pencatatan racikan, hapus resep
  laporan.ts    laporan, daftar belanja, riwayat
  storage.ts    simpan/muat (localStorage di browser, file JSON di Node)
  validasi.ts   fungsi validasi (murni)
  dataAwal.ts   data contoh
  types.ts      definisi tipe data
  style.css     gaya tampilan
tests/uji.ts    pengujian otomatis (TC-01 s.d. TC-19)
dist/app.js     hasil build untuk browser
data/           file data saat dijalankan di Node
docs/           flowchart, hasil wawancara, dokumentasi pengujian, foto onsite
```

Modul logika (`bahan`, `stok`, `resep`, `laporan`, `validasi`) tidak menyentuh layar, sehingga tetap bisa diuji otomatis.

## Pembagian Kontribusi

Isi sesuai pembagian modul kelompok (lihat riwayat commit untuk bukti kontribusi).
