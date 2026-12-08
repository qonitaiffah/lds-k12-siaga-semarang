import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, GeoJSON, useMap, useMapEvents, ZoomControl } from 'react-leaflet'
import L from 'leaflet'
import { Layers, MousePointerClick } from 'lucide-react'
import { FACILITY_CATEGORIES, SEMARANG_CENTER } from '../lib/constants'
import { formatKm, haversineKm } from '../lib/geo'

const TILES = {
  terang: { url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', attr: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions">CARTO</a>' },
  gelap: { url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', attr: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions">CARTO</a>' },
}

const iconCache = {}
function facilityIcon(cat, state) {
  const key = cat + state
  if (iconCache[key]) return iconCache[key]
  const fc = FACILITY_CATEGORIES[cat]
  const size = state === 'top' ? 32 : 26
  iconCache[key] = L.divIcon({
    className: '',
    html: `<div class="pin ${state}" style="background:${fc.color}"><span>${fc.glyph.length > 1 ? '!' : fc.glyph}</span></div>`,
    iconSize: [size, size], iconAnchor: [size / 2, size], popupAnchor: [0, -size],
  })
  return iconCache[key]
}
const incidentIcon = L.divIcon({ className: '', html: '<div class="incident-pin"></div>', iconSize: [22, 22], iconAnchor: [11, 11] })

function ClickToSet({ onPick }) {
  useMapEvents({ click: e => onPick([e.latlng.lat, e.latlng.lng]) })
  return null
}

function FlyTo({ target, zoom = 15 }) {
  const map = useMap()
  useEffect(() => { if (target) map.flyTo(target, Math.max(map.getZoom(), zoom), { duration: 0.6 }) }, [target, map, zoom])
  return null
}

function FitResults({ origin, points }) {
  const map = useMap()
  useEffect(() => {
    if (!origin || !points.length) return
    const b = L.latLngBounds([origin, ...points])
    map.flyToBounds(b.pad(0.25), { duration: 0.7, maxZoom: 15 })
  }, [origin, points, map])
  return null
}

export default function EmergencyMap({ facilities, areas, origin, onPickOrigin, highlightIds = [], selected, onSelect, focus, showLegend = true, height }) {
  const [tile, setTile] = useState('terang')
  const [showAreas, setShowAreas] = useState(true)
  const [hidden, setHidden] = useState({})
  const topSet = useMemo(() => new Set(highlightIds.slice(0, 5)), [highlightIds])
  const hlSet = useMemo(() => new Set(highlightIds), [highlightIds])
  const mapped = facilities.filter(f => f.lat != null && !hidden[f.facility_category])
  const fitPoints = useMemo(() => facilities.filter(f => topSet.has(f.facility_id) && f.lat != null).map(f => [f.lat, f.lon]), [facilities, topSet])
  const cats = [...new Set(facilities.filter(f => f.lat != null).map(f => f.facility_category))]
  const areaGeo = useMemo(() => ({ type: 'FeatureCollection', features: areas.filter(a => a.geom).map(a => ({ type: 'Feature', properties: { name: a.kecamatan_name }, geometry: a.geom })) }), [areas])

  return (
    <div className="map-wrap" style={height ? { height } : undefined}>
      <MapContainer center={SEMARANG_CENTER} zoom={12} zoomControl={false} style={height ? { height } : undefined} scrollWheelZoom>
        <TileLayer key={tile} url={TILES[tile].url} attribution={TILES[tile].attr} subdomains="abcd" maxZoom={20} />
        <ZoomControl position="bottomleft" />
        {showAreas && areaGeo.features.length > 0 && (
          <GeoJSON key={tile + areaGeo.features.length} data={areaGeo} style={{ color: tile === 'gelap' ? '#5eead4' : '#0b8f81', weight: 1.2, opacity: 0.55, fillOpacity: 0.02, dashArray: '4 4' }}
            onEachFeature={(feat, layer) => layer.bindTooltip(feat.properties.name, { sticky: true, className: '' })} />
        )}
        {onPickOrigin && <ClickToSet onPick={onPickOrigin} />}
        {origin && <Marker position={origin} icon={incidentIcon} zIndexOffset={2000}><Popup><div className="pop-title">Lokasi kejadian</div><div className="pop-sub mono">{origin[0].toFixed(5)}, {origin[1].toFixed(5)}</div></Popup></Marker>}
        {mapped.map(f => {
          const state = selected === f.facility_id || topSet.has(f.facility_id) ? 'top' : highlightIds.length && !hlSet.has(f.facility_id) ? 'dim' : ''
          return (
            <Marker key={f.facility_id} position={[f.lat, f.lon]} icon={facilityIcon(f.facility_category, state)} zIndexOffset={state === 'top' ? 1000 : state === 'dim' ? -100 : 0}
              eventHandlers={{ click: () => onSelect && onSelect(f.facility_id) }}>
              <Popup>
                <div className="pop-title">{f.facility_name}</div>
                <div className="pop-sub">{FACILITY_CATEGORIES[f.facility_category].label}{f.district && ` · ${f.district}`}{origin && ` · ${formatKm(haversineKm(origin, [f.lat, f.lon]))}`}</div>
              </Popup>
            </Marker>
          )
        })}
        <FlyTo target={focus} />
        <FitResults origin={origin} points={fitPoints} />
      </MapContainer>
      <div className="map-overlay map-toolbar">
        <button className={`btn sm ${tile === 'gelap' ? 'on' : ''}`} onClick={() => setTile(t => (t === 'terang' ? 'gelap' : 'terang'))}><Layers size={14} />{tile === 'terang' ? 'Peta gelap' : 'Peta terang'}</button>
        <button className={`btn sm ${showAreas ? 'on' : ''}`} onClick={() => setShowAreas(s => !s)}>Batas kecamatan</button>
      </div>
      {onPickOrigin && !origin && <div className="map-overlay map-hint"><MousePointerClick size={14} />Klik peta untuk menandai lokasi kejadian</div>}
      {showLegend && (
        <div className="map-overlay map-legend">
          <b style={{ color: '#fff', fontSize: 12 }}>Legenda (klik untuk saring)</b>
          {cats.map(c => (
            <div key={c} className={`row ${hidden[c] ? 'off' : ''}`} onClick={() => setHidden(h => ({ ...h, [c]: !h[c] }))}>
              <span style={{ width: 12, height: 12, borderRadius: '50% 50% 50% 2px', background: FACILITY_CATEGORIES[c].color, border: '1.5px solid #fff' }} />
              {FACILITY_CATEGORIES[c].label} <span className="mono" style={{ marginLeft: 'auto', opacity: .7 }}>{facilities.filter(f => f.facility_category === c && f.lat != null).length}</span>
            </div>
          ))}
          <div className="row"><span className="incident-pin" style={{ width: 12, height: 12, borderWidth: 2, boxShadow: 'none' }} />Lokasi kejadian</div>
        </div>
      )}
    </div>
  )
}
