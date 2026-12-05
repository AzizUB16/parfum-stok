// ==========================================
// 1. DEFINISI TIPE DATA (INTERFACES & TYPES)
// ==========================================

type SatuanDasar = 'ml' | 'gram' | 'pcs';
type SatuanBeli = 'ml' | 'liter' | 'gram' | 'kg' | 'pcs';

interface BahanBaku {
  kode: string;
  nama: string;
  satuanDasar: SatuanDasar;
  hargaPerUnit: number; // Harga per 1 ml, 1 gram, atau 1 pcs
  lastUpdated: Date | null;
}

interface RiwayatBeli {
  tanggal: Date;
  kodeBahan: string;
  jumlahBeliAsli: number;
  satuanBeli: SatuanBeli;
  jumlahTerkonversi: number;
  totalBayar: number;
  hargaLamaPerUnit: number;
  hargaBaruPerUnit: number;
}

interface ItemResep {
  kodeBahan: string;
  takaran: number; // Dalam satuanDasar (ml / gram / pcs)
}

interface Produk {
  kode: string;
  nama: string;
  hargaJual: number;
  resep: ItemResep[];
}

interface RincianBiayaBahan {
  bahan: string;
  takaran: string;
  hargaSatuanTerbaru: number;
  subtotal: number;
}

interface HasilKalkulasiHPP {
  produk: string;
  hargaJual: number;
  hppTerbaru: number;
  profitBersih: number;
  marginPersen: number;
  rincian: RincianBiayaBahan[];
}

// ==========================================
// 2. CLASS SISTEM HPP DINAMIS
// ==========================================

class SistemHPPDinamis {
  private bahanBaku: Map<string, BahanBaku> = new Map();
  private riwayatBeli: RiwayatBeli[] = [];
  private produk: Map<string, Produk> = new Map();

  /**
   * Mendaftarkan master bahan baku dengan satuan terkecil
   */
  public tambahBahan(kode: string, nama: string, satuanDasar: SatuanDasar = 'ml'): void {
    this.bahanBaku.set(kode, {
      kode,
      nama,
      satuanDasar,
      hargaPerUnit: 0,
      lastUpdated: null,
    });
  }

  /**
   * Helper konversi satuan beli (kg/liter) ke satuan dasar (gram/ml)
   */
  private konversiKeSatuanDasar(
    jumlah: number,
    satuanBeli: SatuanBeli,
    satuanTarget: SatuanDasar
  ): number {
    if (satuanBeli === satuanTarget) return jumlah;
    if (satuanBeli === 'kg' && satuanTarget === 'gram') return jumlah * 1000;
    if (satuanBeli === 'liter' && satuanTarget === 'ml') return jumlah * 1000;

    throw new Error(
      `Satuan beli '${satuanBeli}' tidak kompatibel dengan satuan dasar '${satuanTarget}'`
    );
  }

  /**
   * Mencatat pembelian baru & langsung memperbarui harga pokok per unit terbaru
   */
  public catatPembelianBahan(
    kodeBahan: string,
    jumlahBeli: number,
    satuanBeli: SatuanBeli,
    totalHargaBeli: number
  ): void {
    const bahan = this.bahanBaku.get(kodeBahan);
    if (!bahan) {
      throw new Error(`Bahan dengan kode '${kodeBahan}' belum terdaftar!`);
    }

    const jumlahTerkonversi = this.konversiKeSatuanDasar(
      jumlahBeli,
      satuanBeli,
      bahan.satuanDasar
    );

    const hargaUnitBaru = totalHargaBeli / jumlahTerkonversi;
    const hargaLama = bahan.hargaPerUnit;
    const waktuSekarang = new Date();

    // Update harga terbaru ke master bahan
    bahan.hargaPerUnit = hargaUnitBaru;
    bahan.lastUpdated = waktuSekarang;

    // Simpan log audit pembelian
    this.riwayatBeli.push({
      tanggal: waktuSekarang,
      kodeBahan,
      jumlahBeliAsli: jumlahBeli,
      satuanBeli,
      jumlahTerkonversi,
      totalBayar: totalHargaBeli,
      hargaLamaPerUnit: hargaLama,
      hargaBaruPerUnit: hargaUnitBaru,
    });
  }

