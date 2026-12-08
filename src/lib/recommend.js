import { haversineKm } from './geo'

/*
 Mesin rekomendasi transparan (analitik preskriptif).
 Skor 0–100 = 55% kesesuaian layanan + 30% kedekatan + 15% kelengkapan data.
 - Kesesuaian layanan: relevansi fasilitas untuk kategori kejadian (3 = layanan utama,
   2 = pendukung, 1 = terbatas), +bonus jika kemampuan sudah terverifikasi dari sumber resmi.
 - Kedekatan: jarak garis lurus (haversine) dari titik kejadian; 0 km = 1, ≥15 km = 0.
 - Kelengkapan data: ada kontak resmi, kontak darurat, koordinat, info tarif.
 Fasilitas tanpa koordinat tetap ditampilkan bila relevansinya kota-wide (112, Ambulan Hebat).
*/
export const WEIGHTS = { relevance: 0.55, distance: 0.3, quality: 0.15 }
export const MAX_KM = 15

export function scoreFacility(f, category, origin) {
  const svc = f.services.find(s => s.emergency_category === category)
  if (!svc) return null
  const relevance = (svc.relevance / 3) * (svc.capability_verified ? 1 : 0.85)
  const cityWide = ['layanan_terpadu', 'ambulans'].includes(f.facility_category)
  let distanceKm = null
  let distance = cityWide ? 1 : 0
  if (origin && f.lat != null) {
    distanceKm = haversineKm(origin, [f.lat, f.lon])
    distance = Math.max(0, 1 - distanceKm / MAX_KM)
  } else if (!origin) {
    distance = 0.5
  }
  const hasPhone = f.contacts.some(c => c.phone_number)
  const hasEmergencyLine = f.contacts.some(c => c.is_emergency_line)
  const quality = (hasPhone ? 0.4 : 0) + (hasEmergencyLine ? 0.2 : 0) + (f.lat != null ? 0.2 : 0) + (f.costs.length ? 0.2 : 0)
  const score = 100 * (WEIGHTS.relevance * relevance + WEIGHTS.distance * distance + WEIGHTS.quality * quality)
  return { facility: f, service: svc, distanceKm, score, parts: { relevance, distance, quality }, cityWide }
}

export function recommend(facilities, category, origin, { sort = 'skor', freeOnly = false } = {}) {
  let list = facilities.map(f => scoreFacility(f, category, origin)).filter(Boolean)
  if (freeOnly) list = list.filter(r => r.facility.costs.some(c => c.pricing_type === 'gratis'))
  const sorters = {
    skor: (a, b) => b.score - a.score,
    jarak: (a, b) => (a.distanceKm ?? (a.cityWide ? -1 : 999)) - (b.distanceKm ?? (b.cityWide ? -1 : 999)),
    layanan: (a, b) => b.service.relevance - a.service.relevance || b.score - a.score,
    gratis: (a, b) => (isFree(b.facility) - isFree(a.facility)) || b.score - a.score,
  }
  return list.sort(sorters[sort] || sorters.skor)
}

export const isFree = f => (f.costs.some(c => c.pricing_type === 'gratis') ? 1 : 0)
