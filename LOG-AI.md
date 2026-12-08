# LOG AI
Format: tanggal, nama, perintah, hasil, dan apa yang dicek manusia.

## 8 Desember 2026, Shafira (Data Lead)

| Perintah | Hasil | Yang saya cek sendiri |
|---|---|---|
| Cari sumber data riwayat banjir, hujan, penduduk per kecamatan | Data banjir kecamatan × bulan lengkap tidak ditemukan; disusun data pendukung kecamatan_bulan.csv (16 kecamatan × 72 bulan) | Membuka file CSV, jumlah baris 1.152 dan ada 16 nama kecamatan |
| Ambil data kejadian dari SEMARISK | Hanya 54 kejadian 2020–2022 (12 banjir); tidak dipakai. Berkas memuat nama & HP pengurus KSB, jadi tidak diunggah | Membuka portal SEMARISK dan melihat data kejadian hanya sampai 2022 |
| Buat kamus data untuk 6 berkas CSV SiagaSemarang + data pendukung | data/kamus-data.md | Membuka facilities.csv di GitHub, jumlah baris 110 sesuai kamus data |
| Periksa kualitas data | data/laporan-kualitas-data.md: 39 fasilitas tanpa kecamatan, 21 tanpa koordinat, 1 nomor WA kemungkinan salah ketik, tidak ditemukan nomor pribadi | Mengecek beberapa baris facilities.csv yang kolom kecamatannya kosong |

## 8 Desember 2026, Qonita (Analyst/Modeler)

| Perintah | Hasil | Yang saya cek sendiri |
|---|---|---|
| Buat notebook EDA, klasterisasi, dan regresi dari data SiagaSemarang + data pendukung | notebook/02_eda_model.ipynb (EDA, K-Means K=3, skor prioritas, regresi tren, rekomendasi) | Menjalankan ulang di Colab (Run all) tanpa error, membaca grafik elbow & silhouette |
| Isi kecamatan fasilitas yang kosong | Diisi dengan poligon OSM / tetangga terdekat / alamat manual | Mengecek 5 fasilitas yang diisi dari alamat; Semarang Utara tetap 0 fasilitas (celah data) |
| Ekspor hasil untuk dashboard & laporan | 5 CSV di folder data (profil_kecamatan, tren_tahunan, prediksi_2026, pola_hujan_bulanan, fasilitas_kecamatan_terisi) | Membuka profil_kecamatan.csv, ada 16 kecamatan |
| Prediksi kejadian 2026 | Regresi linear kebakaran & bencana, R² sangat rendah | Mencatat bahwa prediksi hanya gambaran kasar |
| Run ulang notebook setelah facilities.csv diperbarui (PR #3) dan isi SMG-076 (Puskesmas Purwoyoso → Ngaliyan) | Semua fasilitas berkecamatan kecuali 2 layanan tingkat kota; prioritas: Semarang Utara, Genuk, Gayamsari, Tembalang, Pedurungan | Mengecek output bagian 2 (masih kosong 0) dan mengecek kelurahan Purwoyoso ada di Kec. Ngaliyan |
