import { useEffect, useState } from 'react'
import Papa from 'papaparse'
import { LayoutDashboard, Building2, Phone, CircleDollarSign, Activity, Upload, History, LogOut, Plus, Pencil, Trash2, Download, Search, X, ShieldCheck, BarChart3, Database } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useData } from '../lib/data'
import { FACILITY_CATEGORIES, PRICING, VERIFICATION } from '../lib/constants'
import { findArea } from '../lib/geo'
import { Notice, VerifyChip } from '../components/bits'

const VSTAT = Object.keys(VERIFICATION)
const SCHEMAS = {
  facilities: {
    label: 'Fasilitas', pk: 'facility_id', icon: Building2,
    fields: [
      ['facility_id', 'ID (SMG-xxx)', 'text', { required: true, pattern: /^SMG-\d{3,4}$/ }],
      ['facility_name', 'Nama fasilitas', 'text', { required: true }],
      ['facility_category', 'Kategori', 'select', { options: Object.keys(FACILITY_CATEGORIES), required: true }],
      ['facility_type', 'Jenis', 'text'], ['agency_name', 'Pengelola', 'text'], ['hospital_class', 'Kelas RS', 'text'],
      ['address', 'Alamat', 'text', { full: true }], ['district', 'Kecamatan', 'text'], ['operating_hours', 'Jam operasional', 'text'],
      ['latitude', 'Latitude', 'number'], ['longitude', 'Longitude', 'number'], ['coord_source', 'Sumber koordinat', 'text', { full: true }],
      ['emergency_capabilities', 'Kemampuan darurat', 'text', { full: true }], ['service_coverage', 'Cakupan layanan', 'text'], ['website', 'Website', 'text'],
      ['source_url', 'URL sumber', 'text', { full: true, required: true }], ['last_verified', 'Terakhir diverifikasi', 'date'],
      ['verification_status', 'Status verifikasi', 'select', { options: VSTAT }], ['notes', 'Catatan', 'textarea', { full: true }],
    ],
    cols: ['facility_id', 'facility_name', 'facility_category', 'district', 'latitude', 'verification_status', 'last_verified'],
  },
  emergency_contacts: {
    label: 'Kontak', pk: 'contact_id', icon: Phone,
    fields: [
      ['facility_id', 'ID fasilitas', 'facility', { required: true }],
      ['contact_type', 'Tipe', 'select', { options: ['telepon', 'whatsapp', 'hotline', 'website'], required: true }],
      ['phone_number', 'Nomor telepon (angka saja)', 'text', { pattern: /^[0-9+]{3,15}$/ }],
      ['whatsapp_number', 'Nomor WA (format 62…)', 'text', { pattern: /^62[0-9]{8,13}$/ }],
      ['contact_purpose', 'Tujuan kontak', 'text', { full: true }], ['is_emergency_line', 'Jalur darurat', 'bool'],
      ['source_url', 'URL sumber', 'text', { full: true, required: true }], ['verification_date', 'Tanggal verifikasi', 'date'],
      ['verification_status', 'Status', 'select', { options: VSTAT }],
    ],
    cols: ['contact_id', 'facility_id', 'contact_type', 'phone_number', 'whatsapp_number', 'contact_purpose', 'verification_status'],
  },
  service_costs: {
    label: 'Tarif', pk: 'cost_id', icon: CircleDollarSign,
    fields: [
      ['facility_id', 'ID fasilitas', 'facility', { required: true }], ['service_type', 'Layanan', 'text', { required: true, full: true }],
      ['cost_category', 'Kategori biaya', 'select', { options: ['ambulans', 'panggilan_darurat', 'pemadaman', 'sar', 'lainnya'] }],
      ['pricing_type', 'Jenis tarif', 'select', { options: Object.keys(PRICING), required: true }],
      ['base_price', 'Tarif dasar (Rp)', 'number'], ['price_per_km', 'Tarif per km (Rp)', 'number'], ['additional_cost', 'Biaya tambahan (Rp)', 'number'],
      ['free_service_eligibility', 'Syarat layanan gratis', 'text', { full: true }], ['service_conditions', 'Ketentuan', 'text', { full: true }],
      ['cost_description', 'Deskripsi', 'textarea', { full: true }], ['source_url', 'URL sumber', 'text', { full: true, required: true }],
      ['last_verified', 'Terakhir diverifikasi', 'date'], ['verification_status', 'Status', 'select', { options: VSTAT }],
    ],
    cols: ['cost_id', 'facility_id', 'service_type', 'pricing_type', 'base_price', 'verification_status'],
  },
  emergency_incidents: {
    label: 'Kejadian', pk: 'incident_id', icon: Activity,
    fields: [
      ['period_label', 'Label periode', 'text', { required: true }], ['period_granularity', 'Granularitas', 'select', { options: ['kejadian', 'bulanan', 'tahunan', 'periode_khusus'] }],
      ['period_start', 'Awal periode', 'date'], ['period_end', 'Akhir periode', 'date'],
      ['incident_category', 'Kategori', 'select', { options: ['medis', 'kecelakaan', 'kebakaran', 'bencana', 'kriminalitas', 'sar', 'evakuasi', 'semua'], required: true }],
      ['incident_subcategory', 'Subkategori', 'text'], ['district', 'Kecamatan', 'text'], ['incident_count', 'Jumlah kejadian', 'number', { required: true }],
      ['response_time_min', 'Waktu tanggap (menit)', 'number'], ['data_source', 'Penerbit data', 'text', { full: true }],
      ['source_url', 'URL sumber', 'text', { full: true, required: true }], ['notes', 'Catatan', 'textarea', { full: true }],
    ],
    cols: ['incident_id', 'period_label', 'incident_category', 'incident_subcategory', 'district', 'incident_count'],
  },
}

