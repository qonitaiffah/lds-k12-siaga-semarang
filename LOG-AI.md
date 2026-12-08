# LOG AI
Format: tanggal, nama, perintah, hasil, dan apa yang dicek manusia.

## 8 Desember 2026, Shafira (Data Lead)

| Perintah | Hasil | Yang saya cek sendiri |
|---|---|---|
| Cari sumber data riwayat banjir, hujan, penduduk per kecamatan | Data banjir kecamatan × bulan lengkap tidak ditemukan; disusun data pendukung kecamatan_bulan.csv (16 kecamatan × 72 bulan) | Membuka file CSV, jumlah baris 1.152 dan ada 16 nama kecamatan |
| Ambil data kejadian dari SEMARISK | Hanya 54 kejadian 2020–2022 (12 banjir); tidak dipakai. Berkas memuat nama & HP pengurus KSB, jadi tidak diunggah | Membuka portal SEMARISK dan melihat data kejadian hanya sampai 2022 |
| Buat kamus data untuk 6 berkas CSV SiagaSemarang + data pendukung | data/kamus-data.md | Membuka facilities.csv di GitHub, jumlah baris 110 sesuai kamus data |
| Periksa kualitas data | data/laporan-kualitas-data.md: 39 fasilitas tanpa kecamatan, 21 tanpa koordinat, 1 nomor WA kemungkinan salah ketik, tidak ditemukan nomor pribadi | Mengecek beberapa baris facilities.csv yang kolom kecamatannya kosong |
