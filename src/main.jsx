import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { DataProvider } from './lib/data'
import Layout from './components/Layout'
import Home from './pages/Home'
const Analytics = lazy(() => import('./pages/Analytics'))
const DataPage = lazy(() => import('./pages/DataPage'))
const Admin = lazy(() => import('./pages/Admin'))
const wrap = el => <Suspense fallback={<div className="container" style={{ padding: 40 }}><div className="skeleton" style={{ height: 240 }} /></div>}>{el}</Suspense>

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DataProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="analitik" element={wrap(<Analytics />)} />
            <Route path="data" element={wrap(<DataPage />)} />
            <Route path="admin" element={wrap(<Admin />)} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </DataProvider>
  </StrictMode>,
)