export default function Admin() {
  const [session, setSession] = useState(null)
  const [isAdmin, setIsAdmin] = useState(null)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])
  useEffect(() => {
    if (!session) { setIsAdmin(null); return }
    supabase.rpc('is_admin').then(({ data }) => setIsAdmin(!!data))
  }, [session])
  if (!session) return <Login />
  if (isAdmin === null) return <div className="container" style={{ padding: 40 }}>Memeriksa akses…</div>
  if (!isAdmin) return (
    <div className="card login"><h2 style={{ marginTop: 0 }}>Akun belum menjadi admin</h2>
      <p>Anda masuk sebagai <b>{session.user.email}</b>, tetapi email ini belum terdaftar di tabel <span className="mono">admin_users</span>. Minta pengelola database menambahkan email Anda.</p>
      <button className="btn" onClick={() => supabase.auth.signOut()}><LogOut size={15} />Keluar</button></div>
  )
  return <AdminShell email={session.user.email} />
}

function Login() {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [mode, setMode] = useState('masuk')
  const [msg, setMsg] = useState(null)
  const submit = async e => {
    e.preventDefault(); setMsg(null)
    const fn = mode === 'masuk' ? supabase.auth.signInWithPassword({ email, password: pw }) : supabase.auth.signUp({ email, password: pw })
    const { error, data } = await fn
    if (error) setMsg({ t: 'danger', m: error.message })
    else if (mode === 'daftar' && !data.session) setMsg({ t: 'info', m: 'Cek email Anda untuk konfirmasi akun, lalu masuk.' })
  }
  return (
    <form className="card login" onSubmit={submit}>
      <div className="eyebrow"><ShieldCheck size={13} style={{ verticalAlign: -2 }} /> Dashboard administrator</div>
      <h2 style={{ margin: '6px 0 16px' }}>{mode === 'masuk' ? 'Masuk' : 'Daftar akun'}</h2>
      <div style={{ display: 'grid', gap: 12 }}>
        <label className="field">Email<input className="input" type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label className="field">Kata sandi<input className="input" type="password" required minLength={8} value={pw} onChange={e => setPw(e.target.value)} /></label>
        {msg && <Notice tone={msg.t}>{msg.m}</Notice>}
        <button className="btn primary" type="submit">{mode === 'masuk' ? 'Masuk' : 'Daftar'}</button>
        <button type="button" className="btn ghost" onClick={() => setMode(m => (m === 'masuk' ? 'daftar' : 'masuk'))}>{mode === 'masuk' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}</button>
        <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>Hanya email yang terdaftar di tabel admin_users yang dapat mengubah data. Publik hanya dapat membaca.</p>
      </div>
    </form>
  )
}

