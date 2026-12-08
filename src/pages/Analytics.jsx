import { useMemo, useState } from 'react'
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend, ScatterChart, Scatter, ZAxis, PieChart, Pie, Cell, ComposedChart, LabelList } from 'recharts'
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Tooltip as LTooltip } from 'react-leaflet'
import { Info, Search as SearchIcon, LineChart as LineIcon, Target } from 'lucide-react'
import { useData } from '../lib/data'
import { FACILITY_CATEGORIES, PRICING, SEMARANG_CENTER } from '../lib/constants'
import { areaSummary, pearson } from '../lib/analytics'
import { Notice, SourceLink, num, rupiah } from '../components/bits'

const C = { teal: '#0fb5a3', red: '#e5484d', amber: '#f5a524', blue: '#3e63dd', navy: '#1a2a4a', grey: '#94a3b8', green: '#18794e' }
const tt = { contentStyle: { borderRadius: 10, border: '1px solid #e2ded4', fontSize: 13 }, labelStyle: { fontWeight: 700 } }

function Panel({ title, sub, source, children, style }) {
  return <div className="card panel" style={style}><h3>{title}</h3>{sub && <p className="sub">{sub}</p>}{children}{source && <div className="src" style={{ marginTop: 10 }}>Sumber: {source}</div>}</div>
}

export default function Analytics() {
  const data = useData()
  const [tab, setTab] = useState('ringkasan')
  if (data.loading) return <div className="container" style={{ padding: 40 }}><div className="skeleton" style={{ height: 300 }} /></div>
  if (data.error) return <div className="container" style={{ padding: 40 }}><Notice tone="danger">{data.error}</Notice></div>
  const tabs = [['ringkasan', 'Ringkasan'], ['kejadian', 'Kejadian'], ['geografis', 'Geografis & cakupan'], ['biaya', 'Biaya'], ['empat', 'Empat jenis analitik']]
  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="eyebrow">Emergency intelligence · Kota Semarang</div>
          <h1>Analitik Layanan Darurat</h1>
          <p>Semua angka dihitung langsung dari database SiagaSemarang (fasilitas, kontak, tarif, kejadian, wilayah). Bila data tidak memadai, kami menyatakannya — tidak ada angka buatan.</p>
          <div className="tabs">{tabs.map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
        </div>
      </section>
      <div className="container" style={{ padding: '28px 24px 60px', display: 'grid', gap: 18 }}>
        {tab === 'ringkasan' && <Overview data={data} />}
        {tab === 'kejadian' && <Incidents data={data} />}
        {tab === 'geografis' && <Geo data={data} />}
        {tab === 'biaya' && <Costs data={data} />}
        {tab === 'empat' && <FourAnalytics data={data} />}
      </div>
    </>
  )
}

