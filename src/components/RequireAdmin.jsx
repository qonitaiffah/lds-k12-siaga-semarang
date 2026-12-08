import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { useAuth } from '../lib/auth'

export default function RequireAdmin({ children }) {
  const { session, isAdmin, ready } = useAuth()
  if (!ready) return <div className="container" style={{ padding: 40 }}><div className="skeleton" style={{ height: 240 }} /></div>
  if (isAdmin) return children
  return (
    <div className="card login" style={{ textAlign: 'center' }}>
      <Lock size={28} color="#0b8f81" />
      <h2 style={{ margin: '10px 0 6px' }}>Khusus administrator</h2>
      <p className="muted" style={{ marginTop: 0 }}>{session ? 'Akun Anda belum terdaftar sebagai admin.' : 'Halaman ini hanya dapat dibuka setelah masuk sebagai admin.'}</p>
      <Link className="btn primary" to="/admin">Masuk sebagai admin</Link>
      <div style={{ marginTop: 12 }}><Link className="btn ghost" to="/">← Kembali ke Cari Bantuan</Link></div>
    </div>
  )
}