function AdminShell({ email }) {
  const nav = useNavigate()
  const [view, setView] = useState('ringkasan')
  const items = [['ringkasan', 'Kualitas data', LayoutDashboard], ...Object.entries(SCHEMAS).map(([k, s]) => [k, s.label, s.icon]), ['import', 'Import / Export', Upload], ['riwayat', 'Riwayat perubahan', History]]
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        {items.map(([k, l, I]) => <button key={k} className={view === k ? 'active' : ''} onClick={() => setView(k)}><I size={16} />{l}</button>)}
        <div style={{ borderTop: '1px solid rgba(255,255,255,.08)', margin: '10px 0' }} />
        <button onClick={() => nav('/analitik')}><BarChart3 size={16} />Dashboard analitik</button>
        <button onClick={() => nav('/data')}><Database size={16} />Data & metodologi</button>
        <div style={{ borderTop: '1px solid rgba(255,255,255,.08)', margin: '10px 0', paddingTop: 10, fontSize: 12, color: '#7f92b8', paddingLeft: 12 }}>{email}</div>
        <button onClick={() => supabase.auth.signOut()}><LogOut size={16} />Keluar</button>
      </aside>
      <section className="admin-main">
        {view === 'ringkasan' && <Quality go={setView} />}
        {SCHEMAS[view] && <CrudTable key={view} table={view} />}
        {view === 'import' && <ImportExport />}
        {view === 'riwayat' && <AuditLog />}
      </section>
    </div>
  )
}

function Quality({ go }) {
  const d = useData()
  const [open, setOpen] = useState(null)
  if (d.loading || d.error) return null
  const fs = d.facilitiesFull
  const checks = [
    ['Tanpa koordinat', fs.filter(f => f.lat == null)],
    ['Koordinat di luar batas Kota Semarang', fs.filter(f => f.lat != null && !findArea(f.lat, f.lon, d.areas))],
    ['Tanpa kontak resmi', fs.filter(f => !f.contacts.length)],
    ['Tanpa info tarif', fs.filter(f => !f.costs.length)],
    ['Status belum terverifikasi', fs.filter(f => f.verification_status === 'belum_terverifikasi')],
    ['Perlu pembaruan', fs.filter(f => f.verification_status === 'perlu_pembaruan')],
    ['Kemampuan darurat belum diverifikasi', fs.filter(f => !f.services.some(s => s.capability_verified))],
    ['Verifikasi > 180 hari', fs.filter(f => !f.last_verified || (Date.now() - new Date(f.last_verified)) / 864e5 > 180)],
  ]
  return (
    <>
      <h2 style={{ marginTop: 0 }}>Ringkasan kualitas data</h2>
      <div className="grid-4" style={{ marginBottom: 16 }}>
        {checks.map(([l, list], i) => (
          <button key={l} className="card" style={{ padding: 16, textAlign: 'left', border: open === i ? '1px solid var(--teal)' : undefined }} onClick={() => setOpen(open === i ? null : i)}>
            <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: list.length ? 'var(--ink)' : 'var(--ok)' }}>{list.length}</div>
            <div style={{ fontSize: 13, color: 'var(--ink-2)', fontWeight: 600 }}>{l}</div>
          </button>
        ))}
      </div>
      {open != null && (
        <div className="table-wrap"><table className="table"><thead><tr><th>ID</th><th>Nama</th><th>Kategori</th><th>Status</th></tr></thead>
          <tbody>{checks[open][1].map(f => <tr key={f.facility_id}><td className="mono">{f.facility_id}</td><td>{f.facility_name}</td><td>{FACILITY_CATEGORIES[f.facility_category].label}</td><td><VerifyChip status={f.verification_status} /></td></tr>)}</tbody></table></div>
      )}
      <div style={{ marginTop: 16 }}><button className="btn" onClick={() => go('facilities')}><Building2 size={15} />Kelola fasilitas</button></div>
    </>
  )
}

