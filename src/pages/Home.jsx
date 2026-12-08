import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, LocateFixed, MapPin, ArrowRight, Loader2, Phone, X } from 'lucide-react'
import { useData } from '../lib/data'
import { EMERGENCY_CATEGORIES, CAT_BY_ID, FACILITY_CATEGORIES, PRICING, SEMARANG_BOUNDS } from '../lib/constants'
import { recommend, WEIGHTS, MAX_KM } from '../lib/recommend'
import { findArea, formatKm } from '../lib/geo'
import EmergencyMap from '../components/EmergencyMap'
import FacilityDrawer from '../components/FacilityDrawer'
import { ContactActions, CostChip, VerifyChip, Notice, SourceLink } from '../components/bits'

function useGeocode(query) {
  const [res, setRes] = useState([])
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!query || query.length < 3) { setRes([]); return }
    const ctrl = new AbortController()
    const t = setTimeout(async () => {
      setBusy(true)
      try {
        const [[s, w], [n, e]] = SEMARANG_BOUNDS
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&countrycodes=id&bounded=1&viewbox=${w},${n},${e},${s}&q=${encodeURIComponent(query)}`
        const r = await fetch(url, { signal: ctrl.signal, headers: { 'Accept-Language': 'id' } })
        setRes(await r.json())
      } catch { /* abort */ }
      setBusy(false)
    }, 450)
    return () => { clearTimeout(t); ctrl.abort() }
  }, [query])
  return { res, busy }
}

export default function Home() {
  const data = useData()
  const [category, setCategory] = useState('medis')
  const [origin, setOrigin] = useState(null)
  const [originLabel, setOriginLabel] = useState('')
  const [query, setQuery] = useState('')
  const [showSuggest, setShowSuggest] = useState(false)
  const [sort, setSort] = useState('skor')
  const [selected, setSelected] = useState(null)
  const [drawer, setDrawer] = useState(null)
  const [focus, setFocus] = useState(null)
  const [geoErr, setGeoErr] = useState('')
  const [locating, setLocating] = useState(false)
  const resultsRef = useRef(null)
  const { res, busy } = useGeocode(showSuggest ? query : '')

  const facilities = useMemo(() => data.facilitiesFull || [], [data.facilitiesFull])
  const areas = useMemo(() => data.areas || [], [data.areas])
  const results = useMemo(() => recommend(facilities, category, origin, { sort }), [facilities, category, origin, sort])
  const area = origin ? findArea(origin[0], origin[1], areas) : null
  const outside = origin && areas.length && !area

  const pick = (pt, label) => {
    setOrigin(pt); setOriginLabel(label || `Titik di peta (${pt[0].toFixed(4)}, ${pt[1].toFixed(4)})`); setFocus(pt); setSelected(null)
  }
  const useMyLocation = () => {
    setGeoErr('')
    if (!navigator.geolocation) { setGeoErr('Browser tidak mendukung lokasi.'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      p => { setLocating(false); pick([p.coords.latitude, p.coords.longitude], `Lokasi saya (akurasi ±${Math.round(p.coords.accuracy)} m)`) },
      e => { setLocating(false); setGeoErr(e.code === 1 ? 'Izin lokasi ditolak. Ketik alamat atau klik peta.' : 'Lokasi tidak dapat ditentukan. Ketik alamat atau klik peta.') },
      { enableHighAccuracy: true, timeout: 12000 },
    )
  }
  const cat = CAT_BY_ID[category]
  const top = results.slice(0, 12)
  const selFacility = facilities.find(f => f.facility_id === drawer)

  return (
    <>
      <section className="finder">
        <div className="finder-grid">
          <div className="finder-panel">
            <div>
              <div className="eyebrow">Kota Semarang · Informasi layanan darurat</div>
              <h1>Find the Right Emergency Assistance, Faster.</h1>
              <p className="lede">Temukan layanan darurat yang relevan berdasarkan lokasi dan jenis kejadian di Kota Semarang — lengkap dengan kontak resmi, jarak, dan informasi biaya.</p>
            </div>

            <a className="alert-112" href="tel:112">
              <Phone size={20} color="#fff" />
              <div><strong>Nyawa terancam? Telepon 112 sekarang.</strong><br />Gratis, 24 jam, juga untuk memanggil Ambulan Hebat.</div>
              <span className="num">112</span>
            </a>

            <div>
              <div className="step-label"><b>1</b>Jenis kejadian</div>
              <div className="cat-grid" style={{ marginTop: 10 }} role="radiogroup">
                {EMERGENCY_CATEGORIES.map(c => (
                  <button key={c.id} role="radio" aria-checked={category === c.id} className={`cat-btn ${category === c.id ? 'active' : ''}`} onClick={() => { setCategory(c.id); setSelected(null) }} title={c.hint}>
                    <c.icon />{c.short}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: 12.5, color: '#8fa1c4', marginTop: 8 }}>{cat.label}: {cat.hint}</div>
            </div>

            <div>
              <div className="step-label"><b>2</b>Lokasi kejadian</div>
              <div className="loc-box" style={{ marginTop: 10 }}>
                <Search size={17} className="icon" />
                <input className="loc-input" placeholder="Cari alamat, jalan, atau tempat di Semarang" value={query}
                  onChange={e => { setQuery(e.target.value); setShowSuggest(true) }} onFocus={() => setShowSuggest(true)} />
                {busy && <Loader2 size={16} className="icon" style={{ left: 'auto', right: 12, animation: 'spin 1s linear infinite' }} />}
                {showSuggest && res.length > 0 && (
                  <div className="suggest">
                    {res.map(r => (
                      <button key={r.place_id} onClick={() => { pick([+r.lat, +r.lon], r.display_name.split(',').slice(0, 3).join(',')); setQuery(r.display_name.split(',')[0]); setShowSuggest(false) }}>
                        <MapPin size={13} style={{ verticalAlign: -2, marginRight: 6 }} />{r.display_name.split(',').slice(0, 4).join(',')}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="loc-actions">
                <button className="btn sm" onClick={useMyLocation} disabled={locating}>{locating ? <Loader2 size={14} /> : <LocateFixed size={14} />}Gunakan lokasi saya</button>
                {origin && <button className="btn sm" onClick={() => { setOrigin(null); setOriginLabel(''); setQuery('') }}><X size={14} />Hapus lokasi</button>}
              </div>
              {geoErr && <div className="loc-current" style={{ color: '#ffb4b6' }}>{geoErr}</div>}
              {origin && <div className="loc-current"><MapPin size={14} style={{ marginTop: 2 }} /><span><b>{originLabel}</b>{area && <> · Kec. {area.kecamatan_name}</>}</span></div>}
              {outside && <div className="loc-current" style={{ color: '#ffd28a' }}>Titik berada di luar batas Kota Semarang — data fasilitas hanya mencakup Kota Semarang.</div>}
              {!origin && <div className="loc-current">Atau klik langsung di peta.</div>}
            </div>

            <button className="cta" onClick={() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              Lihat {results.length} layanan {cat.short.toLowerCase()} {origin ? 'terdekat & paling sesuai' : 'yang relevan'} <ArrowRight size={17} />
            </button>

            <div className="results" ref={resultsRef}>
              <div className="results-head">
                <div className="step-label"><b>3</b>Rekomendasi</div>
                <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Urutkan">
                  <option value="skor">Paling sesuai</option>
                  <option value="jarak">Terdekat</option>
                  <option value="layanan">Jenis layanan</option>
                  <option value="gratis">Gratis dulu</option>
                </select>
              </div>
              {data.loading && [0, 1, 2].map(i => <div key={i} className="skeleton" style={{ height: 120, opacity: .15 }} />)}
              {data.error && <Notice tone="danger">Gagal memuat data: {data.error}. <button className="btn sm" onClick={data.reload}>Coba lagi</button></Notice>}
              {!data.loading && !origin && <div style={{ fontSize: 12.5, color: '#8fa1c4' }}>Tentukan lokasi agar urutan memperhitungkan jarak.</div>}
              {!data.loading && top.length === 0 && <div className="empty">Belum ada fasilitas terdata untuk kategori ini. Hubungi 112.</div>}
              {top.map((r, i) => {
                const f = r.facility
                const fc = FACILITY_CATEGORIES[f.facility_category]
                return (
                  <article key={f.facility_id} className={`fcard ${selected === f.facility_id ? 'sel' : ''}`}
                    onClick={() => { setSelected(f.facility_id); if (f.lat != null) setFocus([f.lat, f.lon]) }}>
                    <div className="fcard-top">
                      <span className={`rank ${i === 0 ? 'first' : ''}`}>{i + 1}</span>
                      <div style={{ minWidth: 0 }}>
                        <h3>{f.facility_name}</h3>
                        <div className="meta"><span style={{ color: fc.color, fontWeight: 700 }}>●</span> {fc.label}{f.district && ` · ${f.district}`}</div>
                      </div>
                      <div className="dist">
                        <b>{r.distanceKm != null ? formatKm(r.distanceKm) : r.cityWide ? 'Kota' : '—'}</b>
                        <small>{r.distanceKm != null ? 'garis lurus' : r.cityWide ? 'seluruh kota' : 'tanpa koordinat'}</small>
                      </div>
                    </div>
                    <div className="cap">{r.service.capability_note}</div>
                    <div className="facts">
                      <VerifyChip status={f.verification_status} />
                      <CostChip facility={f} dark />
                      {f.operating_hours && <span className="chip dark">{f.operating_hours}</span>}
                      {!r.service.capability_verified && <span className="chip dark">Kemampuan belum diverifikasi</span>}
                    </div>
                    <div>
                      <div className="scorebar" title={`Skor ${r.score.toFixed(0)}/100`}>
                        <i style={{ width: `${WEIGHTS.relevance * r.parts.relevance * 100}%`, background: '#0fb5a3' }} />
                        <i style={{ width: `${WEIGHTS.distance * r.parts.distance * 100}%`, background: '#3e63dd' }} />
                        <i style={{ width: `${WEIGHTS.quality * r.parts.quality * 100}%`, background: '#f5a524' }} />
                      </div>
                      <div className="why" style={{ marginTop: 6 }}>
                        <span style={{ '--c': '#0fb5a3' }}>Kesesuaian {Math.round(r.parts.relevance * 100)}%</span>
                        <span style={{ '--c': '#3e63dd' }}>Kedekatan {Math.round(r.parts.distance * 100)}%</span>
                        <span style={{ '--c': '#f5a524' }}>Data {Math.round(r.parts.quality * 100)}%</span>
                        <span className="mono" style={{ marginLeft: 'auto' }}>{r.score.toFixed(0)}/100</span>
                      </div>
                    </div>
                    <ContactActions facility={f} origin={origin} compact />
                    <button className="btn sm ghost" style={{ color: '#9fb0cf', justifySelf: 'start', padding: 0 }} onClick={e => { e.stopPropagation(); setDrawer(f.facility_id) }}>Detail, kontak lengkap & sumber →</button>
                  </article>
                )
              })}
              {results.length > top.length && <div style={{ fontSize: 12.5, color: '#8fa1c4', textAlign: 'center' }}>Menampilkan 12 teratas dari {results.length} fasilitas relevan.</div>}
            </div>
          </div>
          <EmergencyMap facilities={facilities} areas={areas} origin={origin} onPickOrigin={pt => pick(pt)}
            highlightIds={results.map(r => r.facility.facility_id)} selected={selected}
            onSelect={id => { setSelected(id); setDrawer(id) }} focus={focus} />
        </div>
      </section>

      <CostSection facilities={facilities} />
      <MethodSection />
      {selFacility && <FacilityDrawer facility={selFacility} origin={origin} onClose={() => setDrawer(null)} />}
    </>
  )
}

function CostSection({ facilities }) {
  const [filter, setFilter] = useState('semua')
  const rows = facilities.flatMap(f => f.costs.map(c => ({ ...c, f })))
  const counts = rows.reduce((m, r) => ((m[r.pricing_type] = (m[r.pricing_type] || 0) + 1), m), {})
  const shown = rows.filter(r => filter === 'semua' || r.pricing_type === filter)
  const noCost = facilities.filter(f => f.costs.length === 0).length
  return (
    <section className="band">
      <div className="container">
        <div className="band-head">
          <div>
            <div className="eyebrow">Transparansi biaya</div>
            <h2 className="section-title">Berapa biaya layanan darurat?</h2>
            <p>Hanya tarif yang ditemukan di dokumen resmi yang ditampilkan. Biaya ambulans tidak sama dengan biaya pengobatan, obat, tindakan medis, atau administrasi rumah sakit. {noCost} fasilitas belum mempublikasikan tarif — hubungi penyedia untuk konfirmasi.</p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className={`btn sm ${filter === 'semua' ? 'dark' : ''}`} onClick={() => setFilter('semua')}>Semua ({rows.length})</button>
            {Object.entries(counts).map(([k, v]) => <button key={k} className={`btn sm ${filter === k ? 'dark' : ''}`} onClick={() => setFilter(k)}>{PRICING[k].label} ({v})</button>)}
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Layanan</th><th>Penyedia</th><th>Jenis tarif</th><th>Tarif</th><th>Ketentuan</th><th>Status</th><th>Sumber</th></tr></thead>
            <tbody>
              {shown.map(r => (
                <tr key={r.cost_id}>
                  <td style={{ fontWeight: 600 }}>{r.service_type}</td>
                  <td>{r.f.facility_name}</td>
                  <td><span className={`chip ${PRICING[r.pricing_type].tone}`}>{PRICING[r.pricing_type].label}</span></td>
                  <td className="price">{r.pricing_type === 'gratis' ? 'Rp 0' : r.base_price != null ? `Rp ${Number(r.base_price).toLocaleString('id-ID')}` : <span className="muted" style={{ fontFamily: 'var(--font)', fontWeight: 400 }}>Belum dipublikasikan</span>}</td>
                  <td style={{ maxWidth: 380 }}>{r.free_service_eligibility || r.service_conditions || r.cost_description}</td>
                  <td><VerifyChip status={r.verification_status} /></td>
                  <td><SourceLink url={r.source_url} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

function MethodSection() {
  return (
    <section className="band">
      <div className="container">
        <div className="band-head">
          <div>
            <div className="eyebrow">Cara kerja rekomendasi</div>
            <h2 className="section-title">Transparan: kenapa fasilitas ini muncul di atas?</h2>
            <p>Urutan tidak hanya berdasarkan jarak. Kesesuaian layanan dengan jenis kejadian adalah faktor terbesar.</p>
          </div>
        </div>
        <div className="grid-3">
          <div className="card how"><div className="n">{Math.round(WEIGHTS.relevance * 100)}% · Kesesuaian layanan</div><h4>Apakah fasilitas menangani kejadian ini?</h4><p>Relevansi 3 = layanan utama (mis. Damkar untuk kebakaran, RS dengan IGD terverifikasi untuk medis), 2 = pendukung, 1 = terbatas (mis. puskesmas non-perawatan). Kemampuan yang belum diverifikasi dari sumber resmi diberi bobot 85%.</p></div>
          <div className="card how"><div className="n">{Math.round(WEIGHTS.distance * 100)}% · Kedekatan</div><h4>Seberapa dekat dari lokasi kejadian?</h4><p>Jarak garis lurus (haversine) dari titik kejadian ke koordinat fasilitas (OpenStreetMap). Skor turun linear hingga 0 pada {MAX_KM} km. Waktu tempuh aktual bisa berbeda — gunakan tombol Rute untuk Google Maps.</p></div>
          <div className="card how"><div className="n">{Math.round(WEIGHTS.quality * 100)}% · Kelengkapan data</div><h4>Bisakah langsung dihubungi?</h4><p>Ada nomor resmi (40%), jalur darurat khusus (20%), koordinat terverifikasi (20%), dan info tarif (20%). Fasilitas tanpa koordinat tidak tampil di peta tetapi tetap bisa direkomendasikan bila berlaku untuk seluruh kota.</p></div>
        </div>
        <div style={{ marginTop: 16 }}><Notice tone="info"><b>Batasan:</b> SiagaSemarang bukan sistem dispatch dan tidak mengetahui ketersediaan unit atau tempat tidur secara real-time. Selalu konfirmasi lewat telepon, dan gunakan 112 untuk kondisi yang mengancam nyawa.</Notice></div>
      </div>
    </section>
  )
}
