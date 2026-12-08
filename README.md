# SiagaSemarang — Data-Driven Emergency Intelligence & Public Assistance Platform

Platform civic-tech yang membantu warga Kota Semarang menemukan layanan darurat yang relevan berdasarkan **jenis kejadian** dan **lokasi kejadian**, lengkap dengan kontak resmi, jarak, petunjuk arah, dan transparansi biaya.

> **Bukan sistem dispatch, bukan pengganti Call Center 112**, dan tidak menjamin ketersediaan unit secara real-time. Dalam keadaan darurat, telepon **112** (gratis, 24 jam).

Tugas Lab Sains Data — Program Studi Bisnis Digital FEB UNDIP, 2026.

## Fitur

| Halaman | Isi |
|---|---|
| **Cari Bantuan** (`/`) | Pilih 7 kategori kejadian → tentukan lokasi (cari alamat, GPS, atau klik peta) → rekomendasi fasilitas dengan skor transparan, tombol telepon/WhatsApp resmi, rute Google Maps. Peta Leaflet + OpenStreetMap dengan batas 16 kecamatan. Tabel transparansi biaya. |
| **Analitik** (`/analitik`) | Ringkasan kualitas data, tren kejadian kebakaran & bencana 2019–2025, waktu tanggap Damkar, peta tematik kecamatan (kepadatan, faskes per kapita, jarak ke RS), analitik biaya, dan **empat jenis analitik** (deskriptif, diagnostik, prediktif, preskriptif). |
| **Data & Metodologi** (`/data`) | Daftar dataset, jumlah baris, status verifikasi, keterbatasan, dan sumber. |
| **Admin** (`/admin`) | Login Supabase Auth; CRUD fasilitas/kontak/tarif/kejadian dengan validasi (format nomor, koordinat di dalam batas kota), import/export CSV (upsert), ringkasan kualitas data, riwayat perubahan (audit log). |

## Rekomendasi (analitik preskriptif)

Skor 0–100 = **55% kesesuaian layanan** + **30% kedekatan** + **15% kelengkapan data**.

- Kesesuaian: relevansi fasilitas untuk kategori kejadian (3 = utama, 2 = pendukung, 1 = terbatas); kemampuan yang belum diverifikasi diberi bobot 85%.
- Kedekatan: jarak haversine dari titik kejadian; turun linear hingga 0 pada 15 km.
- Kelengkapan data: nomor resmi, jalur darurat, koordinat, info tarif.

## Arsitektur

- **Frontend**: React 18 + Vite, React Router, Leaflet/react-leaflet (tile CARTO dari data OSM), Recharts, Lucide icons.
- **Database**: Supabase (PostgreSQL) dengan Row Level Security — publik hanya membaca; tulis hanya untuk email di tabel `admin_users`. Trigger otomatis menentukan kecamatan dari koordinat (point-in-polygon) dan mencatat setiap perubahan ke `audit_log`.
- **Hosting**: Netlify (`netlify.toml`).

### Tabel

`facilities` · `emergency_contacts` · `emergency_services` · `service_costs` · `emergency_incidents` · `annual_indicators` · `geographic_areas` · `facility_coverage` · `data_sources` · `admin_users` · `audit_log`

Skema lengkap: [`supabase/schema.sql`](supabase/schema.sql). Salinan data dalam CSV: folder [`data/`](data/).

## Data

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

### Keterbatasan (dinyatakan terbuka)

- Data kejadian per bulan/hari/jam/kecamatan tidak dipublikasikan → **analitik prediktif dinonaktifkan** (hanya 7 titik tahunan, < 24 periode). Dapat diminta melalui [PPID Kota Semarang](https://ppid.semarangkota.go.id).
- Tarif ambulans rumah sakit terkini tidak dipublikasikan.
- Lokasi pos Ambulan Hebat saat ini tidak dipublikasikan.
- 21 fasilitas belum memiliki koordinat terverifikasi.
- Tidak ada data pribadi korban/pelapor yang dikumpulkan.

## Menjalankan lokal

```bash
npm install
npm run dev
```

Variabel opsional (`.env`): `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` (kunci publishable aman untuk klien; akses tulis dilindungi RLS).

### Menjadikan akun sebagai admin

1. Daftar di `/admin`.
2. Di Supabase SQL editor: `insert into admin_users(email) values ('email@anda.com');`

## Lisensi data

Data peta © OpenStreetMap contributors (ODbL). Data pemerintah mengikuti ketentuan masing-masing penerbit.