function validate(schema, row, areas) {
  const errs = {}
  schema.fields.forEach(([k, , type, o = {}]) => {
    const v = row[k]
    if (o.required && (v === '' || v == null)) errs[k] = 'Wajib diisi'
    else if (o.pattern && v && !o.pattern.test(String(v))) errs[k] = 'Format tidak valid'
    if (type === 'number' && v !== '' && v != null && isNaN(Number(v))) errs[k] = 'Harus angka'
  })
  if ('latitude' in row && row.latitude !== '' && row.latitude != null) {
    const lat = Number(row.latitude), lon = Number(row.longitude)
    if (!(lat > -7.25 && lat < -6.85 && lon > 110.2 && lon < 110.6)) errs.latitude = 'Koordinat di luar Kota Semarang'
    else if (areas?.length && !findArea(lat, lon, areas)) errs.latitude = 'Titik di luar batas kecamatan Kota Semarang'
  }
  if (schema.pk === 'contact_id' && !row.phone_number && !row.whatsapp_number) errs.phone_number = 'Isi telepon atau WhatsApp'
  return errs
}

function clean(schema, row) {
  const out = {}
  schema.fields.forEach(([k, , type]) => {
    let v = row[k]
    if (v === '' || v === undefined) v = null
    if (type === 'number' && v != null) v = Number(v)
    if (type === 'bool') v = !!v
    out[k] = v
  })
  return out
}

function CrudTable({ table }) {
  const schema = SCHEMAS[table]
  const d = useData()
  const [rows, setRows] = useState([])
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [edit, setEdit] = useState(null)
  const [err, setErr] = useState(null)
  const load = async () => {
    const { data, error } = await supabase.from(table).select('*').order(schema.pk).limit(5000)
    if (error) setErr(error.message); else setRows(data)
  }
  useEffect(() => { load() }, [table]) // eslint-disable-line
  const shown = rows.filter(r => (!status || r.verification_status === status) && (!q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase())))
  const del = async r => {
    if (!confirm(`Hapus ${schema.label.toLowerCase()} ${r[schema.pk]}? Tindakan ini tidak bisa dibatalkan (tercatat di riwayat).`)) return
    const { error } = await supabase.from(table).delete().eq(schema.pk, r[schema.pk])
    if (error) setErr(error.message); else { load(); d.reload() }
  }
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h2 style={{ margin: 0 }}>{schema.label} <span className="muted mono" style={{ fontSize: 16 }}>{shown.length}/{rows.length}</span></h2>
        <button className="btn primary" onClick={() => setEdit({})}><Plus size={15} />Tambah</button>
      </div>
      <div className="toolbar">
        <div style={{ position: 'relative' }}><Search size={15} style={{ position: 'absolute', left: 10, top: 12 }} className="muted" /><input className="input" style={{ paddingLeft: 32 }} placeholder="Cari…" value={q} onChange={e => setQ(e.target.value)} /></div>
        {schema.fields.some(f => f[0] === 'verification_status') && (
          <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">Semua status</option>{VSTAT.map(s => <option key={s} value={s}>{VERIFICATION[s].label}</option>)}
          </select>
        )}
        <button className="btn" onClick={() => downloadCsv(table, rows)}><Download size={15} />Export CSV</button>
      </div>
      {err && <Notice tone="danger">{err}</Notice>}
      <div className="table-wrap" style={{ maxHeight: '68vh' }}><table className="table">
        <thead><tr>{schema.cols.map(c => <th key={c}>{c}</th>)}<th /></tr></thead>
        <tbody>{shown.map(r => (
          <tr key={r[schema.pk]}>
            {schema.cols.map(c => <td key={c} className={c.includes('id') || c.includes('number') || c.includes('price') ? 'mono' : ''}>{c === 'verification_status' ? <VerifyChip status={r[c]} /> : c === 'latitude' ? (r.latitude != null ? '✓' : '—') : String(r[c] ?? '—')}</td>)}
            <td style={{ whiteSpace: 'nowrap' }}><button className="btn sm ghost" onClick={() => setEdit(r)} aria-label="Ubah"><Pencil size={14} /></button><button className="btn sm ghost" onClick={() => del(r)} aria-label="Hapus"><Trash2 size={14} /></button></td>
          </tr>
        ))}</tbody>
      </table></div>
      {edit && <EditModal schema={schema} table={table} row={edit} facilities={d.facilitiesFull} areas={d.areas} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); d.reload() }} />}
    </>
  )
}