function Overview({ data }) {
  const fs = data.facilitiesFull
  const byCat = Object.entries(fs.reduce((m, f) => ((m[f.facility_category] = (m[f.facility_category] || 0) + 1), m), {})).map(([k, v]) => ({ k, name: FACILITY_CATEGORIES[k].label, v })).sort((a, b) => b.v - a.v)
  const verifiedContact = fs.filter(f => f.contacts.some(c => c.verification_status === 'terverifikasi')).length
  const withCost = fs.filter(f => f.costs.length).length
  const withCoord = fs.filter(f => f.lat != null).length
  const districts = new Set(fs.map(f => f.area_id).filter(Boolean)).size
  const free = fs.filter(f => f.costs.some(c => c.pricing_type === 'gratis')).length
  const paidKnown = fs.filter(f => f.costs.length && !f.costs.some(c => c.pricing_type === 'gratis')).length
  const ind = data.indicators
  const fire = ind.filter(i => i.indicator_name === 'Jumlah Kejadian Kebakaran').reduce((a, b) => a + Number(b.value || 0), 0)
  const disaster = ind.filter(i => i.indicator_name === 'Jumlah Kejadian Bencana').reduce((a, b) => a + Number(b.value || 0), 0)
  const quality = [
    { name: 'Koordinat terverifikasi', v: withCoord },
    { name: 'Kontak resmi terverifikasi', v: verifiedContact },
    { name: 'Info tarif tersedia', v: withCost },
    { name: 'Kemampuan darurat terverifikasi', v: fs.filter(f => f.services.some(s => s.capability_verified)).length },
  ]
  return (
    <>
      <div className="kpis">
        <div className="kpi"><div className="l">Fasilitas darurat terdaftar</div><div className="v">{fs.length}</div><div className="s">{withCoord} dengan koordinat di peta</div></div>
        <div className="kpi"><div className="l">Kecamatan tercakup</div><div className="v">{districts}<span className="muted" style={{ fontSize: 18 }}>/16</span></div><div className="s">berdasarkan lokasi fasilitas</div></div>
        <div className="kpi"><div className="l">Kontak resmi terverifikasi</div><div className="v">{verifiedContact}</div><div className="s">{Math.round((verifiedContact / fs.length) * 100)}% fasilitas</div></div>
        <div className="kpi"><div className="l">Fasilitas dengan info tarif</div><div className="v">{withCost}</div><div className="s">{free} gratis · {paidKnown} berbayar/konfirmasi</div></div>
        <div className="kpi"><div className="l">Kejadian kebakaran 2019–2025</div><div className="v">{num(fire)}</div><div className="s">Damkar, Portal Satu Data</div></div>
        <div className="kpi"><div className="l">Kejadian bencana 2019–2025</div><div className="v">{num(disaster)}</div><div className="s">BPBD, Portal Satu Data</div></div>
        <div className="kpi"><div className="l">Penduduk 2025</div><div className="v">{num(data.areas.reduce((a, b) => a + (b.population || 0), 0))}</div><div className="s">BPS Kota Semarang</div></div>
        <div className="kpi"><div className="l">Sumber data tercatat</div><div className="v">{new Set(data.facilitiesFull.map(f => f.source_url).concat(data.contacts.map(c => c.source_url))).size}</div><div className="s">URL unik yang dirujuk</div></div>
      </div>
      <div className="grid-2">
        <Panel title="Fasilitas per kategori" sub="Jumlah fasilitas di database per jenis layanan.">
          <div className="chart-box"><ResponsiveContainer><BarChart data={byCat} layout="vertical" margin={{ left: 40, right: 30 }}>
            <CartesianGrid horizontal={false} stroke="#eee" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} />
            <Tooltip {...tt} formatter={v => [v, 'fasilitas']} /><Bar dataKey="v" radius={[0, 6, 6, 0]}>{byCat.map(d => <Cell key={d.k} fill={FACILITY_CATEGORIES[d.k].color} />)}<LabelList dataKey="v" position="right" style={{ fontSize: 12, fontWeight: 700 }} /></Bar>
          </BarChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Kualitas data" sub={`Dari ${fs.length} fasilitas — dipakai untuk menentukan seberapa yakin rekomendasi.`}>
          {quality.map(q => (
            <div className="bar-row" key={q.name}><span>{q.name}</span><div className="bar"><i style={{ width: `${(q.v / fs.length) * 100}%` }} /></div><span className="mono" style={{ textAlign: 'right' }}>{q.v} · {Math.round((q.v / fs.length) * 100)}%</span></div>
          ))}
          <div style={{ marginTop: 12 }}><Notice tone="warn">Kemampuan IGD baru terverifikasi untuk sebagian kecil rumah sakit. Sisanya ditandai "belum diverifikasi" dan diberi bobot lebih rendah di rekomendasi.</Notice></div>
        </Panel>
      </div>
    </>
  )
}

function series(ind, name) {
  return ind.filter(i => i.indicator_name === name).sort((a, b) => a.year - b.year)
}

