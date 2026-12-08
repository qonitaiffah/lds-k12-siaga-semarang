import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Siren, Map, BarChart3, Database, ShieldCheck, Menu, Phone } from 'lucide-react'
import { useAuth } from '../lib/auth'

export default function Layout() {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const { isAdmin, session } = useAuth()
  const links = [
    { to: '/', label: 'Cari Bantuan', icon: Map, end: true },
    ...(isAdmin ? [
      { to: '/analitik', label: 'Analitik', icon: BarChart3 },
      { to: '/data', label: 'Data & Metodologi', icon: Database },
    ] : []),
    ...(session ? [{ to: '/admin', label: 'Admin', icon: ShieldCheck }] : []),
  ]
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to="/" className="brand" onClick={() => setOpen(false)}>
            <span className="brand-mark"><Siren size={17} color="#fff" /></span>
            <span>Siaga<em>Semarang</em></span>
          </NavLink>
          <nav className={`nav ${open ? 'open' : ''}`} onClick={() => setOpen(false)}>
            {links.map(l => (
              <NavLink key={l.to} to={l.to} end={l.end}><l.icon size={16} />{l.label}</NavLink>
            ))}
          </nav>
          <div className="spacer" />
          <a className="call112" href="tel:112" aria-label="Telepon Call Center 112"><span className="pulse" /><Phone size={15} /><span className="lbl">Darurat? Telepon</span> 112</a>
          <button className="menu-btn" onClick={() => setOpen(o => !o)} aria-label="Menu"><Menu /></button>
        </div>
      </header>
      <main key={loc.pathname.split('/')[1]}><Outlet /></main>
      <footer className="footer">
        <div className="container footer-grid">
          <div>
            <div className="brand" style={{ color: '#fff', marginBottom: 10 }}><span className="brand-mark"><Siren size={17} color="#fff" /></span><span>Siaga<em>Semarang</em></span></div>
            <p style={{ maxWidth: 520 }}>Platform informasi dan rekomendasi layanan darurat Kota Semarang. <b style={{ color: '#fff' }}>Bukan sistem dispatch</b>, bukan pengganti Call Center 112, dan tidak menjamin ketersediaan unit secara real-time. Dalam keadaan darurat, utamakan menelepon <a href="tel:112">112</a>.</p>
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, marginBottom: 8 }}>Sumber data utama</div>
            <div>SIRS Kemenkes · Dinkes Kota Semarang · Portal Satu Data Kota Semarang · BPS Kota Semarang · PPID Kota Semarang · OpenStreetMap (ODbL)</div>
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, marginBottom: 8 }}>Proyek</div>
            <div>Tugas Lab Sains Data — Bisnis Digital FEB UNDIP, 2026</div>
            <div style={{ marginTop: 6 }}>Peta © OpenStreetMap contributors, © CARTO</div>
            <div style={{ marginTop: 10 }}><NavLink to="/admin" style={{ color: '#6f82a8', fontSize: 12 }}>Masuk admin</NavLink></div>
          </div>
        </div>
      </footer>
    </>
  )
}
