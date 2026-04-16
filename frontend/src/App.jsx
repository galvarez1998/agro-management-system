import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { FarmProvider } from './contexts/FarmContext'
import Layout from './components/Layout'
import LoadingSpinner from './components/LoadingSpinner'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'

import PorcinosHome from './pages/porcinos/PorcinosHome'
import PorcinosLotDetail from './pages/porcinos/LotDetail'
import AddPorcinosLot from './pages/porcinos/forms/AddLot'
import AddPorcinosDailyRecord from './pages/porcinos/forms/AddDailyRecord'

import AvesHome from './pages/aves/AvesHome'
import AvesLotDetail from './pages/aves/LotDetail'
import AddAvesLot from './pages/aves/forms/AddLot'
import AddAvesDailyRecord from './pages/aves/forms/AddDailyRecord'

import PisciculturaHome from './pages/piscicultura/PisciculturaHome'
import PisciculturaLotDetail from './pages/piscicultura/LotDetail'

import GanadoHome from './pages/ganado/GanadoHome'
import GanadoLotDetail from './pages/ganado/LotDetail'

import ApiculturaHome from './pages/apicultura/ApiculturaHome'
import BeehiveDetail from './pages/apicultura/BeehiveDetail'

import FinancieroHome from './pages/financiero/FinancieroHome'
import AddTransaction from './pages/financiero/AddTransaction'
import Reports from './pages/financiero/Reports'

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <LoadingSpinner />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        element={
          <ProtectedRoute>
            <FarmProvider>
              <Layout />
            </FarmProvider>
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />

        <Route path="/porcinos" element={<PorcinosHome />} />
        <Route path="/porcinos/lots/:id" element={<PorcinosLotDetail />} />
        <Route path="/porcinos/add-lot" element={<AddPorcinosLot />} />
        <Route path="/porcinos/lots/:id/add-record" element={<AddPorcinosDailyRecord />} />

        <Route path="/aves" element={<AvesHome />} />
        <Route path="/aves/lots/:id" element={<AvesLotDetail />} />
        <Route path="/aves/add-lot" element={<AddAvesLot />} />
        <Route path="/aves/lots/:id/add-record" element={<AddAvesDailyRecord />} />

        <Route path="/piscicultura" element={<PisciculturaHome />} />
        <Route path="/piscicultura/lots/:id" element={<PisciculturaLotDetail />} />

        <Route path="/ganado" element={<GanadoHome />} />
        <Route path="/ganado/animals/:id" element={<GanadoLotDetail />} />

        <Route path="/apicultura" element={<ApiculturaHome />} />
        <Route path="/apicultura/beehives/:id" element={<BeehiveDetail />} />

        <Route path="/financiero" element={<FinancieroHome />} />
        <Route path="/financiero/add" element={<AddTransaction />} />
        <Route path="/financiero/reports" element={<Reports />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
