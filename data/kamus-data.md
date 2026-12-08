# Kamus Data – SiagaSemarang

Semua berkas utama ada di folder `data/` (salinan CSV dari database Supabase website SiagaSemarang).
Tanggal verifikasi data: 26 November 2026 (kolom `last_verified` / `verification_date`).
Satu fasilitas diidentifikasi dengan `facility_id` (format `SMG-001`), yang menghubungkan berkas-berkas di bawah.

## Ringkasan berkas

| Berkas | Baris | Kolom | Isi | Satuan baris |
|---|---|---|---|---|
| `facilities.csv` | 110 | 22 | Fasilitas layanan darurat (RS, puskesmas, damkar, polisi, BPBD, SAR, 112) | 1 fasilitas |
| `emergency_contacts.csv` | 166 | 9 | Nomor kontak resmi tiap fasilitas | 1 nomor kontak |
| `emergency_services.csv` | 184 | 6 | Kategori kedaruratan yang dilayani tiap fasilitas | 1 fasilitas × 1 kategori |
| `service_costs.csv` | 16 | 13 | Informasi biaya layanan darurat | 1 jenis layanan |
| `emergency_incidents.csv` | 21 | 11 | Jumlah kejadian darurat se-Kota Semarang | 1 kategori × 1 periode |
| `annual_indicators.csv` | 126 | 7 | 18 indikator tahunan Damkar & BPBD, 2019–2025 | 1 indikator × 1 tahun |
| `pendukung/kecamatan_bulan.csv` | 1.152 | 11 | Data pendukung per kecamatan: curah hujan, penduduk, kepadatan, banjir PODES | 1 kecamatan × 1 bulan |

## Sumber data

Daftar sumber dicek pada 26 November 2026 (tanggal verifikasi di data).

**Fasilitas & kontak** (`facilities.csv`, `emergency_contacts.csv`, `emergency_services.csv`)
- SIRS Kemenkes, rekap rumah sakit: https://sirs.kemkes.go.id/fo/home/rekap_rs_all?id=0
- Dinkes Kota Semarang, daftar puskesmas: http://dinkes.semarangkota.go.id/index.php/content/menu/11
- Profil Kesehatan Kota Semarang 2025: https://dinkes.semarangkota.go.id/assets/file/Profil%20Kesehatan%20Kota%20Semarang%20Tahun%202025.pdf
- PPID Kota Semarang, layanan pemadam kebakaran: https://ppid.semarangkota.go.id/kb/pemadaman-kebakaran-kota-semarang-2/
- BPBD Kota Semarang, kontak: https://bpbd.semarangkota.go.id/Kontak
- Basarnas, Laporan Kinerja KPP Semarang 2023: https://semarang.basarnas.go.id/storage/files/6/Tahun%202023/Laporan%20Kinerja%20KPP%20Semarang%202023.pdf
- Pemkot Semarang, daftar kantor polisi: https://infomudik.semarangkota.go.id/halaman/daftar/12
- RRI, WhatsApp laporan Damkar: https://rri.co.id/semarang/regional/2599591/hadapi-kemarau-ekstrem-agustina-instruksikan-damkar-dinkes-dlh-siaga-penuh
- RCTI+/iNews, ambulans lewat 112: https://www.rctiplus.com/news/detail/terkini/4662615/situasi-darurat-butuh-layanan-ambulans-kini-cukup-hubungi-nomor-112

**Biaya** (`service_costs.csv`)
- Perwal 22/2019, Ambulan Hebat: https://peraturan.bpk.go.id/Download/192244/perwal22_2019.pdf
- PMK 105/2014, RS Bhayangkara: https://jdih.kemenkeu.go.id/api/download/fulltext/2014/105~PMK.05~2014Perlamp.pdf
- PMK 156/2014, RSUP Kariadi: https://jdih.kemenkeu.go.id/api/download/fulltext/2014/156~PMK.05~2014PerLamp.pdf
- Pergub Jateng 34/2024, tarif RSUD Provinsi: https://jdih.jatengprov.go.id/inventarisasi-hukum/download/pergub_34_th_2024

**Kejadian & indikator** (`emergency_incidents.csv`, `annual_indicators.csv`)
- Portal Satu Data Kota Semarang, Damkar & BPBD 2019–2025: https://data.semarangkota.go.id/data/list/13
- Laporan 112 tahun 2019 (dikutip skripsi Undip): https://eprints2.undip.ac.id/id/eprint/10097/3/Bab%20II.pdf
- 112 selama Ramadan 2023 (Kompas): https://regional.kompas.com/read/2023/04/18/18275561/layani-kondisi-darurat-24-jam-pemkot-semarang-siapkan-call-center-112-untuk
- Rekap 112 tahun 2024 (dikutip skripsi Undip): https://eprints2.undip.ac.id/41232/3/BAB%20I.pdf
- Presisi Command Center Polrestabes (dikutip skripsi Undip): https://eprints2.undip.ac.id/46700/3/Skripsi-Allicia%20Steffi-14010122140218-BAB%202.pdf
- BNPB 2026 (Databoks): https://databoks.katadata.co.id/en/demographics/statistics/b4c8585b3d47bf6/semarang-city-hit-by-16-natural-disaster-events-throughout-2026

