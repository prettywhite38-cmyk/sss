import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FiSave, FiUsers, FiMessageSquare, FiCommand, FiAlertTriangle } from 'react-icons/fi'
import api from '../utils/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import './ServerSettings.css'

export default function ServerSettings() {
  const { guildId } = useParams()
  const [settings, setSettings] = useState(null)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    fetchData()
  }, [guildId])

  const fetchData = async () => {
    try {
      const [settingsRes, statsRes] = await Promise.all([
        api.get(`/guilds/${guildId}`),
        api.get(`/stats/guild/${guildId}`)
      ])
      setSettings(settingsRes.data)
      setStats(statsRes.data)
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
        prefix: settings.prefix,
        welcome_channel: settings.welcome_channel,
        welcome_message: settings.welcome_message,
        log_channel: settings.log_channel,
        levels_enabled: settings.levels_enabled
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
    <div className="server-settings">
      <div className="page-header">
        <h1 className="page-title">Server Overview</h1>
        <p className="page-subtitle">View stats and manage general settings</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-4">
        <div className="card stat-card">
          <div className="stat-icon blue"><FiUsers /></div>
          <div>
            <div className="stat-value">{stats?.members || 0}</div>
            <div className="stat-label">Members</div>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon green"><FiCommand /></div>
          <div>
            <div className="stat-value">{stats?.commands || 0}</div>
            <div className="stat-label">Commands Used</div>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon yellow"><FiMessageSquare /></div>
          <div>
            <div className="stat-value">{stats?.topMembers?.length || 0}</div>
            <div className="stat-label">Active Members</div>
          </div>
        </div>
        <div className="card stat-card">
          <div className="stat-icon red"><FiAlertTriangle /></div>
          <div>
            <div className="stat-value">{stats?.warnings || 0}</div>
            <div className="stat-label">Warnings</div>
          </div>
        </div>
      </div>

      {/* Activity Chart */}
      {stats?.weeklyActivity?.length > 0 && (
        <div className="card chart-card">
          <div className="card-header">
            <h2 className="card-title">Weekly Activity</h2>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
                <XAxis dataKey="date" stroke="#b0b3b8" />
                <YAxis stroke="#b0b3b8" />
                <Tooltip
                  contentStyle={{ background: '#1e2746', border: '1px solid #2d3748' }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#5865f2"
                  strokeWidth={2}
                  dot={{ fill: '#5865f2' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* General Settings */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">General Settings</h2>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            <FiSave /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="settings-form">
          <div className="form-group">
            <label className="form-label">Command Prefix</label>
            <input
              type="text"
              className="form-input"
              value={settings?.prefix || '!'}
              onChange={e => setSettings({ ...settings, prefix: e.target.value })}
              maxLength={5}
            />
            <small className="form-help">Prefix for custom text commands (max 5 characters)</small>
          </div>

          <div className="form-group">
            <label className="form-label">Welcome Channel ID</label>
            <input
              type="text"
              className="form-input"
              value={settings?.welcome_channel || ''}
              onChange={e => setSettings({ ...settings, welcome_channel: e.target.value })}
              placeholder="Channel ID for welcome messages"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Welcome Message</label>
            <textarea
              className="form-textarea"
              value={settings?.welcome_message || ''}
              onChange={e => setSettings({ ...settings, welcome_message: e.target.value })}
              placeholder="Welcome {user} to {server}!"
            />
            <small className="form-help">Variables: {'{user}'}, {'{username}'}, {'{server}'}, {'{membercount}'}</small>
          </div>

          <div className="form-group">
            <label className="form-label">Mod Log Channel ID</label>
            <input
              type="text"
              className="form-input"
              value={settings?.log_channel || ''}
              onChange={e => setSettings({ ...settings, log_channel: e.target.value })}
              placeholder="Channel ID for mod logs"
            />
          </div>

          <div className="form-group toggle-group">
            <div>
              <label className="form-label">Leveling System</label>
              <small className="form-help">Enable XP and leveling for members</small>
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
        </div>
      </div>

      {/* Top Commands */}
      {stats?.topCommands?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Top Commands</h2>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Command</th>
                  <th>Uses</th>
                </tr>
              </thead>
              <tbody>
                {stats.topCommands.slice(0, 10).map((cmd, i) => (
                  <tr key={i}>
                    <td>/{cmd.command}</td>
                    <td>{cmd.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
