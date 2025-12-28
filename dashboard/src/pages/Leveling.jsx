import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FiTrendingUp, FiSave } from 'react-icons/fi'
import api from '../utils/api'
import './Leveling.css'

export default function Leveling() {
  const { guildId } = useParams()
  const [leaderboard, setLeaderboard] = useState([])
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    fetchData()
  }, [guildId])

  const fetchData = async () => {
    try {
      const [leaderboardRes, settingsRes] = await Promise.all([
        api.get(`/guilds/${guildId}/leaderboard`),
        api.get(`/guilds/${guildId}`)
      ])
      setLeaderboard(leaderboardRes.data)
      setSettings(settingsRes.data)
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.patch(`/guilds/${guildId}`, {
        levels_enabled: settings.levels_enabled,
        level_up_channel: settings.level_up_channel,
        level_up_message: settings.level_up_message
      })
      setMessage({ type: 'success', text: 'Settings saved successfully!' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save settings.' })
    } finally {
      setSaving(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="leveling-page">
      <div className="page-header">
        <h1 className="page-title">Leveling</h1>
        <p className="page-subtitle">Configure XP and leveling settings</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Settings */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Leveling Settings</h2>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            <FiSave /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="settings-form">
          <div className="form-group toggle-group">
            <div>
              <label className="form-label">Enable Leveling</label>
              <small className="form-help">Users will earn XP for sending messages</small>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings?.levels_enabled === 1}
                onChange={e => setSettings({ ...settings, levels_enabled: e.target.checked ? 1 : 0 })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="form-group">
            <label className="form-label">Level Up Channel ID</label>
            <input
              type="text"
              className="form-input"
              value={settings?.level_up_channel || ''}
              onChange={e => setSettings({ ...settings, level_up_channel: e.target.value })}
              placeholder="Leave empty for same channel"
            />
            <small className="form-help">Channel ID where level up messages are sent</small>
          </div>

          <div className="form-group">
            <label className="form-label">Level Up Message</label>
            <textarea
              className="form-textarea"
              value={settings?.level_up_message || ''}
              onChange={e => setSettings({ ...settings, level_up_message: e.target.value })}
              placeholder="Congratulations {user}! You reached level {level}!"
            />
            <small className="form-help">Variables: {'{user}'}, {'{level}'}</small>
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Leaderboard</h2>
        </div>

        {leaderboard.length > 0 ? (
          <div className="leaderboard">
            {leaderboard.map((member, index) => (
              <div key={member.user_id} className="leaderboard-item">
                <div className={`rank ${index < 3 ? `rank-${index + 1}` : ''}`}>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                </div>
                <div className="member-info">
                  <span className="member-id">{member.user_id}</span>
                  <div className="member-stats">
                    <span>Level {member.level}</span>
                    <span>{member.xp.toLocaleString()} XP</span>
                    <span>{member.messages.toLocaleString()} messages</span>
                  </div>
                </div>
                <div className="level-badge">
                  <FiTrendingUp />
                  Lvl {member.level}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No leveling data yet. Users will appear here as they send messages.</p>
          </div>
        )}
      </div>
    </div>
  )
}
