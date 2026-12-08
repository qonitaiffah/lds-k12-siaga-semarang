import { useData } from '../lib/data'
import { Notice, SourceLink } from '../components/bits'

const DATASETS = [
  { table: 'facilities', name: 'Emergency Facilities', desc: 'Fasilitas darurat: RS (SIRS Kemenkes), puskesmas (Dinkes), Damkar (PPID), BPBD, Basarnas, kepolisian (Pemkot), 112, Ambulan Hebat.', year: '2024–2026', status: 'Aktual, terverifikasi sebagian', key: 'facilities' },
  { table: 'emergency_contacts', name: 'Emergency Contacts', desc: 'Nomor telepon & WhatsApp resmi per fasilitas, dengan tujuan kontak dan sumber. Nomor yang tidak ditemukan tidak diisi.', year: '2013–2026', status: 'Aktual', key: 'contacts' },
  { table: 'emergency_services', name: 'Emergency Services', desc: 'Pemetaan fasilitas → kategori kejadian, relevansi (1–3), dan status verifikasi kemampuan.', year: '2026', status: 'Hasil pengolahan', key: 'services' },
  { table: 'service_costs', name: 'Service Costs', desc: 'Tarif layanan yang ditemukan di dokumen resmi; yang tidak ditemukan diberi status "belum dipublikasikan".', year: '2014–2026', status: 'Aktual, banyak yang belum tersedia', key: 'costs' },
  { table: 'emergency_incidents', name: 'Historical Incidents', desc: 'Agregat kejadian kebakaran & bencana tahunan 2019–2025 (Satu Data) + kutipan statistik 112 dan Polrestabes.', year: '2019–2026', status: 'Aktual, agregat tahunan', key: 'incidents' },
  { table: 'annual_indicators', name: 'Annual Indicators', desc: 'Indikator kinerja Damkar & BPBD: waktu tanggap, korban, kawasan rawan, armada.', year: '2019–2025', status: 'Aktual', key: 'indicators' },
  { table: 'geographic_areas', name: 'Geographic Areas', desc: 'Batas 16 kecamatan (OSM) + penduduk, luas, kepadatan (BPS 2025).', year: '2025–2026', status: 'Aktual', key: 'areas' },
  { table: 'data_sources', name: 'Data Sources', desc: 'Daftar sumber data dan tanggal akses.', year: '2026', status: 'Metadata', key: 'sources' },
]

export default function DataPage() {
  const d = useData()
  return (
    <>
      <section className="page-head"><div className="container">
        <div className="eyebrow">Data & metodologi</div>
        <h1>Dari mana datanya, dan seberapa bisa dipercaya?</h1>
        <p>Setiap baris memiliki sumber dan status verifikasi. Data aktual, data hasil pengolahan, dan data yang belum tersedia dipisahkan dengan jelas. Tidak ada data sintetis.</p>
      </div></section>
      <div className="container" style={{ padding: '28px 24px 60px', display: 'grid', gap: 18 }}>
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Tabel</th><th>Isi</th><th>Tahun data</th><th>Baris</th><th>Status</th></tr></thead>
          <tbody>{DATASETS.map(s => (
            <tr key={s.table}><td><b>{s.name}</b><div className="mono muted" style={{ fontSize: 12 }}>{s.table}</div></td><td style={{ maxWidth: 520 }}>{s.desc}</td><td>{s.year}</td><td className="mono">{d.loading ? '…' : (d[s.key] || []).length}</td><td><span className={`chip ${s.status.startsWith('Aktual') ? 'ok' : 'info'}`}>{s.status}</span></td></tr>
          ))}</tbody>
        </table></div>

        <div className="grid-2">
          <div className="card panel">
            <h3>Yang belum tersedia (keterbatasan)</h3>
            <ul style={{ fontSize: 14, lineHeight: 1.7, paddingLeft: 18, marginBottom: 0 }}>
              <li>Data kejadian per bulan, hari, jam, dan per kecamatan (Call Center 112, Damkar, BPBD) tidak dipublikasikan → analitik prediktif dinonaktifkan.</li>
              <li>Tarif ambulans rumah sakit terkini tidak dipublikasikan (dokumen PMK 2014 sudah usang).</li>
              <li>Lokasi pos Ambulan Hebat saat ini tidak dipublikasikan.</li>
              <li>Koordinat Kantor SAR Semarang, beberapa pos Damkar, dan beberapa RS belum ditemukan di OpenStreetMap.</li>
              <li>Kemampuan IGD baru terverifikasi untuk sebagian kecil RS.</li>
              <li>Ketersediaan unit/tempat tidur real-time tidak tersedia — platform tidak mengklaimnya.</li>
            </ul>
          </div>
          <div className="card panel">
            <h3>Cara verifikasi</h3>
            <ul style={{ fontSize: 14, lineHeight: 1.7, paddingLeft: 18, marginBottom: 0 }}>
              <li><b>Terverifikasi</b>: dari situs/dokumen resmi instansi (SIRS Kemenkes, Dinkes, PPID, BPBD, Basarnas, Pemkot).</li>
              <li><b>Sebagian/sekunder</b>: dari media, skripsi, atau direktori yang mengutip sumber resmi.</li>
              <li><b>Koordinat</b>: dicocokkan dengan objek OpenStreetMap berdasarkan nama; yang dicocokkan berdasarkan lokasi saja diberi catatan "perlu konfirmasi". OSM tidak dipakai sebagai bukti kemampuan layanan.</li>
              <li><b>Kecamatan</b>: ditentukan otomatis dari koordinat (point-in-polygon terhadap batas OSM).</li>
            </ul>
          </div>
        </div>

        <Notice tone="info"><b>Permintaan data via PPID:</b> rekap bulanan Call Center 112 per kategori & kecamatan (2021–2026), rekap kejadian kebakaran bulanan per kecamatan (Damkar), kejadian bencana per kecamatan (BPBD), dan lokasi pos Ambulan Hebat — ajukan di <a href="https://ppid.semarangkota.go.id" target="_blank" rel="noreferrer">ppid.semarangkota.go.id</a>. Hanya data agregat tanpa identitas korban/pelapor.</Notice>

        <div className="card panel">
          <h3>Daftar sumber</h3>
          <div className="table-wrap" style={{ marginTop: 10 }}><table className="table">
            <thead><tr><th>Sumber</th><th>Penerbit</th><th>Tahun</th><th>Diakses</th><th>Tautan</th></tr></thead>
            <tbody>{(d.sources || []).map(s => <tr key={s.source_id}><td>{s.title}<div className="muted" style={{ fontSize: 12 }}>{s.notes}</div></td><td>{s.publisher}</td><td>{s.data_year}</td><td>{s.accessed_date}</td><td><SourceLink url={s.url} /></td></tr>)}</tbody>
          </table></div>
        </div>
      </div>
    </>
  )
}
