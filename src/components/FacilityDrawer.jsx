import { X, Phone, MessageCircle, Navigation, MapPin } from 'lucide-react'
import { CAT_BY_ID, FACILITY_CATEGORIES, PRICING } from '../lib/constants'
import { directionsUrl, formatKm, haversineKm, prettyPhone } from '../lib/geo'
import { CostChip, SourceLink, VerifyChip, rupiah, Notice } from './bits'

export default function FacilityDrawer({ facility: f, origin, onClose }) {
  if (!f) return null
  const fc = FACILITY_CATEGORIES[f.facility_category]
  const dist = origin && f.lat != null ? haversineKm(origin, [f.lat, f.lon]) : null
  return (
    <>
      <div className="drawer-bg" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-label={f.facility_name}>
        <div className="drawer-head">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="chip dark" style={{ color: fc.color }}>{fc.label}</span>
            <button className="btn sm dark" onClick={onClose} aria-label="Tutup"><X size={15} /></button>
          </div>
          <h2>{f.facility_name}</h2>
          <div style={{ color: '#9fb0cf', fontSize: 13 }}>{f.alias_name && <>{f.alias_name} · </>}{f.facility_type}{f.hospital_class && <> · Kelas {f.hospital_class}</>}</div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
            <VerifyChip status={f.verification_status} /><CostChip facility={f} />
            {dist != null && <span className="chip dark mono">{formatKm(dist)} dari lokasi</span>}
          </div>
        </div>
        <div className="drawer-body">
          <div className="dsec">
            <h4>Kontak resmi</h4>
            {f.contacts.length === 0 && <Notice tone="warn">Belum ada nomor resmi yang terverifikasi untuk fasilitas ini. Dalam keadaan darurat, hubungi <a href="tel:112"><b>112</b></a>.</Notice>}
            {f.contacts.map(c => (
              <div className="contact-row" key={c.contact_id}>
                <div>
                  <div className="mono" style={{ fontWeight: 600 }}>{prettyPhone(c.phone_number || c.whatsapp_number)}</div>
                  <div className="muted" style={{ fontSize: 12.5 }}>{c.contact_purpose}</div>
                  <div style={{ marginTop: 3, display: 'flex', gap: 6, alignItems: 'center' }}><VerifyChip status={c.verification_status} /><SourceLink url={c.source_url} /></div>
                </div>
                {c.phone_number
                  ? <a className="btn sm primary" href={`tel:${c.phone_number}`}><Phone size={14} />Telepon</a>
                  : <a className="btn sm" style={{ background: '#1f8f4e', color: '#fff', borderColor: '#1f8f4e' }} href={`https://wa.me/${c.whatsapp_number}`} target="_blank" rel="noreferrer"><MessageCircle size={14} />WA</a>}
              </div>
            ))}
          </div>

          <div className="dsec">
            <h4>Kemampuan layanan</h4>
            <div style={{ display: 'grid', gap: 6 }}>
              {f.services.map(s => (
                <div key={s.service_id} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13.5 }}>
                  <span className={`chip ${s.relevance === 3 ? 'ok' : s.relevance === 2 ? 'info' : 'muted'}`}>{CAT_BY_ID[s.emergency_category]?.short}</span>
                  <span>{s.capability_note}{!s.capability_verified && <span className="muted"> (belum diverifikasi)</span>}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="dsec">
            <h4>Biaya layanan</h4>
            {f.costs.length === 0 && <div className="muted" style={{ fontSize: 13.5 }}>Tarif belum dipublikasikan — hubungi penyedia layanan untuk konfirmasi. Biaya ambulans berbeda dengan biaya pengobatan, obat, tindakan medis, dan administrasi rumah sakit.</div>}
            {f.costs.map(c => (
              <div key={c.cost_id} className="card" style={{ padding: 12, marginBottom: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <b style={{ fontSize: 14 }}>{c.service_type}</b>
                  <span className={`chip ${PRICING[c.pricing_type].tone}`}>{PRICING[c.pricing_type].label}</span>
                </div>
                {(c.base_price != null || c.price_per_km != null) && <div className="price" style={{ marginTop: 6 }}>{c.base_price != null && <>Dasar {rupiah(c.base_price)} </>}{c.price_per_km != null && <>· {rupiah(c.price_per_km)}/km</>}</div>}
                {c.cost_description && <p style={{ margin: '6px 0 0', fontSize: 13 }}>{c.cost_description}</p>}
                {c.free_service_eligibility && <p className="muted" style={{ margin: '4px 0 0', fontSize: 12.5 }}>Syarat gratis: {c.free_service_eligibility}</p>}
                <div style={{ marginTop: 6, display: 'flex', gap: 6, alignItems: 'center' }}><VerifyChip status={c.verification_status} /><SourceLink url={c.source_url} /></div>
              </div>
            ))}
          </div>

          <div className="dsec">
            <h4>Lokasi & detail</h4>
            <dl className="kv">
              <dt>Alamat</dt><dd>{f.address || '—'}</dd>
              <dt>Kecamatan</dt><dd>{f.district || '—'}</dd>
              <dt>Pengelola</dt><dd>{f.agency_name || '—'}</dd>
              <dt>Jam operasional</dt><dd>{f.operating_hours || 'Belum dipublikasikan'}</dd>
              <dt>Cakupan</dt><dd>{f.service_coverage || '—'}</dd>
              <dt>Koordinat</dt><dd>{f.lat != null ? <span className="mono">{f.lat.toFixed(5)}, {f.lon.toFixed(5)}</span> : 'Belum tersedia'}{f.coord_source && <div className="src">{f.coord_source}{f.osm_ref && <> · <a href={`https://www.openstreetmap.org/${f.osm_ref}`} target="_blank" rel="noreferrer">{f.osm_ref}</a></>}</div>}</dd>
              <dt>Sumber</dt><dd><SourceLink url={f.source_url} /></dd>
              <dt>Diverifikasi</dt><dd>{f.last_verified || '—'}</dd>
            </dl>
            {f.notes && <p className="muted" style={{ fontSize: 12.5, marginTop: 10 }}>Catatan: {f.notes}</p>}
            {f.lat != null && <a className="btn" style={{ marginTop: 10 }} href={directionsUrl(origin, [f.lat, f.lon])} target="_blank" rel="noreferrer"><Navigation size={15} />Petunjuk arah di Google Maps</a>}
            {f.lat == null && <Notice tone="warn"><MapPin size={14} /> Koordinat belum terverifikasi, sehingga fasilitas ini tidak ditampilkan di peta.</Notice>}
          </div>
        </div>
      </aside>
    </>
  )
}