function Incidents({ data }) {
  const ind = data.indicators
  const years = [...new Set(ind.map(i => i.year))].sort()
  const get = (name, y) => { const r = ind.find(i => i.indicator_name === name && i.year === y); return r && r.value != null ? Number(r.value) : null }
  const annual = years.map(y => ({ year: String(y), kebakaran: get('Jumlah Kejadian Kebakaran', y), bencana: get('Jumlah Kejadian Bencana', y) }))
  const response = years.map(y => ({ year: String(y), tepat: get('Jumlah Ketepatan Waktu Tindakan Pemadam Kebakaran (<15 menit)', y), lambat: get('Jumlah Ketidaktepatan Waktu Tindakan Pemadam Kebakaran (>15 menit)', y), rate: get('Persentase Tingkat Waktu Tanggap (Response Time Rate)', y) }))
  const victims = years.map(y => ({ year: String(y), Banjir: get('Jumlah Korban Bencana Banjir', y), Longsor: get('Jumlah Korban Bencana Tanah Longsor', y), 'Puting beliung': get('Jumlah Korban Bencana Angin Puting Beliung', y), 'Kebakaran pemukiman': get('Jumlah Korban Bencana Kebakaran Pemukiman', y) }))
  const other = data.incidents.filter(i => !['kebakaran', 'bencana'].includes(i.incident_category) || i.period_granularity !== 'tahunan')
  const SD = <SourceLink url="https://data.semarangkota.go.id/data/list/13" label="Portal Satu Data Kota Semarang (Damkar & BPBD), 2019–2025" />
  return (
    <>
      <Notice tone="info"><b>Ketersediaan data:</b> data kejadian yang dipublikasikan resmi hanya berupa <b>agregat tahunan tingkat kota</b> (7 tahun). Rincian per bulan, per hari, per jam, dan per kecamatan <b>tidak dipublikasikan</b> — grafik distribusi waktu dan peta panas kejadian tidak dibuat agar tidak menampilkan data buatan. Data tersebut dapat diminta melalui PPID Kota Semarang (Call Center 112, Damkar, BPBD).</Notice>
      <div className="grid-2">
        <Panel title="Tren kejadian per tahun" sub="Kebakaran (Damkar) dan bencana (BPBD), Kota Semarang." source={SD}>
          <div className="chart-box"><ResponsiveContainer><LineChart data={annual} margin={{ right: 20 }}>
            <CartesianGrid stroke="#eee" /><XAxis dataKey="year" /><YAxis /><Tooltip {...tt} formatter={(v, n) => [num(v) + ' kejadian', n]} /><Legend />
            <Line type="monotone" dataKey="kebakaran" name="Kebakaran" stroke={C.red} strokeWidth={2.5} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="bencana" name="Bencana" stroke={C.amber} strokeWidth={2.5} dot={{ r: 4 }} />
          </LineChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Waktu tanggap Damkar" sub="Jumlah penanganan tepat waktu (<15 menit) vs terlambat, dan persentase response time rate." source={SD}>
          <div className="chart-box"><ResponsiveContainer><ComposedChart data={response} margin={{ right: 10 }}>
            <CartesianGrid stroke="#eee" /><XAxis dataKey="year" /><YAxis yAxisId="l" /><YAxis yAxisId="r" orientation="right" domain={[0, 100]} unit="%" />
            <Tooltip {...tt} /><Legend />
            <Bar yAxisId="l" dataKey="tepat" name="< 15 menit" stackId="a" fill={C.teal} />
            <Bar yAxisId="l" dataKey="lambat" name="> 15 menit" stackId="a" fill={C.red} radius={[6, 6, 0, 0]} />
            <Line yAxisId="r" dataKey="rate" name="Response time rate (%)" stroke={C.navy} strokeWidth={2} dot={{ r: 3 }} />
          </ComposedChart></ResponsiveContainer></div>
        </Panel>
      </div>
      <Panel title="Korban bencana menurut jenis" sub="Jiwa terdampak per tahun. Lonjakan 2020 (12.907 total korban) tidak terurai per jenis di sumber." source={SD}>
        <div className="chart-box"><ResponsiveContainer><BarChart data={victims}>
          <CartesianGrid stroke="#eee" /><XAxis dataKey="year" /><YAxis /><Tooltip {...tt} formatter={v => num(v) + ' jiwa'} /><Legend />
          <Bar dataKey="Banjir" stackId="v" fill={C.blue} /><Bar dataKey="Longsor" stackId="v" fill="#8d6e63" /><Bar dataKey="Puting beliung" stackId="v" fill={C.amber} /><Bar dataKey="Kebakaran pemukiman" stackId="v" fill={C.red} radius={[6, 6, 0, 0]} />
        </BarChart></ResponsiveContainer></div>
      </Panel>
      <Panel title="Catatan kejadian lain (periode tidak seragam)" sub="Angka yang dikutip dari dokumen resmi/skripsi/media. Periode berbeda sehingga tidak dijumlahkan atau dibandingkan langsung.">
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Periode</th><th>Kategori</th><th>Uraian</th><th>Jumlah</th><th>Sumber</th><th>Catatan</th></tr></thead>
          <tbody>{other.map(i => <tr key={i.incident_id}><td>{i.period_label}</td><td>{i.incident_category}</td><td>{i.incident_subcategory}</td><td className="mono">{num(i.incident_count)}</td><td><SourceLink url={i.source_url} label={i.data_source} /></td><td className="muted" style={{ maxWidth: 300 }}>{i.notes}</td></tr>)}</tbody>
        </table></div>
      </Panel>
    </>
  )
}

