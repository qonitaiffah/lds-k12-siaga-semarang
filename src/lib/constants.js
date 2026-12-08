import { HeartPulse, CarFront, Flame, CloudRainWind, ShieldAlert, LifeBuoy, Ambulance } from 'lucide-react'

export const EMERGENCY_CATEGORIES = [
  { id: 'medis', label: 'Darurat medis', short: 'Medis', icon: HeartPulse, hint: 'Sakit mendadak, pingsan, sesak napas, persalinan darurat' },
  { id: 'kecelakaan', label: 'Kecelakaan lalu lintas', short: 'Kecelakaan', icon: CarFront, hint: 'Tabrakan, korban luka di jalan' },
  { id: 'kebakaran', label: 'Kebakaran', short: 'Kebakaran', icon: Flame, hint: 'Kebakaran rumah, gedung, lahan' },
  { id: 'bencana', label: 'Bencana alam', short: 'Bencana', icon: CloudRainWind, hint: 'Banjir, longsor, puting beliung, rob' },
  { id: 'kriminalitas', label: 'Kriminalitas & keamanan', short: 'Kriminal', icon: ShieldAlert, hint: 'Pencurian, begal, ancaman keamanan' },
  { id: 'sar', label: 'Pencarian & penyelamatan (SAR)', short: 'SAR', icon: LifeBuoy, hint: 'Orang hilang, tenggelam, kecelakaan air' },
  { id: 'evakuasi', label: 'Evakuasi & penyelamatan lain', short: 'Evakuasi', icon: Ambulance, hint: 'Terjebak, evakuasi hewan, rescue' },
]
export const CAT_BY_ID = Object.fromEntries(EMERGENCY_CATEGORIES.map(c => [c.id, c]))

export const FACILITY_CATEGORIES = {
  layanan_terpadu: { label: 'Layanan darurat terpadu', color: '#E5484D', glyph: '112' },
  ambulans: { label: 'Ambulans pemerintah', color: '#F76B15', glyph: 'A' },
  rumah_sakit: { label: 'Rumah sakit', color: '#E5484D', glyph: 'H' },
  puskesmas: { label: 'Puskesmas', color: '#12A594', glyph: 'P' },
  pemadam_kebakaran: { label: 'Pemadam kebakaran', color: '#F76B15', glyph: 'F' },
  penanggulangan_bencana: { label: 'BPBD', color: '#FFB224', glyph: 'B' },
  sar: { label: 'SAR / Basarnas', color: '#3E63DD', glyph: 'S' },
  kepolisian: { label: 'Kepolisian', color: '#3E63DD', glyph: 'K' },
}

export const PRICING = {
  gratis: { label: 'Gratis', tone: 'ok' },
  tarif_tetap: { label: 'Tarif tetap', tone: 'info' },
  tarif_per_jarak: { label: 'Tarif berdasarkan jarak', tone: 'info' },
  tarif_kondisi: { label: 'Tarif berdasarkan kondisi', tone: 'info' },
  konfirmasi_penyedia: { label: 'Perlu konfirmasi penyedia', tone: 'warn' },
  belum_dipublikasikan: { label: 'Tarif belum dipublikasikan', tone: 'muted' },
}

export const VERIFICATION = {
  terverifikasi: { label: 'Terverifikasi', tone: 'ok' },
  sebagian: { label: 'Sebagian / sekunder', tone: 'warn' },
  belum_terverifikasi: { label: 'Belum terverifikasi', tone: 'muted' },
  perlu_pembaruan: { label: 'Perlu pembaruan', tone: 'danger' },
}

export const SEMARANG_CENTER = [-7.005, 110.42]
export const SEMARANG_BOUNDS = [[-7.16, 110.26], [-6.92, 110.52]]