Catatan: beberapa angka kejadian berasal dari kutipan sekunder (skripsi, berita, Databoks), bukan langsung dari instansi. Angka tersebut diperlakukan sebagai indikasi.

**Wilayah & peta**
- BPS Kota Semarang, penduduk, luas, dan kepadatan per kecamatan 2025: https://semarangkota.bps.go.id/id/statistics-table/2/NDgjMg==/jumlah-penduduk-menurut-kecamatan--luas-wilayah--dan-kepadatan-penduduk--jiwa-km2-.html
- OpenStreetMap, koordinat dan batas kecamatan (lisensi ODbL): https://www.openstreetmap.org/copyright

**Dataset hasil olahan**
- Folder data di repository: https://github.com/qonitaiffah/lds-k12-siaga-semarang/tree/main/data

## 1. `facilities.csv`

| Kolom | Tipe | Arti | Contoh |
|---|---|---|---|
| `facility_id` | teks | ID unik fasilitas | SMG-003 |
| `facility_name` | teks | Nama fasilitas | Dinas Pemadam Kebakaran Kota Semarang (Markas) |
| `alias_name` | teks | Nama lain (kosong bila tidak ada) | RSUP Dr. Kariadi |
| `agency_name` | teks | Instansi pengelola (16 nilai) | Dinas Kesehatan Kota Semarang |
| `facility_category` | teks | Kategori: `rumah_sakit` (40), `puskesmas` (40), `kepolisian` (18), `pemadam_kebakaran` (8), `layanan_terpadu`, `ambulans`, `penanggulangan_bencana`, `sar` (masing-masing 1) | rumah_sakit |
| `facility_type` | teks | Jenis rinci (17 nilai) | Puskesmas - Perawatan (rawat inap) |
| `hospital_class` | teks | Kelas RS A/B/C/D (hanya untuk rumah sakit) | C |
| `address` | teks | Alamat | Jl. Madukoro Raya No. 6, Krobokan |
| `district` | teks | Kecamatan | Semarang Barat |
| `latitude`, `longitude` | desimal | Koordinat | -6.9786705, 110.4005844 |
| `coord_source` | teks | Sumber koordinat | OpenStreetMap (Overpass API, 8 Des 2026) |
| `osm_ref` | teks | ID objek OpenStreetMap | way/563188453 |
| `service_description` | teks | Dasar/sumber deskripsi layanan | PPID Kota Semarang |
| `emergency_capabilities` | teks | Kemampuan gawat darurat | Ya - IGD |
| `service_coverage` | teks | Wilayah layanan | Seluruh Kota Semarang |
| `operating_hours` | teks | Jam operasional | 24 jam |
| `website` | teks | Situs web (seluruhnya kosong) | – |
| `source_url` | teks | Tautan sumber | https://sirs.kemkes.go.id/... |
| `last_verified` | tanggal | Tanggal verifikasi | 2026-11-26 |
| `verification_status` | teks | `terverifikasi` (96), `sebagian` (6), `belum_terverifikasi` (8) | terverifikasi |
| `notes` | teks | Catatan | – |

## 2. `emergency_contacts.csv`

| Kolom | Tipe | Arti | Contoh |
|---|---|---|---|
| `facility_id` | teks | ID fasilitas (relasi ke `facilities.csv`) | SMG-003 |
| `contact_type` | teks | `telepon` (112), `whatsapp` (43), `hotline` (11) | hotline |
| `phone_number` | teks | Nomor telepon (kosong bila kontak WhatsApp) | 113 |
| `whatsapp_number` | teks | Nomor WhatsApp, format 62... | 628156971113 |
| `contact_purpose` | teks | Fungsi nomor | Nomor darurat kebakaran 113 |
| `is_emergency_line` | logika | `True` bila jalur darurat (14 baris) | True |
| `source_url` | teks | Tautan sumber nomor | https://ppid.semarangkota.go.id/... |
| `verification_date` | tanggal | Tanggal verifikasi | 2026-11-26 |
| `verification_status` | teks | `terverifikasi` (142), `sebagian` (8), `belum_terverifikasi` (16) | terverifikasi |

## 3. `emergency_services.csv`

| Kolom | Tipe | Arti | Contoh |
|---|---|---|---|
| `facility_id` | teks | ID fasilitas | SMG-001 |
| `emergency_category` | teks | 7 kategori: medis (82), kecelakaan (49), kriminalitas (19), evakuasi (12), bencana (11), kebakaran (9), sar (2) | medis |
| `relevance` | bilangan bulat | 3 = layanan utama, 2 = pendukung, 1 = terbatas | 3 |
| `capability_note` | teks | Keterangan kemampuan | Ambulans gawat darurat |
| `capability_verified` | logika | Kemampuan sudah diverifikasi? (`True` 75, `False` 109) | True |
| `source_url` | teks | Tautan sumber | – |

