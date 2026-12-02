# Dokumentasi Pengujian

Jalankan `npm test` untuk TC-01 s.d. TC-19, lalu salin hasilnya dan tambahkan screenshot sebagai bukti. TC-20 s.d. TC-23 diuji manual lewat tampilan web.

| ID | Skenario | Input | Hasil diharapkan | Hasil aktual | Status | Bukti |
|---|---|---|---|---|---|---|
| TC-01 | Tambah bahan baru | "Bibit Jasmine", BIBIT, 500, min 100 | Bahan tersimpan | | | |
| TC-02 | Tambah bahan duplikat | "bibit vanilla" | Ditolak | | | |
| TC-03 | Nama bahan kosong | "" | Ditolak | | | |
| TC-04 | Stok masuk normal | Bibit Vanilla +200 | 500 -> 700 | | | |
| TC-05 | Stok masuk 0 / negatif | 0 dan -5 | Ditolak | | | |
| TC-06 | Input huruf pada angka | "abc" | Ditolak, program lanjut | | | |
| TC-07 | Bahan tidak ditemukan | ID B999 | Pesan tidak ditemukan | | | |
| TC-08 | Pemakaian melebihi stok | stok 100, pakai 150 | Ditolak, stok tetap | | | |
| TC-09 | Pemakaian = stok | stok 50, pakai 50 | Stok 0, status HABIS | | | |
| TC-10 | Stok = batas minimum | 100 / min 100 | MENIPIS | | | |
| TC-11 | Stok di atas minimum | 101 / min 100 | AMAN | | | |
| TC-12 | Racikan normal | Vanilla 50 ml x2 | Semua komponen berkurang | | | |
| TC-13 | Racikan, satu komponen kurang | botol 50 ml sisa 1, pesan 2 | Ditolak total | | | |
| TC-14 | Racikan tanpa resep | varian belum ada resep | Pesan resep belum diatur | | | |
| TC-15 | Opname ada selisih | sistem 300, fisik 280 | Selisih -20, stok 280 | | | |
| TC-16 | Opname tanpa selisih | 300 / 300 | Selisih 0, tanpa transaksi | | | |
| TC-17 | Laporan periode | rentang valid | awal + masuk - keluar + penyesuaian = akhir | | | |
| TC-18 | Tanggal tidak valid | "31-13-2026" | Ditolak | | | |
| TC-19 | Persistensi | tutup lalu buka | Data tetap ada | | | |
| TC-20 | Ubah bahan (uji manual di tampilan) | Ubah nama dan stok minimum | Tersimpan, nama kembar ditolak | | | |
| TC-21 | Hapus bahan yang dipakai resep | Hapus Bibit Vanilla | Ditolak, pesan dipakai resep | | | |
| TC-22 | Tambah resep (uji manual) | Tab Racik, + Resep, pilih bahan dan takaran | Resep muncul dan bisa diracik | | | |
| TC-23 | Hapus resep (uji manual) | Pilih resep, Hapus resep | Resep hilang, stok dan riwayat utuh | | | |
