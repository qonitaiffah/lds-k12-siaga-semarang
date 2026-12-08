# Laporan Kualitas Data – SiagaSemarang

Pemeriksaan dilakukan pada 8 Desember 2026 terhadap berkas CSV di folder `data/`.

## Ringkasan

| Berkas | Baris | Temuan utama |
|---|---|---|
| `facilities.csv` | 110 | 39 fasilitas (35%) tanpa kecamatan; 21 tanpa koordinat; Semarang Utara tidak punya fasilitas berkecamatan; kolom `website` kosong semua |
| `emergency_contacts.csv` | 166 | 16 kontak belum terverifikasi; 1 nomor WhatsApp kemungkinan salah ketik |
| `emergency_services.csv` | 184 | 109 dari 184 kemampuan layanan (59%) belum diverifikasi |
| `service_costs.csv` | 16 | Kolom tarif (`base_price`, `price_per_km`, `additional_cost`) kosong semua |
| `emergency_incidents.csv` | 21 | Hanya tingkat kota, campuran periode tahunan dan khusus |
| `annual_indicators.csv` | 126 | 1 nilai kosong; 1 nilai 2025 ditandai kemungkinan salah oleh portal |

## 1. `facilities.csv`

- **Kecamatan kosong: 39 dari 110 fasilitas (35%).** Sebaran fasilitas yang berkecamatan: Semarang Selatan 7; Semarang Barat, Banyumanik, Semarang Timur, Tembalang 6; Pedurungan, Genuk, Mijen, Ngaliyan, Semarang Tengah 5; Gunungpati, Gajahmungkur 4; Gayamsari 3; Tugu, Candisari 2; **Semarang Utara 0**.
  Dampak: jumlah fasilitas per kecamatan belum bisa dipakai langsung untuk analisis. Perlu diisi dari koordinat (point-in-polygon batas kecamatan) atau dari alamat.
- **Koordinat kosong: 21 fasilitas.** Fasilitas ini tidak tampil di peta dan tidak bisa dihitung jaraknya.
- `hospital_class` kosong 71 baris: wajar, karena hanya berlaku untuk rumah sakit (39 RS terisi).
- `website` kosong 110 baris: kolom belum dipakai.
- `emergency_capabilities` bernilai "Belum diverifikasi" pada 74 fasilitas (34 RS/fasilitas lain + 40 puskesmas).
- Status verifikasi: 96 terverifikasi, 6 sebagian, 8 belum terverifikasi.

## 2. `emergency_contacts.csv`

- Status verifikasi: 142 terverifikasi, 8 sebagian, **16 belum terverifikasi**.
- **Pemeriksaan data pribadi:** terdapat 52 nomor seluler (awalan 08/628). Semuanya tercatat sebagai nomor **resmi institusi** (WhatsApp puskesmas dari Dinkes Kota Semarang, telepon rumah sakit dari registri SIRS Kemenkes, WhatsApp laporan kebakaran dari rilis Pemkot), bukan nomor pribadi perorangan. Repository bersifat publik, sehingga tetap perlu dipastikan tidak ada nomor pribadi yang ditambahkan di kemudian hari.
- **Kemungkinan salah ketik:** WhatsApp `SMG-073` = `62890522688881` (14 digit), sangat mirip dengan `SMG-072` = `6289522688881`. Perlu dicek ulang ke sumber Dinkes.

## 3. `emergency_services.csv`

- 7 kategori kedaruratan; kategori `sar` hanya 2 fasilitas, `kebakaran` 9.
- `capability_verified` = False pada 109 baris (59%). Skor rekomendasi website memberi bobot 85% untuk kemampuan yang belum diverifikasi.

## 4. `service_costs.csv`

- Kolom angka tarif kosong seluruhnya; informasi biaya hanya berupa teks (`pricing_type`, `cost_description`).
- `pricing_type`: 10 gratis, 4 belum dipublikasikan, 1 konfirmasi penyedia, 1 tarif per jarak.

## 5. `emergency_incidents.csv`

- Semua baris di tingkat **"Seluruh Kota Semarang"**, tidak ada data per kecamatan.
- Granularitas campuran: 18 tahunan, 3 periode khusus (mis. "Ramadan 2023", "2025 (s.d. Okt)"). Periode khusus tidak boleh dibandingkan langsung dengan angka tahunan.
- Ada catatan sumber: "kalimat sumber terpotong; angka mungkin bukan khusus..." dan "Definisi BNPB berbeda dengan data BPBD Kota". Angka tersebut perlu diperlakukan hati-hati.

## 6. `annual_indicators.csv`

- 18 indikator × 7 tahun (2019–2025) = 126 baris; 1 nilai kosong.
- Catatan portal: nilai "12" untuk 2025 pada salah satu indikator kemungkinan salah input.

## Rekomendasi perbaikan

1. Isi kolom `district` yang kosong (39 fasilitas) dari koordinat atau alamat, sebelum menghitung fasilitas per kecamatan.
2. Cek ulang nomor WhatsApp `SMG-073`.
3. Untuk analisis tren, pakai hanya baris `period_granularity = tahunan`.
4. Untuk analisis per kecamatan, gabungkan jumlah fasilitas dengan data penduduk/kepadatan dari `data/pendukung/kecamatan_bulan.csv`.
