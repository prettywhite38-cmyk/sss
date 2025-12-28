import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FiAlertTriangle, FiTrash2 } from 'react-icons/fi'
import api from '../utils/api'
import './Moderation.css'

export default function Moderation() {
  const { guildId } = useParams()
  const [warnings, setWarnings] = useState([])
  const [searchUser, setSearchUser] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (searchUser) {
      fetchWarnings()
    } else {
      setWarnings([])
      setLoading(false)
    }
  }, [searchUser, guildId])

  const fetchWarnings = async () => {
    if (!searchUser) return
    setLoading(true)
    try {
      const response = await api.get(`/guilds/${guildId}/warnings?userId=${searchUser}`)
      setWarnings(response.data)
    } catch (error) {
      console.error('Failed to fetch warnings:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="moderation-page">
      <div className="page-header">
        <h1 className="page-title">Moderation</h1>
        <p className="page-subtitle">Manage warnings and view moderation history</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Search Warnings</h2>
        </div>

        <div className="form-group">
          <label className="form-label">User ID</label>
          <input
            type="text"
            className="form-input"
            placeholder="Enter user ID to search"
            value={searchUser}
            onChange={e => setSearchUser(e.target.value)}
          />
        </div>

        {loading && searchUser && (
          <div className="loading-inline">
            <div className="spinner"></div>
          </div>
        )}

        {!loading && warnings.length > 0 && (
          <div className="warnings-list">
            <h3>Warnings ({warnings.length})</h3>
            {warnings.map(warn => (
              <div key={warn.id} className="warning-item">
                <div className="warning-icon">
                  <FiAlertTriangle />
                </div>
                <div className="warning-content">
                  <div className="warning-header">
                    <span className="warning-id">#{warn.id}</span>
                    <span className="warning-date">
                      {new Date(warn.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="warning-reason">{warn.reason}</p>
                  <span className="warning-mod">By: {warn.moderator_id}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && searchUser && warnings.length === 0 && (
          <div className="empty-state">
            <p>No warnings found for this user.</p>
          </div>
        )}
      </div>

      <div className="info-card card">
        <h3>Moderation Commands</h3>
        <div className="commands-list">
          <div className="command-item">
            <code>/kick</code>
            <span>Kick a member from the server</span>
          </div>
          <div className="command-item">
            <code>/ban</code>
            <span>Ban a member from the server</span>
          </div>
          <div className="command-item">
            <code>/warn</code>
            <span>Warn a member</span>
          </div>
          <div className="command-item">
            <code>/timeout</code>
            <span>Timeout a member</span>
          </div>
          <div className="command-item">
            <code>/clear</code>
            <span>Delete multiple messages</span>
          </div>
          <div className="command-item">
            <code>/warnings</code>
            <span>View warnings for a user</span>
          </div>
          <div className="command-item">
            <code>/clearwarns</code>
            <span>Clear all warnings for a user</span>
          </div>
        </div>
      </div>
    </div>
  )
}
