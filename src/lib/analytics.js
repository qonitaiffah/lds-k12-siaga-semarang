import { centroid, haversineKm } from './geo'

export function pearson(xs, ys) {
  const n = xs.length
  if (n < 3) return null
  const mx = xs.reduce((a, b) => a + b, 0) / n
  const my = ys.reduce((a, b) => a + b, 0) / n
  let num = 0, dx = 0, dy = 0
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); dx += (xs[i] - mx) ** 2; dy += (ys[i] - my) ** 2 }
  return dx && dy ? num / Math.sqrt(dx * dy) : null
}

const z = arr => {
  const m = arr.reduce((a, b) => a + b, 0) / arr.length
  const sd = Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length) || 1
  return arr.map(v => (v - m) / sd)
}

// Ringkasan per kecamatan: jumlah fasilitas per jenis, rasio per 100 ribu penduduk,
// jarak centroid kecamatan ke RS ber-IGD terverifikasi terdekat.
export function areaSummary(areas, facilities) {
  const igdRS = facilities.filter(f => f.facility_category === 'rumah_sakit' && f.lat != null && f.services.some(s => s.emergency_category === 'medis' && s.capability_verified))
  const anyRS = facilities.filter(f => f.facility_category === 'rumah_sakit' && f.lat != null)
  const damkar = facilities.filter(f => f.facility_category === 'pemadam_kebakaran' && f.lat != null)
  const rows = areas.filter(a => a.geom).map(a => {
    const fs = facilities.filter(f => f.area_id === a.area_id)
    const c = centroid(a.geom)
    const near = list => (list.length ? Math.min(...list.map(f => haversineKm(c, [f.lat, f.lon]))) : null)
    const count = cat => fs.filter(f => f.facility_category === cat).length
    const health = count('rumah_sakit') + count('puskesmas')
    return {
      area_id: a.area_id, name: a.kecamatan_name, population: a.population, area_km2: Number(a.area_km2), density: Number(a.density),
      rs: count('rumah_sakit'), puskesmas: count('puskesmas'), polisi: count('kepolisian'), damkar: count('pemadam_kebakaran'), total: fs.length,
      health, healthPer100k: a.population ? (health / a.population) * 1e5 : null,
      nearIGD: near(igdRS), nearRS: near(anyRS), nearDamkar: near(damkar), centroid: c,
    }
  })
  // Indeks prioritas (preskriptif): penduduk tinggi + jauh dari RS umum terdekat + sedikit faskes per kapita
  const zp = z(rows.map(r => r.population || 0))
  const zd = z(rows.map(r => r.nearRS ?? 0))
  const zh = z(rows.map(r => r.healthPer100k ?? 0))
  rows.forEach((r, i) => { r.priority = 0.4 * zp[i] + 0.35 * zd[i] - 0.25 * zh[i]; r._z = { pop: zp[i], dist: zd[i], health: zh[i] } })
  return rows
}
