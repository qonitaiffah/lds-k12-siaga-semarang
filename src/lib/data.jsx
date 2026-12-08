import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from './supabase'

const DataCtx = createContext(null)

async function fetchAll(table, select = '*', order) {
  const out = []
  for (let from = 0; ; from += 1000) {
    let q = supabase.from(table).select(select).range(from, from + 999)
    if (order) q = q.order(order)
    const { data, error } = await q
    if (error) throw new Error(`${table}: ${error.message}`)
    out.push(...data)
    if (data.length < 1000) break
  }
  return out
}

export function DataProvider({ children }) {
  const [state, setState] = useState({ loading: true, error: null })

  const load = useCallback(async () => {
    try {
      const [facilities, contacts, services, costs, incidents, areas, indicators, sources] = await Promise.all([
        fetchAll('facilities', '*', 'facility_id'),
        fetchAll('emergency_contacts', '*', 'contact_id'),
        fetchAll('emergency_services', '*', 'service_id'),
        fetchAll('service_costs', '*', 'cost_id'),
        fetchAll('emergency_incidents', '*', 'incident_id'),
        fetchAll('geographic_areas', '*', 'area_id'),
        fetchAll('annual_indicators', '*', 'indicator_id'),
        fetchAll('data_sources', '*', 'source_id'),
      ])
      setState({ loading: false, error: null, facilities, contacts, services, costs, incidents, areas, indicators, sources, loadedAt: new Date() })
    } catch (e) {
      setState(s => ({ ...s, loading: false, error: e.message }))
    }
  }, [])

  useEffect(() => { load() }, [load])

  const value = useMemo(() => {
    if (state.loading || state.error) return { ...state, reload: load }
    const byFacility = (rows) => rows.reduce((m, r) => ((m[r.facility_id] ||= []).push(r), m), {})
    const contactsBy = byFacility(state.contacts)
    const servicesBy = byFacility(state.services)
    const costsBy = byFacility(state.costs)
    const areaById = Object.fromEntries(state.areas.map(a => [a.area_id, a]))
    const enriched = state.facilities.map(f => ({
      ...f,
      lat: f.latitude != null ? Number(f.latitude) : null,
      lon: f.longitude != null ? Number(f.longitude) : null,
      contacts: contactsBy[f.facility_id] || [],
      services: servicesBy[f.facility_id] || [],
      costs: costsBy[f.facility_id] || [],
      area: areaById[f.area_id] || null,
    }))
    return { ...state, facilitiesFull: enriched, areaById, reload: load }
  }, [state, load])

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>
}

export const useData = () => useContext(DataCtx)