  /**
   * Mendaftarkan produk beserta takaran resepnya
   */
  public buatProduk(
    kode: string,
    nama: string,
    hargaJual: number,
    resep: ItemResep[]
  ): void {
    this.produk.set(kode, {
      kode,
      nama,
      hargaJual,
      resep,
    });
  }

  /**
   * Menghitung HPP & margin profit secara real-time mengikuti harga bahan terbaru
   */
  public hitungHPPDanMargin(kodeProduk: string): HasilKalkulasiHPP {
    const prod = this.produk.get(kodeProduk);
    if (!prod) {
      throw new Error(`Produk '${kodeProduk}' tidak ditemukan!`);
    }

    let totalHPP = 0;
    const rincian: RincianBiayaBahan[] = [];

    for (const item of prod.resep) {
      const infoBahan = this.bahanBaku.get(item.kodeBahan);
      if (!infoBahan) {
        throw new Error(`Bahan '${item.kodeBahan}' pada resep tidak ditemukan!`);
      }

      const biayaBahan = item.takaran * infoBahan.hargaPerUnit;
      totalHPP += biayaBahan;

      rincian.push({
        bahan: infoBahan.nama,
        takaran: `${item.takaran} ${infoBahan.satuanDasar}`,
        hargaSatuanTerbaru: infoBahan.hargaPerUnit,
        subtotal: biayaBahan,
      });
    }

    const profitBersih = prod.hargaJual - totalHPP;
    const marginPersen =
      prod.hargaJual > 0 ? Number(((profitBersih / prod.hargaJual) * 100).toFixed(2)) : 0;

    return {
      produk: prod.nama,
      hargaJual: prod.hargaJual,
      hppTerbaru: totalHPP,
      profitBersih,
      marginPersen,
      rincian,
    };
  }
}

// ==========================================
// 3. SIMULASI PENGGUNAAN
// ==========================================

const formatRupiah = (angka: number): string =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(angka);

const app = new SistemHPPDinamis();

// 1. Daftarkan Master Bahan
app.tambahBahan('BIBIT_A', 'Bibit Baccarat', 'ml');
app.tambahBahan('ALKOHOL', 'Alkohol Absolute', 'ml');
app.tambahBahan('BOTOL_30', 'Botol Kaca 30ml', 'pcs');

// 2. Pembelian Awal (Mendukung konversi liter -> ml otomatis)
app.catatPembelianBahan('BIBIT_A', 100, 'ml', 150_000);      // Rp 1.500/ml
app.catatPembelianBahan('ALKOHOL', 1, 'liter', 50_000);      // 1 liter = 1000ml -> Rp 50/ml
app.catatPembelianBahan('BOTOL_30', 50, 'pcs', 250_000);     // Rp 5.000/pcs

// 3. Buat Produk Parfum 30ml
app.buatProduk('PRF_01', 'Baccarat Extrait 30ml', 65_000, [
  { kodeBahan: 'BIBIT_A', takaran: 15 },
  { kodeBahan: 'ALKOHOL', takaran: 15 },
  { kodeBahan: 'BOTOL_30', takaran: 1 },
]);

console.log('--- SEBELUM HARGA BIBIT NAIK ---');
const awal = app.hitungHPPDanMargin('PRF_01');
console.log(`HPP: ${formatRupiah(awal.hppTerbaru)} | Profit: ${formatRupiah(awal.profitBersih)} (${awal.marginPersen}%)`);

// 4. Restock Baru: Harga bibit naik menjadi Rp 220.000 per 100 ml
app.catatPembelianBahan('BIBIT_A', 100, 'ml', 220_000);      // Jadi Rp 2.200/ml

console.log('\n--- SETELAH HARGA BIBIT NAIK ---');
const terbaru = app.hitungHPPDanMargin('PRF_01');
console.log(`HPP: ${formatRupiah(terbaru.hppTerbaru)} | Profit: ${formatRupiah(terbaru.profitBersih)} (${terbaru.marginPersen}%)`);
console.table(terbaru.rincian);