import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiPlus, FiSettings, FiExternalLink } from 'react-icons/fi'
import api from '../utils/api'
import './Dashboard.css'

export default function Dashboard() {
  const { user } = useAuth()
  const [guilds, setGuilds] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchGuilds()
  }, [])

  const fetchGuilds = async () => {
    try {
      const response = await api.get('/guilds')
      setGuilds(response.data)
    } catch (error) {
      console.error('Failed to fetch guilds:', error)
    } finally {
      setLoading(false)
    }
  }

  const getBotInviteUrl = (guildId) => {
    const clientId = import.meta.env.VITE_CLIENT_ID || 'YOUR_CLIENT_ID'
    return `https://discord.com/oauth2/authorize?client_id=${clientId}&permissions=8&scope=bot%20applications.commands&guild_id=${guildId}`
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading servers...</p>
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <h1 className="page-title">Select a Server</h1>
        <p className="page-subtitle">Choose a server to manage from the list below</p>
      </div>

      <div className="servers-grid">
        {guilds.map(guild => (
          <div key={guild.id} className={`server-card ${!guild.botInGuild ? 'inactive' : ''}`}>
            <div className="server-icon">
              {guild.iconURL ? (
                <img src={guild.iconURL} alt={guild.name} />
              ) : (
                <div className="server-icon-placeholder">
                  {guild.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="server-info">
              <h3 className="server-name">{guild.name}</h3>
              {guild.owner && <span className="badge badge-info">Owner</span>}
            </div>
            <div className="server-actions">
              {guild.botInGuild ? (
                <Link to={`/dashboard/server/${guild.id}`} className="btn btn-primary">
                  <FiSettings /> Manage
                </Link>
              ) : (
                <a
                  href={getBotInviteUrl(guild.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                >
                  <FiPlus /> Add Bot
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {guilds.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📭</div>
          <h3>No servers found</h3>
          <p>You don't have admin permissions in any servers, or try refreshing the page.</p>
        </div>
      )}
    </div>
  )
}
