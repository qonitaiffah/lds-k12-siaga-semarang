// Utilitas geospasial ringan (tanpa dependensi server)

export function haversineKm(a, b) {
  const R = 6371
  const toRad = d => (d * Math.PI) / 180
  const dLat = toRad(b[0] - a[0])
  const dLon = toRad(b[1] - a[1])
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

function inRing(lon, lat, ring) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

export function pointInGeom(lat, lon, geom) {
  if (!geom) return false
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
  return polys.some(p => inRing(lon, lat, p[0]))
}

export function findArea(lat, lon, areas) {
  return areas.find(a => pointInGeom(lat, lon, a.geom)) || null
}

export function centroid(geom) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
  let x = 0, y = 0, n = 0
  polys.forEach(p => p[0].forEach(([lon, lat]) => { x += lon; y += lat; n++ }))
  return [y / n, x / n]
}

export function formatKm(km) {
  if (km == null) return '—'
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`
}

export function directionsUrl(origin, dest) {
  const d = `${dest[0]},${dest[1]}`
  return origin
    ? `https://www.google.com/maps/dir/?api=1&origin=${origin[0]},${origin[1]}&destination=${d}&travelmode=driving`
    : `https://www.google.com/maps/search/?api=1&query=${d}`
}

// Bentuk tampilan nomor telepon Indonesia
export function prettyPhone(n) {
  if (!n) return ''
  if (n.length <= 4) return n
  if (n.startsWith('024')) return `(024) ${n.slice(3)}`
  if (n.startsWith('62')) return `+62 ${n.slice(2, 5)}-${n.slice(5, 9)}-${n.slice(9)}`
  if (n.startsWith('08')) return `${n.slice(0, 4)}-${n.slice(4, 8)}-${n.slice(8)}`
  return n
}
