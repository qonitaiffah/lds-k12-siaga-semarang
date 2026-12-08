# SiagaSemarang — Prioritas Layanan Darurat Kota Semarang

**Kelompok 12 · Lab Sains Data · Bisnis Digital FEB UNDIP · 2026**

[![Buka di Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/qonitaiffah/lds-k12-siaga-semarang/blob/main/notebook/02_eda_model.ipynb) · Dashboard: **https://siagasemarangind.netlify.app**

## Pertanyaan bisnis

> **Kecamatan mana di Kota Semarang yang risikonya tinggi tetapi akses layanan daruratnya rendah, sehingga perlu diprioritaskan?**

**Pengguna:** Pemerintah Kota Semarang (BPBD, Dinas Kesehatan, Damkar).

## Anggota dan peran

| Nama | NIM | GitHub | Peran | Kontribusi utama |
|---|---|---|---|---|
| Qonita Iffatul Izzah | 12010223140075 | [@qonitaiffah](https://github.com/qonitaiffah) | GitHub lead, Analyst/Modeler | Notebook EDA & model, hasil analisis (PR #2, #4) |
| Shafira Yanindra Putri | 12010223140074 | [@shafiraakunkuliah-blip](https://github.com/shafiraakunkuliah-blip) | Data Lead | Kamus data, laporan kualitas data, data pendukung (PR #1) |
| Winayu Adinda | 12010223140053 | [@winayuadinda48-ctrl](https://github.com/winayuadinda48-ctrl) | Dashboard | Website SiagaSemarang, perbaikan kecamatan fasilitas (PR #3) |

Setiap perubahan masuk lewat branch → Pull Request → review anggota lain → merge. Penggunaan AI dicatat di [`LOG-AI.md`](LOG-AI.md).

## Hasil utama

| # | Kecamatan | Kepadatan /km² | Kel. terdampak banjir | Faskes /100 rb | Darurat lain /100 rb | Skor prioritas |
|---|---|---|---|---|---|---|
| 1 | Semarang Utara | 10.348 | 3,0 | 1,70 | 0,00 | **1,96** |
| 2 | Genuk | 5.429 | 8,0 | 2,84 | 1,42 | **1,67** |
| 3 | Gayamsari | 11.315 | 3,0 | 4,26 | 1,42 | **1,13** |
| 4 | Tembalang | 5.190 | 4,7 | 3,91 | 0,49 | **1,05** |
| 5 | Pedurungan | 9.401 | 2,3 | 2,52 | 1,51 | **1,03** |

Skor prioritas = rata-rata z-score risiko (kepadatan, kelurahan terdampak banjir) − rata-rata z-score akses (faskes dan layanan darurat lain per 100 ribu penduduk). Tabel lengkap 16 kecamatan: [`data/profil_kecamatan.csv`](data/profil_kecamatan.csv).

**Rekomendasi:**
- **BPBD & Damkar:** perkuat pos siaga, kelompok siaga bencana, dan simulasi evakuasi di Semarang Utara, Genuk, dan Gayamsari.
- **Siaga banjir:** fokus di Genuk, Semarang Timur, dan Tugu, terutama Januari, Februari, Desember, dan Maret (curah hujan tertinggi).
- **Dinkes:** tinjau sebaran faskes di Semarang Utara, Pedurungan, dan Genuk (faskes per 100 ribu penduduk terendah).

## Empat jenis analitik (notebook)

| Jenis | Isi di [`notebook/02_eda_model.ipynb`](notebook/02_eda_model.ipynb) |
|---|---|
| Deskriptif | Statistik dan visualisasi fasilitas, penduduk, banjir, curah hujan; deteksi outlier (IQR) |
| Diagnostik | Korelasi risiko vs akses layanan antar kecamatan |
| Prediktif | K-Means (K = 3, dipilih dengan elbow & silhouette = 0,30) dan regresi linear tren 2026 (R² rendah → gambaran kasar) |
| Preskriptif | Skor prioritas per kecamatan dan rekomendasi untuk Pemkot |

**Menjalankan ulang:** klik tombol *Buka di Colab* di atas, lalu **Runtime › Run all**. Data dibaca langsung dari folder `data/` repo ini; hasil tersimpan di `data/hasil/` dan dapat diunduh sebagai zip.

## Struktur repositori

```
data/
  facilities.csv, emergency_*.csv, service_costs.csv, annual_indicators.csv   data dashboard
  pendukung/kecamatan_bulan.csv     16 kecamatan × 72 bulan (hujan, penduduk, banjir PODES)
  kamus-data.md                     kamus data
  laporan-kualitas-data.md          temuan kualitas data
  profil_kecamatan.csv, tren_tahunan.csv, prediksi_2026.csv,
  pola_hujan_bulanan.csv, fasilitas_kecamatan_terisi.csv                     hasil notebook
notebook/02_eda_model.ipynb         EDA, model, rekomendasi
src/, public/                       kode website dashboard (React + Vite)
LOG-AI.md                           catatan penggunaan AI
```

## Keterbatasan

- Hanya 16 kecamatan, sehingga klasterisasi bersifat indikatif.
- Data banjir berupa jumlah kelurahan terdampak (PODES 2021/2024/2025), bukan jumlah kejadian.
- Prediksi 2026 hanya memakai 7 titik tahunan; R² rendah.
- Fasilitas yang tidak tercatat di database tidak terhitung (mis. kantor polisi yang belum terdata).
- Repo bersifat publik: tidak memuat data pribadi, API key, atau token.

---

## Dashboard: website SiagaSemarang


Platform civic-tech yang membantu warga Kota Semarang menemukan layanan darurat yang relevan berdasarkan **jenis kejadian** dan **lokasi kejadian**, lengkap dengan kontak resmi, jarak, petunjuk arah, dan transparansi biaya.

> **Bukan sistem dispatch, bukan pengganti Call Center 112**, dan tidak menjamin ketersediaan unit secara real-time. Dalam keadaan darurat, telepon **112** (gratis, 24 jam).

Tugas Lab Sains Data — Program Studi Bisnis Digital FEB UNDIP, 2026.

### Fitur

| Halaman | Isi |
|---|---|
| **Cari Bantuan** (`/`) | Pilih 7 kategori kejadian → tentukan lokasi (cari alamat, GPS, atau klik peta) → rekomendasi fasilitas dengan skor transparan, tombol telepon/WhatsApp resmi, rute Google Maps. Peta Leaflet + OpenStreetMap dengan batas 16 kecamatan. Tabel transparansi biaya. |
| **Analitik** (`/analitik`) | Ringkasan kualitas data, tren kejadian kebakaran & bencana 2019–2025, waktu tanggap Damkar, peta tematik kecamatan (kepadatan, faskes per kapita, jarak ke RS), analitik biaya, dan **empat jenis analitik** (deskriptif, diagnostik, prediktif, preskriptif). |
| **Data & Metodologi** (`/data`) | Daftar dataset, jumlah baris, status verifikasi, keterbatasan, dan sumber. |
| **Admin** (`/admin`) | Login Supabase Auth; CRUD fasilitas/kontak/tarif/kejadian dengan validasi (format nomor, koordinat di dalam batas kota), import/export CSV (upsert), ringkasan kualitas data, riwayat perubahan (audit log). |

### Rekomendasi (analitik preskriptif)

Skor 0–100 = **55% kesesuaian layanan** + **30% kedekatan** + **15% kelengkapan data**.

- Kesesuaian: relevansi fasilitas untuk kategori kejadian (3 = utama, 2 = pendukung, 1 = terbatas); kemampuan yang belum diverifikasi diberi bobot 85%.
- Kedekatan: jarak haversine dari titik kejadian; turun linear hingga 0 pada 15 km.
- Kelengkapan data: nomor resmi, jalur darurat, koordinat, info tarif.

### Arsitektur

- **Frontend**: React 18 + Vite, React Router, Leaflet/react-leaflet (tile CARTO dari data OSM), Recharts, Lucide icons.
- **Database**: Supabase (PostgreSQL) dengan Row Level Security — publik hanya membaca; tulis hanya untuk email di tabel `admin_users`. Trigger otomatis menentukan kecamatan dari koordinat (point-in-polygon) dan mencatat setiap perubahan ke `audit_log`.
- **Hosting**: Netlify (`netlify.toml`).

#### Tabel

`facilities` · `emergency_contacts` · `emergency_services` · `service_costs` · `emergency_incidents` · `annual_indicators` · `geographic_areas` · `facility_coverage` · `data_sources` · `admin_users` · `audit_log`

Salinan data dalam CSV: folder [`data/`](data/).

### Data

| Dataset | Sumber | Tahun | Baris |
|---|---|---|---|
| Fasilitas darurat | SIRS Kemenkes, Dinkes Kota Semarang, PPID, BPBD, Basarnas, Pemkot (infomudik) | 2024–2026 | 110 |
| Kontak resmi | Sumber resmi per fasilitas | 2013–2026 | 166 |
| Layanan per kategori | Hasil pengolahan | 2026 | 184 |
| Tarif | Perwal 54/2016 jo. 22/2019, PPID Damkar, PMK 105 & 156/2014, Pergub Jateng 34/2024 | 2014–2026 | 16 |
| Kejadian historis | Portal Satu Data Kota Semarang (Damkar, BPBD) + kutipan 112/Polrestabes | 2019–2026 | 21 |
| Indikator tahunan | Portal Satu Data Kota Semarang | 2019–2025 | 126 |
| Wilayah | Batas kecamatan OSM; penduduk & luas BPS Kota Semarang 2025 | 2025–2026 | 16 |

Koordinat fasilitas diambil dari OpenStreetMap (Overpass API, 8 Des 2026) dan dicocokkan berdasarkan nama. OSM **tidak** dipakai sebagai bukti kemampuan layanan.

#### Keterbatasan (dinyatakan terbuka)

- Data kejadian per bulan/hari/jam/kecamatan tidak dipublikasikan → **analitik prediktif dinonaktifkan** (hanya 7 titik tahunan, < 24 periode). Dapat diminta melalui [PPID Kota Semarang](https://ppid.semarangkota.go.id).
- Tarif ambulans rumah sakit terkini tidak dipublikasikan.
- Lokasi pos Ambulan Hebat saat ini tidak dipublikasikan.
- 21 fasilitas belum memiliki koordinat terverifikasi.
- Tidak ada data pribadi korban/pelapor yang dikumpulkan.

### Menjalankan lokal

```bash
npm install
npm run dev
```

Variabel opsional (`.env`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (kunci publishable aman untuk klien; akses tulis dilindungi RLS).

#### Menjadikan akun sebagai admin

1. Daftar di `/admin`.
2. Di Supabase SQL editor: `insert into admin_users(email) values ('email@anda.com');`

### Lisensi data

Data peta © OpenStreetMap contributors (ODbL). Data pemerintah mengikuti ketentuan masing-masing penerbit.