function Choropleth({ rows, areas, metric, facilities, showFacilities }) {
  const vals = rows.map(r => r[metric]).filter(v => v != null)
  const min = Math.min(...vals), max = Math.max(...vals)
  const color = v => {
    if (v == null) return '#ccc'
    const t = max === min ? 0.5 : (v - min) / (max - min)
    const stops = [[230, 247, 245], [15, 181, 163], [11, 20, 38]]
    const [a, b, k] = t < 0.5 ? [stops[0], stops[1], t * 2] : [stops[1], stops[2], (t - 0.5) * 2]
    return `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(',')})`
  }
  const byId = Object.fromEntries(rows.map(r => [r.area_id, r]))
  const geo = { type: 'FeatureCollection', features: areas.filter(a => a.geom).map(a => ({ type: 'Feature', properties: { id: a.area_id }, geometry: a.geom })) }
  return (
    <div className="mini-map">
      <MapContainer center={SEMARANG_CENTER} zoom={11} scrollWheelZoom={false} style={{ height: 460 }}>
        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png" attribution="© OpenStreetMap contributors © CARTO" subdomains="abcd" />
        <GeoJSON key={metric} data={geo} style={f => ({ fillColor: color(byId[f.properties.id]?.[metric]), fillOpacity: 0.78, color: '#fff', weight: 1.5 })}
          onEachFeature={(f, l) => { const r = byId[f.properties.id]; if (r) l.bindTooltip(`<b>${r.name}</b><br/>${metricLabel[metric]}: ${fmtMetric(metric, r[metric])}`, { sticky: true }) }} />
        {showFacilities && facilities.filter(f => f.lat != null).map(f => (
          <CircleMarker key={f.facility_id} center={[f.lat, f.lon]} radius={3.5} pathOptions={{ color: '#fff', weight: 1, fillColor: FACILITY_CATEGORIES[f.facility_category].color, fillOpacity: 1 }}>
            <LTooltip>{f.facility_name}</LTooltip>
          </CircleMarker>
        ))}
      </MapContainer>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 12 }} className="muted">
        <span className="mono">{fmtMetric(metric, min)}</span><div style={{ flex: 1, height: 8, borderRadius: 99, background: 'linear-gradient(90deg, rgb(230,247,245), rgb(15,181,163), rgb(11,20,38))' }} /><span className="mono">{fmtMetric(metric, max)}</span>
      </div>
    </div>
  )
}
const metricLabel = { density: 'Kepadatan (jiwa/km²)', healthPer100k: 'RS + puskesmas per 100 rb penduduk', nearRS: 'Jarak ke RS terdekat (km)', total: 'Jumlah fasilitas terdata', priority: 'Indeks prioritas' }
const fmtMetric = (m, v) => (v == null ? '—' : m === 'nearRS' ? v.toFixed(1) + ' km' : m === 'priority' ? v.toFixed(2) : m === 'healthPer100k' ? v.toFixed(1) : num(Math.round(v)))