function EditModal({ schema, table, row, facilities, areas, onClose, onSaved }) {
  const isNew = row[schema.pk] == null
  const [form, setForm] = useState(() => Object.fromEntries(schema.fields.map(([k]) => [k, row[k] ?? ''])))
  const [errs, setErrs] = useState({})
  const [saving, setSaving] = useState(false)
  const [apiErr, setApiErr] = useState(null)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const save = async () => {
    const e = validate(schema, form, areas)
    setErrs(e); if (Object.keys(e).length) return
    setSaving(true); setApiErr(null)
    const payload = clean(schema, form)
    const res = isNew && schema.pk !== 'facility_id'
      ? await supabase.from(table).insert(payload)
      : isNew ? await supabase.from(table).insert(payload) : await supabase.from(table).update(payload).eq(schema.pk, row[schema.pk])
    setSaving(false)
    if (res.error) setApiErr(res.error.message); else onSaved()
  }
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head"><b>{isNew ? 'Tambah' : 'Ubah'} {schema.label.toLowerCase()}</b><button className="btn sm ghost" onClick={onClose}><X size={16} /></button></div>
        <div className="modal-body">
          {schema.fields.map(([k, l, type, o = {}]) => (
            <label key={k} className={`field ${o.full || type === 'textarea' ? 'full' : ''}`}>{l}{o.required && ' *'}
              {type === 'select' ? <select className="select" value={form[k]} onChange={e => set(k, e.target.value)}><option value="">—</option>{o.options.map(x => <option key={x} value={x}>{x}</option>)}</select>
                : type === 'facility' ? <select className="select" value={form[k]} onChange={e => set(k, e.target.value)}><option value="">—</option>{facilities.map(f => <option key={f.facility_id} value={f.facility_id}>{f.facility_id} · {f.facility_name}</option>)}</select>
                  : type === 'textarea' ? <textarea className="textarea" rows={3} value={form[k]} onChange={e => set(k, e.target.value)} />
                    : type === 'bool' ? <input type="checkbox" checked={!!form[k]} onChange={e => set(k, e.target.checked)} style={{ justifySelf: 'start' }} />
                      : <input className="input" type={type === 'number' ? 'text' : type} inputMode={type === 'number' ? 'decimal' : undefined} value={form[k]} disabled={!isNew && k === schema.pk} onChange={e => set(k, e.target.value)} />}
              {errs[k] && <span className="err">{errs[k]}</span>}
            </label>
          ))}
          {apiErr && <div className="full"><Notice tone="danger">{apiErr}</Notice></div>}
        </div>
        <div className="modal-foot"><button className="btn" onClick={onClose}>Batal</button><button className="btn primary" onClick={save} disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan'}</button></div>
      </div>
    </div>
  )
}

function downloadCsv(name, rows) {
  const csv = Papa.unparse(rows.map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v && typeof v === 'object' ? JSON.stringify(v) : v]))))
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a'); a.href = url; a.download = `${name}_${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url)
}

