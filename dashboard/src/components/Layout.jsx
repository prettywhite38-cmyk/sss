import { Outlet, Link, useLocation, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  FiHome, FiSettings, FiShield, FiAward, FiZap,
  FiTerminal, FiFileText, FiLogOut, FiMenu, FiX
} from 'react-icons/fi'
import { useState } from 'react'
import './Layout.css'

const navigation = [
  { name: 'Overview', path: '', icon: FiHome },
  { name: 'Settings', path: '', icon: FiSettings, exact: true },
  { name: 'Moderation', path: '/moderation', icon: FiShield },
  { name: 'Leveling', path: '/leveling', icon: FiAward },
  { name: 'Auto-Mod', path: '/automod', icon: FiZap },
  { name: 'Commands', path: '/commands', icon: FiTerminal },
  { name: 'Logs', path: '/logs', icon: FiFileText },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const { guildId } = useParams()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const currentGuild = user?.guilds?.find(g => g.id === guildId)

  return (
    <div className="layout">
      {/* Mobile header */}
      <header className="mobile-header">
        <button className="menu-btn" onClick={() => setSidebarOpen(!sidebarOpen)}>
          {sidebarOpen ? <FiX /> : <FiMenu />}
        </button>
        <span className="logo">Bot Dashboard</span>
        <div className="user-avatar-small">
          <img src={user?.avatarURL} alt={user?.username} />
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <Link to="/dashboard" className="logo">
            <div className="logo-icon">B</div>
            <span>Bot Dashboard</span>
          </Link>
        </div>

        {/* Server selector */}
        {guildId && currentGuild && (
          <div className="current-server">
            {currentGuild.iconURL ? (
              <img src={currentGuild.iconURL} alt={currentGuild.name} />
            ) : (
              <div className="server-icon-placeholder">
                {currentGuild.name.charAt(0)}
              </div>
            )}
            <div className="server-info">
              <span className="server-name">{currentGuild.name}</span>
              <Link to="/dashboard" className="change-server">Change server</Link>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="sidebar-nav">
          {guildId ? (
            navigation.map(item => {
              const path = item.exact
                ? `/dashboard/server/${guildId}`
                : `/dashboard/server/${guildId}${item.path}`
              const isActive = location.pathname === path

              return (
                <Link
                  key={item.name}
                  to={path}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon />
                  <span>{item.name}</span>
                </Link>
              )
            })
          ) : (
            <Link to="/dashboard" className="nav-item active">
              <FiHome />
              <span>Select Server</span>
            </Link>
          )}
        </nav>

        {/* User section */}
        <div className="sidebar-footer">
          <div className="user-info">
            <img src={user?.avatarURL} alt={user?.username} className="user-avatar" />
            <div className="user-details">
              <span className="user-name">{user?.username}</span>
              <span className="user-tag">#{user?.discriminator || '0'}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={logout} title="Logout">
            <FiLogOut />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="main-content">
        <Outlet />
      </main>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  )
}