function Geo({ data }) {
  const rows = useMemo(() => areaSummary(data.areas, data.facilitiesFull), [data])
  const [metric, setMetric] = useState('density')
  const [showF, setShowF] = useState(true)
  const sorted = [...rows].sort((a, b) => b.total - a.total)
  const bps = <SourceLink url={data.sources.find(s => s.publisher === 'BPS Kota Semarang')?.url} label="BPS Kota Semarang 2025" />
  return (
    <>
      <Panel title="Peta tematik kecamatan" sub="Pilih indikator. Titik = fasilitas terdata (berkoordinat). Batas wilayah dari OpenStreetMap.">
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {Object.keys(metricLabel).map(m => <button key={m} className={`btn sm ${metric === m ? 'dark' : ''}`} onClick={() => setMetric(m)}>{metricLabel[m]}</button>)}
          <label style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center', fontSize: 13 }}><input type="checkbox" checked={showF} onChange={e => setShowF(e.target.checked)} />Tampilkan fasilitas</label>
        </div>
        <Choropleth rows={rows} areas={data.areas} metric={metric} facilities={data.facilitiesFull} showFacilities={showF} />
      </Panel>
      <div className="grid-2">
        <Panel title="Fasilitas per kecamatan" sub="Komposisi fasilitas yang terdata di setiap kecamatan.">
          <div style={{ height: 460 }}><ResponsiveContainer><BarChart data={sorted} layout="vertical" margin={{ left: 30 }}>
            <CartesianGrid horizontal={false} stroke="#eee" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} /><Tooltip {...tt} /><Legend />
            <Bar dataKey="rs" name="Rumah sakit" stackId="a" fill={C.red} /><Bar dataKey="puskesmas" name="Puskesmas" stackId="a" fill={C.teal} /><Bar dataKey="polisi" name="Kepolisian" stackId="a" fill={C.blue} /><Bar dataKey="damkar" name="Damkar" stackId="a" fill="#f76b15" radius={[0, 6, 6, 0]} />
          </BarChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Kepadatan penduduk vs fasilitas kesehatan" sub="Tiap titik = kecamatan. Ukuran titik = jumlah penduduk." source={bps}>
          <div style={{ height: 460 }}><ResponsiveContainer><ScatterChart margin={{ right: 20, bottom: 20 }}>
            <CartesianGrid stroke="#eee" /><XAxis type="number" dataKey="density" name="Kepadatan" unit=" /km²" tick={{ fontSize: 11 }} label={{ value: 'Kepadatan (jiwa/km²)', position: 'insideBottom', offset: -10, fontSize: 12 }} />
            <YAxis type="number" dataKey="healthPer100k" name="Faskes per 100 rb" tick={{ fontSize: 11 }} label={{ value: 'RS+puskesmas / 100 rb', angle: -90, position: 'insideLeft', fontSize: 12 }} />
            <ZAxis type="number" dataKey="population" range={[60, 500]} />
            <Tooltip {...tt} formatter={(v, n) => [typeof v === 'number' ? v.toFixed(1) : v, n]} labelFormatter={() => ''} content={({ payload }) => payload?.[0] ? <div className="card" style={{ padding: 10, fontSize: 12.5 }}><b>{payload[0].payload.name}</b><br />Kepadatan {num(Math.round(payload[0].payload.density))}/km²<br />{payload[0].payload.health} faskes · {payload[0].payload.healthPer100k?.toFixed(1)} per 100 rb</div> : null} />
            <Scatter data={rows} fill={C.teal} fillOpacity={0.7} stroke={C.navy} />
          </ScatterChart></ResponsiveContainer></div>
        </Panel>
      </div>
      <Panel title="Tabel cakupan per kecamatan" sub="Jarak dihitung dari titik tengah (centroid) kecamatan ke fasilitas berkoordinat terdekat — indikator kasar, bukan waktu tempuh.">
        <div className="table-wrap"><table className="table">
          <thead><tr><th>Kecamatan</th><th>Penduduk</th><th>Kepadatan</th><th>RS</th><th>Puskesmas</th><th>Polisi</th><th>Damkar</th><th>RS terdekat</th><th>RS ber-IGD terverifikasi</th><th>Damkar terdekat</th></tr></thead>
          <tbody>{[...rows].sort((a, b) => b.population - a.population).map(r => (
            <tr key={r.area_id}><td style={{ fontWeight: 600 }}>{r.name}</td><td className="mono">{num(r.population)}</td><td className="mono">{num(Math.round(r.density))}</td><td className="mono">{r.rs}</td><td className="mono">{r.puskesmas}</td><td className="mono">{r.polisi}</td><td className="mono">{r.damkar}</td>
              <td className="mono">{r.nearRS?.toFixed(1)} km</td><td className="mono">{r.nearIGD?.toFixed(1)} km</td><td className="mono">{r.nearDamkar?.toFixed(1)} km</td></tr>
          ))}</tbody>
        </table></div>
        <div style={{ marginTop: 12 }}><Notice tone="warn"><b>Bedakan kekurangan layanan dengan kekurangan data.</b> Angka 0 berarti tidak ada fasilitas <i>terdata dengan lokasi</i> di kecamatan tersebut, bukan pasti tidak ada layanan. {data.facilitiesFull.filter(f => f.lat == null).length} fasilitas belum memiliki koordinat terverifikasi, dan klinik swasta, pos ambulans, serta pos polisi kecil belum dimasukkan.</Notice></div>
      </Panel>
    </>
  )
}