## 4. `service_costs.csv`

| Kolom | Tipe | Arti | Contoh |
|---|---|---|---|
| `facility_id` | teks | ID fasilitas | SMG-002 |
| `service_type` | teks | Jenis layanan | Ambulans gawat darurat Ambulan Hebat |
| `cost_category` | teks | `pemadaman` (8), `ambulans` (5), `panggilan_darurat`, `sar`, `lainnya` | ambulans |
| `pricing_type` | teks | `gratis` (10), `belum_dipublikasikan` (4), `konfirmasi_penyedia` (1), `tarif_per_jarak` (1) | gratis |
| `base_price`, `price_per_km`, `additional_cost` | angka | Tarif (seluruhnya kosong) | – |
| `free_service_eligibility` | teks | Siapa yang berhak gratis | Semua warga |
| `service_conditions` | teks | Syarat layanan | Dipanggil melalui 112 sejak Jan 2025 |
| `cost_description` | teks | Penjelasan biaya | Panggilan ke 112 tidak dipungut biaya. |
| `source_url` | teks | Tautan sumber (1 kosong) | – |
| `last_verified` | tanggal | Tanggal verifikasi | 2026-11-26 |
| `verification_status` | teks | `terverifikasi` (10), `sebagian` (4), `belum_terverifikasi` (2) | terverifikasi |

## 5. `emergency_incidents.csv`

| Kolom | Tipe | Arti | Contoh |
|---|---|---|---|
| `period_start`, `period_end` | tanggal | Awal & akhir periode | 2019-01-01, 2019-12-31 |
| `period_label` | teks | Label periode | 2019, Ramadan 2023 |
| `period_granularity` | teks | `tahunan` (18) atau `periode_khusus` (3) | tahunan |
| `incident_category` | teks | bencana (8), kebakaran (7), medis, kriminalitas, kecelakaan, semua | kebakaran |
| `incident_subcategory` | teks | Rincian indikator | Jumlah Kejadian Kebakaran |
| `district` | teks | Wilayah (seluruhnya "Seluruh Kota Semarang") | Seluruh Kota Semarang |
| `incident_count` | bilangan bulat | Jumlah kejadian/laporan | 567 |
| `data_source`, `source_url` | teks | Sumber data | Portal Satu Data Kota Semarang |
| `notes` | teks | Catatan kualitas | – |

## 6. `annual_indicators.csv`

| Kolom | Tipe | Arti | Contoh |
|---|---|---|---|
| `indicator_name` | teks | 18 indikator (kebakaran, waktu tanggap, mobil & pos damkar, kejadian, korban, pengungsi, kawasan rawan, kerugian bencana) | Jumlah Kejadian Kebakaran |
| `agency` | teks | `Damkar` (49) atau `BPBD` (77) | Damkar |
| `year` | bilangan bulat | 2019–2025 | 2019 |
| `value` | angka | Nilai indikator (1 kosong) | 567 |
| `unit` | teks | kejadian, persen, unit, pos, jiwa, kawasan, rupiah | kejadian |
| `source_url` | teks | https://data.semarangkota.go.id/data/list/13 | – |
| `notes` | teks | Catatan | Portal menampilkan nilai "12" untuk 2025 – kemungkinan salah |

## 7. `pendukung/kecamatan_bulan.csv` (data pendukung)

Dipakai di notebook analisis untuk data penduduk dan kepadatan per kecamatan; tidak ditampilkan di website.

| Kolom | Tipe | Arti | Contoh |
|---|---|---|---|
| `kecamatan` | teks | 16 kecamatan Kota Semarang | Banyumanik |
| `bulan` | teks (YYYY-MM) | Januari 2020 – Desember 2025 | 2020-01 |
| `curah_hujan_mm` | desimal | Curah hujan bulanan (mm) | 515.1 |
| `hari_berdata` | bilangan bulat | Hari dengan data hujan | 31 |
| `luas_km2` | desimal | Luas kecamatan (km²) | 29.74 |
| `penduduk` | bilangan bulat | Jumlah penduduk (jiwa) | 144087 |
| `kel_banjir_podes2021/2024/2025` | bilangan bulat | Jumlah kelurahan yang mengalami banjir (PODES BPS) | 1 |
| `kepadatan` | desimal | Penduduk ÷ luas (jiwa/km²) | 4844.89 |
| `outlier_hujan` | logika | Curah hujan di luar batas IQR | False |

Sumber data pendukung: penduduk, luas, dan kepadatan dari BPS Kota Semarang (tautan di atas); curah hujan: _(isi sumber & tautan)_; banjir: PODES BPS 2021, 2024, 2025 _(isi tautan)_.

Keterbatasan data pendukung: curah hujan dari ±6 stasiun yang dipetakan ke 16 kecamatan; penduduk, luas, kepadatan, dan data PODES bernilai sama di semua bulan (data tahunan/statis).
