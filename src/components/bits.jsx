import { Phone, MessageCircle, Navigation, Globe, BadgeCheck, CircleDollarSign, AlertTriangle, Info } from 'lucide-react'
import { PRICING, VERIFICATION } from '../lib/constants'
import { directionsUrl, prettyPhone } from '../lib/geo'

export function VerifyChip({ status }) {
  const v = VERIFICATION[status] || VERIFICATION.belum_terverifikasi
  return <span className={`chip ${v.tone}`}>{status === 'terverifikasi' && <BadgeCheck size={12} />}{v.label}</span>
}

export function CostChip({ facility, dark }) {
  const c = facility.costs
  if (!c.length) return <span className={`chip ${dark ? 'dark' : 'muted'}`}><CircleDollarSign size={12} />Tarif belum dipublikasikan</span>
  const primary = c.find(x => x.pricing_type === 'gratis') || c[0]
  const p = PRICING[primary.pricing_type]
  return <span className={`chip ${p.tone}`}><CircleDollarSign size={12} />{p.label}</span>
}

export function primaryPhone(f) {
  const cs = f.contacts.filter(c => c.phone_number)
  return cs.find(c => c.is_emergency_line) || cs[0] || null
}
export function primaryWa(f) {
  return f.contacts.find(c => c.whatsapp_number && c.verification_status !== 'belum_terverifikasi') || null
}

export function ContactActions({ facility, origin, compact }) {
  const tel = primaryPhone(facility)
  const wa = primaryWa(facility)
  return (
    <div className="actions" onClick={e => e.stopPropagation()}>
      {tel && <a className="btn sm call" href={`tel:${tel.phone_number}`}><Phone size={14} />{compact ? 'Telepon' : prettyPhone(tel.phone_number)}</a>}
      {wa && <a className="btn sm wa" href={`https://wa.me/${wa.whatsapp_number}`} target="_blank" rel="noreferrer"><MessageCircle size={14} />WhatsApp</a>}
      {facility.lat != null && <a className="btn sm" href={directionsUrl(origin, [facility.lat, facility.lon])} target="_blank" rel="noreferrer"><Navigation size={14} />Rute</a>}
      {facility.website && <a className="btn sm" href={facility.website} target="_blank" rel="noreferrer"><Globe size={14} />Situs</a>}
      {!tel && !wa && <span className="chip dark">Kontak resmi belum tersedia — gunakan 112</span>}
    </div>
  )
}

export function Notice({ tone = 'info', children }) {
  const Icon = tone === 'info' ? Info : AlertTriangle
  return <div className={`notice ${tone}`}><Icon size={16} /><div>{children}</div></div>
}

export function SourceLink({ url, label }) {
  if (!url) return <span className="src">Sumber belum tersedia</span>
  let host = url
  try { host = new URL(url).hostname.replace('www.', '') } catch { /* ignore */ }
  return <a className="src" href={url} target="_blank" rel="noreferrer">{label || host}</a>
}

export const rupiah = n => (n == null ? '—' : 'Rp ' + Number(n).toLocaleString('id-ID'))
export const num = n => (n == null ? '—' : Number(n).toLocaleString('id-ID'))