function Costs({ data }) {
  const fs = data.facilitiesFull
  const costs = data.costs
  const byType = Object.entries(costs.reduce((m, c) => ((m[c.pricing_type] = (m[c.pricing_type] || 0) + 1), m), {})).map(([k, v]) => ({ k, name: PRICING[k].label, v }))
  const verified = costs.filter(c => c.verification_status === 'terverifikasi').length
  const byCat = Object.keys(FACILITY_CATEGORIES).map(k => {
    const list = fs.filter(f => f.facility_category === k)
    return { name: FACILITY_CATEGORIES[k].label, Gratis: list.filter(f => f.costs.some(c => c.pricing_type === 'gratis')).length, 'Berbayar / konfirmasi': list.filter(f => f.costs.length && !f.costs.some(c => c.pricing_type === 'gratis')).length, 'Belum dipublikasikan': list.filter(f => !f.costs.length).length }
  }).filter(r => r.Gratis + r['Berbayar / konfirmasi'] + r['Belum dipublikasikan'] > 0)
  const colors = { gratis: C.green, tarif_tetap: C.blue, tarif_per_jarak: C.blue, tarif_kondisi: C.blue, konfirmasi_penyedia: C.amber, belum_dipublikasikan: C.grey }
  const nominal = costs.filter(c => c.base_price != null || c.price_per_km != null)
  return (
    <>
      <div className="kpis">
        <div className="kpi"><div className="l">Entri tarif di database</div><div className="v">{costs.length}</div><div className="s">dari {new Set(costs.map(c => c.facility_id)).size} fasilitas</div></div>
        <div className="kpi"><div className="l">Info biaya terverifikasi</div><div className="v">{Math.round((verified / costs.length) * 100)}%</div><div className="s">{verified} dari {costs.length} entri</div></div>
        <div className="kpi"><div className="l">Layanan gratis</div><div className="v">{costs.filter(c => c.pricing_type === 'gratis').length}</div><div className="s">112, Ambulan Hebat, Damkar</div></div>
        <div className="kpi"><div className="l">Fasilitas tanpa info tarif</div><div className="v">{fs.filter(f => !f.costs.length).length}</div><div className="s">tarif belum dipublikasikan</div></div>
      </div>
      <div className="grid-2">
        <Panel title="Distribusi jenis tarif" sub="Berdasarkan entri layanan di tabel service_costs.">
          <div className="chart-box"><ResponsiveContainer><PieChart>
            <Pie data={byType} dataKey="v" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={2} label={({ name, v }) => `${name} (${v})`} labelLine={false} style={{ fontSize: 11 }}>{byType.map(d => <Cell key={d.k} fill={colors[d.k]} />)}</Pie>
            <Tooltip {...tt} />
          </PieChart></ResponsiveContainer></div>
        </Panel>
        <Panel title="Status biaya per jenis fasilitas" sub="Berapa fasilitas yang gratis, berbayar, atau belum mempublikasikan tarif.">
          <div className="chart-box"><ResponsiveContainer><BarChart data={byCat} layout="vertical" margin={{ left: 40 }}>
            <CartesianGrid horizontal={false} stroke="#eee" /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12 }} /><Tooltip {...tt} /><Legend />
            <Bar dataKey="Gratis" stackId="a" fill={C.green} /><Bar dataKey="Berbayar / konfirmasi" stackId="a" fill={C.amber} /><Bar dataKey="Belum dipublikasikan" stackId="a" fill={C.grey} radius={[0, 6, 6, 0]} />
          </BarChart></ResponsiveContainer></div>
        </Panel>
      </div>
      <Panel title="Perbandingan tarif nominal antar fasilitas" sub="Grafik perbandingan harga hanya bisa dibuat untuk tarif yang nominalnya dipublikasikan.">
        {nominal.length === 0
          ? <Notice tone="warn">Belum ada satu pun rumah sakit di Kota Semarang yang tarif ambulansnya ditemukan dalam dokumen resmi terkini. Dokumen yang ada (PMK 105 & 156 Tahun 2014) sudah usang, dan tarif terkini RSUP Kariadi diatur keputusan direktur yang tidak dipublikasikan. Karena itu grafik perbandingan harga <b>tidak ditampilkan</b> — admin dapat menambahkan tarif setelah dikonfirmasi ke penyedia.</Notice>
          : <div className="chart-box"><ResponsiveContainer><BarChart data={nominal.map(c => ({ name: fs.find(f => f.facility_id === c.facility_id)?.facility_name, dasar: Number(c.base_price || 0), perkm: Number(c.price_per_km || 0) }))}><XAxis dataKey="name" /><YAxis /><Tooltip formatter={v => rupiah(v)} /><Bar dataKey="dasar" fill={C.blue} /><Bar dataKey="perkm" fill={C.amber} /></BarChart></ResponsiveContainer></div>}
      </Panel>
    </>
  )
}