function ImportExport() {
  const d = useData()
  const [table, setTable] = useState('facilities')
  const [parsed, setParsed] = useState(null)
  const [result, setResult] = useState(null)
  const schema = SCHEMAS[table]
  const onFile = f => {
    setResult(null)
    Papa.parse(f, { header: true, skipEmptyLines: true, complete: r => {
      const rows = r.data.map(x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k.trim(), typeof v === 'string' ? v.trim() : v])))
      const checked = rows.map(x => ({ row: x, errs: validate(schema, Object.fromEntries(schema.fields.map(([k]) => [k, x[k] ?? ''])), d.areas) }))
      setParsed({ rows: checked, unknown: Object.keys(rows[0] || {}).filter(k => !schema.fields.some(f => f[0] === k) && k !== schema.pk) })
    } })
  }
  const valid = parsed?.rows.filter(r => !Object.keys(r.errs).length) || []
  const doImport = async () => {
    const payload = valid.map(r => { const c = clean(schema, r.row); if (r.row[schema.pk] && schema.pk !== 'facility_id') c[schema.pk] = Number(r.row[schema.pk]); return c })
    const q = schema.pk === 'facility_id' || payload.some(p => p[schema.pk]) ? supabase.from(table).upsert(payload, { onConflict: schema.pk }) : supabase.from(table).insert(payload)
    const { error } = await q
    setResult(error ? { t: 'danger', m: error.message } : { t: 'info', m: `${payload.length} baris berhasil diimpor ke ${table}.` })
    if (!error) d.reload()
  }
  return (
    <>
      <h2 style={{ marginTop: 0 }}>Import & export CSV</h2>
      <div className="grid-2">
        <div className="card panel">
          <h3>Import CSV</h3>
          <p className="sub">Baris dengan ID yang sudah ada akan diperbarui (upsert). Header kolom harus sama dengan nama kolom database. Setiap baris divalidasi dulu (format nomor, koordinat di dalam Kota Semarang, kolom wajib).</p>
          <div style={{ display: 'grid', gap: 10 }}>
            <select className="select" value={table} onChange={e => { setTable(e.target.value); setParsed(null) }}>{Object.entries(SCHEMAS).map(([k, s]) => <option key={k} value={k}>{s.label} ({k})</option>)}</select>
            <input type="file" accept=".csv,text/csv" onChange={e => e.target.files[0] && onFile(e.target.files[0])} />
            <div className="muted" style={{ fontSize: 12.5 }}>Kolom: <span className="mono">{schema.fields.map(f => f[0]).join(', ')}</span></div>
          </div>
        </div>
        <div className="card panel">
          <h3>Export CSV</h3>
          <p className="sub">Unduh data terbaru dari database.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {Object.entries(SCHEMAS).map(([k, s]) => <button key={k} className="btn" onClick={async () => { const { data } = await supabase.from(k).select('*').order(s.pk); downloadCsv(k, data || []) }}><Download size={15} />{s.label}</button>)}
          </div>
        </div>
      </div>
      {parsed && (
        <div className="card panel" style={{ marginTop: 16 }}>
          <h3>Pratinjau: {valid.length} valid · {parsed.rows.length - valid.length} bermasalah</h3>
          {parsed.unknown.length > 0 && <Notice tone="warn">Kolom tidak dikenal akan diabaikan: {parsed.unknown.join(', ')}</Notice>}
          <div className="table-wrap" style={{ maxHeight: 340, marginTop: 10 }}><table className="table"><thead><tr><th>#</th><th>Data</th><th>Masalah</th></tr></thead>
            <tbody>{parsed.rows.slice(0, 200).map((r, i) => <tr key={i}><td className="mono">{i + 1}</td><td style={{ fontSize: 12 }}>{Object.values(r.row).slice(0, 4).join(' · ')}</td><td className="err">{Object.entries(r.errs).map(([k, v]) => `${k}: ${v}`).join('; ')}</td></tr>)}</tbody></table></div>
          <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'center' }}><button className="btn primary" disabled={!valid.length} onClick={doImport}><Upload size={15} />Impor {valid.length} baris valid</button>{result && <Notice tone={result.t}>{result.m}</Notice>}</div>
        </div>
      )}
    </>
  )
}

function AuditLog() {
  const [rows, setRows] = useState([])
  useEffect(() => { supabase.from('audit_log').select('*').order('changed_at', { ascending: false }).limit(300).then(({ data }) => setRows(data || [])) }, [])
  const diff = r => {
    if (r.action !== 'UPDATE') return ''
    return Object.keys(r.new_data || {}).filter(k => k !== 'updated_at' && JSON.stringify(r.new_data[k]) !== JSON.stringify(r.old_data?.[k])).map(k => `${k}: ${r.old_data?.[k] ?? '∅'} → ${r.new_data[k] ?? '∅'}`).join('; ')
  }
  return (
    <>
      <h2 style={{ marginTop: 0 }}>Riwayat perubahan data</h2>
      <div className="table-wrap" style={{ maxHeight: '75vh' }}><table className="table">
        <thead><tr><th>Waktu</th><th>Tabel</th><th>ID</th><th>Aksi</th><th>Oleh</th><th>Perubahan</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.log_id}><td className="mono" style={{ whiteSpace: 'nowrap' }}>{new Date(r.changed_at).toLocaleString('id-ID')}</td><td>{r.table_name}</td><td className="mono">{r.record_id}</td><td><span className={`chip ${r.action === 'DELETE' ? 'danger' : r.action === 'INSERT' ? 'ok' : 'info'}`}>{r.action}</span></td><td>{r.changed_by || 'sistem'}</td><td style={{ fontSize: 12.5, maxWidth: 480 }}>{diff(r)}</td></tr>)}</tbody>
      </table></div>
    </>
  )
}
