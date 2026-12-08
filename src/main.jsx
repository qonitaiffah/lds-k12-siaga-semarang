import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { DataProvider } from './lib/data'
import { AuthProvider } from './lib/auth'
import RequireAdmin from './components/RequireAdmin'
import Layout from './components/Layout'
import Home from './pages/Home'
const Analytics = lazy(() => import('./pages/Analytics'))
const DataPage = lazy(() => import('./pages/DataPage'))
const Admin = lazy(() => import('./pages/Admin'))
const wrap = el => <Suspense fallback={<div className="container" style={{ padding: 40 }}><div className="skeleton" style={{ height: 240 }} /></div>}>{el}</Suspense>

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="analitik" element={<RequireAdmin>{wrap(<Analytics />)}</RequireAdmin>} />
            <Route path="data" element={<RequireAdmin>{wrap(<DataPage />)}</RequireAdmin>} />
            <Route path="admin" element={wrap(<Admin />)} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DataProvider>
    </AuthProvider>
  </StrictMode>,
)