function FourAnalytics({ data }) {
  const rows = useMemo(() => areaSummary(data.areas, data.facilitiesFull), [data])
  const r1 = pearson(rows.map(r => r.density), rows.map(r => r.healthPer100k || 0))
  const ind = data.indicators
  const fire = series(ind, 'Jumlah Kejadian Kebakaran'), rate = series(ind, 'Persentase Tingkat Waktu Tanggap (Response Time Rate)')
  const r2 = pearson(fire.map(f => Number(f.value)), rate.map(f => Number(f.value)))
  const prio = [...rows].sort((a, b) => b.priority - a.priority)
  const top = [...rows].sort((a, b) => b.total - a.total)[0]
  const fewest = [...rows].sort((a, b) => (a.healthPer100k ?? 0) - (b.healthPer100k ?? 0))[0]
  const fireYears = fire.length
  const strength = r => (r == null ? 'tidak dapat dihitung' : Math.abs(r) < 0.3 ? 'lemah' : Math.abs(r) < 0.6 ? 'sedang' : 'kuat')
  const modes = [
    { k: 'Deskriptif', q: 'Apa yang terjadi?', icon: Info, body: (
      <>
        <p className="insight">Database memuat <b>{data.facilitiesFull.length} fasilitas</b> di 8 jenis layanan; <b>{top.name}</b> memiliki fasilitas terdata terbanyak ({top.total}).</p>
        <p className="insight">Kebakaran tercatat <b>{num(fire.at(-1)?.value)}</b> kejadian pada {fire.at(-1)?.year}, turun dari puncak <b>{num(Math.max(...fire.map(f => +f.value)))}</b> ({fire.find(f => +f.value === Math.max(...fire.map(x => +x.value)))?.year}). Bencana tertinggi terjadi pada 2024 (503 kejadian).</p>
        <p className="insight">Layanan gratis yang terverifikasi: Call Center 112, Ambulan Hebat (gawat darurat), dan pemadaman kebakaran. Tarif ambulans rumah sakit belum ada yang dipublikasikan secara resmi.</p>
      </>) },
    { k: 'Diagnostik', q: 'Mengapa terjadi?', icon: SearchIcon, body: (
      <>
        <p className="insight">Korelasi kepadatan penduduk dengan jumlah RS+puskesmas per 100 ribu penduduk antar kecamatan: <b className="mono">r = {r1?.toFixed(2)}</b> ({strength(r1)}, n = {rows.length}). {r1 == null ? '' : r1 > 0.3 ? 'Kecamatan yang lebih padat cenderung memiliki lebih banyak fasilitas kesehatan per kapita. ' : r1 < -0.3 ? 'Kecamatan yang lebih padat justru cenderung memiliki lebih sedikit fasilitas kesehatan per kapita. ' : 'Tidak terlihat pola yang jelas antara kepadatan dan fasilitas per kapita. '}Rasio terendah ada di {fewest.name} ({fewest.healthPer100k?.toFixed(1)} per 100 rb).</p>
        <p className="insight">Korelasi jumlah kebakaran dengan persentase waktu tanggap Damkar 2019–2025: <b className="mono">r = {r2?.toFixed(2)}</b> ({strength(r2)}, n = {fireYears}). Pada 2019, kebakaran terbanyak (567) bersamaan dengan waktu tanggap terendah (51%).</p>
        <Notice tone="warn">Korelasi bukan sebab-akibat. Sampel sangat kecil (16 kecamatan; 7 tahun), dan jumlah fasilitas bergantung pada kelengkapan data, bukan hanya kondisi riil.</Notice>
      </>) },
    { k: 'Prediktif', q: 'Apa yang mungkin terjadi?', icon: LineIcon, body: (
      <>
        <Notice tone="danger"><b>Prediksi tidak ditampilkan.</b> Data kejadian yang tersedia hanya {fireYears} titik tahunan per jenis (2019–2025), jauh di bawah ambang minimum 24 periode untuk peramalan deret waktu yang dapat dievaluasi (training/testing). Menampilkan angka prediksi dari data ini akan menyesatkan.</Notice>
        <div className="card" style={{ padding: 14, marginTop: 10, fontSize: 13.5 }}>
          <b>Yang dibutuhkan agar fitur prediksi aktif:</b>
          <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
            <li>Rekap bulanan Call Center 112 per kategori dan per kecamatan, minimal 24 bulan (diminta lewat PPID Kota Semarang / Diskominfo).</li>
            <li>Rekap bulanan kejadian kebakaran Damkar dan kejadian bencana BPBD per kecamatan.</li>
            <li>Rencana metode setelah data tersedia: baseline seasonal-naive, lalu SARIMA/ETS; evaluasi MAPE pada 6 bulan terakhir sebagai data uji.</li>
          </ul>
          <p className="muted" style={{ margin: '8px 0 0' }}>Admin dapat mengimpor data bulanan melalui menu Admin → Import CSV; modul ini akan memakai tabel emergency_incidents dengan granularitas bulanan.</p>
        </div>
      </>) },
    { k: 'Preskriptif', q: 'Apa yang sebaiknya dilakukan?', icon: Target, body: (
      <>
        <p className="insight"><b>Untuk warga:</b> fitur Cari Bantuan mengurutkan fasilitas dengan skor transparan (55% kesesuaian layanan, 30% jarak, 15% kelengkapan data).</p>
        <p className="insight"><b>Untuk pemerintah:</b> indeks prioritas peningkatan cakupan layanan kesehatan darurat per kecamatan = 0,40·z(penduduk) + 0,35·z(jarak centroid ke RS terdekat) − 0,25·z(faskes per 100 rb).</p>
        <div className="table-wrap"><table className="table">
          <thead><tr><th>#</th><th>Kecamatan</th><th>Indeks</th><th>Penduduk</th><th>RS terdekat</th><th>Faskes / 100 rb</th><th>Faktor dominan</th></tr></thead>
          <tbody>{prio.slice(0, 8).map((r, i) => {
            const f = Object.entries({ 'Penduduk besar': r._z.pop * 0.4, 'Jauh dari RS': r._z.dist * 0.35, 'Faskes per kapita rendah': -r._z.health * 0.25 }).sort((a, b) => b[1] - a[1])[0][0]
            return <tr key={r.area_id}><td className="mono">{i + 1}</td><td style={{ fontWeight: 600 }}>{r.name}</td><td className="mono">{r.priority.toFixed(2)}</td><td className="mono">{num(r.population)}</td><td className="mono">{r.nearRS?.toFixed(1)} km</td><td className="mono">{r.healthPer100k?.toFixed(1)}</td><td>{f}</td></tr>
          })}</tbody>
        </table></div>
        <Notice tone="info">Indeks ini adalah alat bantu diskusi, bukan keputusan final: belum memperhitungkan waktu tempuh, kapasitas RS, klinik swasta, dan data kejadian per kecamatan (belum dipublikasikan).</Notice>
      </>) },
  ]
  return modes.map(m => (
    <div className="amode" key={m.k}>
      <div className="amode-badge"><m.icon size={20} color="#0fb5a3" /><div className="q">{m.k}</div><p>{m.q}</p></div>
      <div className="card panel">{m.body}</div>
    </div>
  ))
}
