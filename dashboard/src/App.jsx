import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Home from './pages/Home'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ServerSettings from './pages/ServerSettings'
import Moderation from './pages/Moderation'
import Leveling from './pages/Leveling'
import AutoMod from './pages/AutoMod'
import Commands from './pages/Commands'
import Logs from './pages/Logs'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="server/:guildId" element={<ServerSettings />} />
        <Route path="server/:guildId/moderation" element={<Moderation />} />
        <Route path="server/:guildId/leveling" element={<Leveling />} />
        <Route path="server/:guildId/automod" element={<AutoMod />} />
        <Route path="server/:guildId/commands" element={<Commands />} />
        <Route path="server/:guildId/logs" element={<Logs />} />
      </Route>
    </Routes>
  )
}

export default App
