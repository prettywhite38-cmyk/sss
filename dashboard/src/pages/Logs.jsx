import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FiSearch, FiUser, FiShield, FiClock } from 'react-icons/fi'
import api from '../utils/api'
import './Logs.css'

const actionIcons = {
  KICK: '👢',
  BAN: '🔨',
  UNBAN: '🔓',
  WARN: '⚠️',
  TIMEOUT: '⏰',
  CLEAR_WARNINGS: '🧹',
  CLEAR_MESSAGES: '🗑️'
}

const actionColors = {
  KICK: 'yellow',
  BAN: 'red',
  UNBAN: 'green',
  WARN: 'yellow',
  TIMEOUT: 'yellow',
  CLEAR_WARNINGS: 'blue',
  CLEAR_MESSAGES: 'blue'
}

export default function Logs() {
  const { guildId } = useParams()
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    fetchLogs()
  }, [guildId])

  const fetchLogs = async () => {
    try {
      const response = await api.get(`/guilds/${guildId}/modlogs?limit=100`)
      setLogs(response.data)
    } catch (error) {
      console.error('Failed to fetch logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter(log =>
    log.action.toLowerCase().includes(filter.toLowerCase()) ||
    log.reason?.toLowerCase().includes(filter.toLowerCase()) ||
    log.moderator_id.includes(filter) ||
    log.target_id?.includes(filter)
  )

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="logs-page">
      <div className="page-header">
        <h1 className="page-title">Moderation Logs</h1>
        <p className="page-subtitle">View all moderation actions taken in this server</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Logs</h2>
          <div className="search-box">
            <FiSearch />
            <input
              type="text"
              placeholder="Search logs..."
              value={filter}
              onChange={e => setFilter(e.target.value)}
            />
          </div>
        </div>

        {filteredLogs.length > 0 ? (
          <div className="logs-list">
            {filteredLogs.map(log => (
              <div key={log.id} className="log-item">
                <div className={`log-icon ${actionColors[log.action] || 'blue'}`}>
                  {actionIcons[log.action] || '📝'}
                </div>
                <div className="log-content">
                  <div className="log-header">
                    <span className="log-action">{log.action}</span>
                    <span className="log-time">
                      <FiClock /> {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="log-reason">{log.reason || 'No reason provided'}</p>
                  <div className="log-users">
                    <span><FiShield /> Mod: {log.moderator_id}</span>
                    {log.target_id && <span><FiUser /> Target: {log.target_id}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            {filter ? (
              <p>No logs match your search.</p>
            ) : (
              <p>No moderation logs yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
