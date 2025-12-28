import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FiPlus, FiTrash2, FiEdit2 } from 'react-icons/fi'
import api from '../utils/api'
import './Commands.css'

export default function Commands() {
  const { guildId } = useParams()
  const [commands, setCommands] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', response: '' })
  const [message, setMessage] = useState(null)

  useEffect(() => {
    fetchCommands()
  }, [guildId])

  const fetchCommands = async () => {
    try {
      const response = await api.get(`/guilds/${guildId}/customcommands`)
      setCommands(response.data)
    } catch (error) {
      console.error('Failed to fetch commands:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    if (!formData.name.trim() || !formData.response.trim()) {
      setMessage({ type: 'error', text: 'Name and response are required.' })
      return
    }

    try {
      await api.post(`/guilds/${guildId}/customcommands`, formData)
      setMessage({ type: 'success', text: 'Command created!' })
      setFormData({ name: '', response: '' })
      setShowForm(false)
      fetchCommands()
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to create command.' })
    }
    setTimeout(() => setMessage(null), 3000)
  }

  const handleDelete = async (name) => {
    if (!confirm(`Delete command "${name}"?`)) return

    try {
      await api.delete(`/guilds/${guildId}/customcommands/${name}`)
      setMessage({ type: 'success', text: 'Command deleted!' })
      fetchCommands()
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete command.' })
    }
    setTimeout(() => setMessage(null), 3000)
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="commands-page">
      <div className="page-header">
        <h1 className="page-title">Custom Commands</h1>
        <p className="page-subtitle">Create and manage custom text commands</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Commands</h2>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            <FiPlus /> New Command
          </button>
        </div>

        {showForm && (
          <div className="new-command-form">
            <div className="form-group">
              <label className="form-label">Command Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="hello"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
              <small className="form-help">Without prefix. Users will type !hello</small>
            </div>
            <div className="form-group">
              <label className="form-label">Response</label>
              <textarea
                className="form-textarea"
                placeholder="Hello {user}!"
                value={formData.response}
                onChange={e => setFormData({ ...formData, response: e.target.value })}
              />
              <small className="form-help">Variables: {'{user}'}, {'{username}'}, {'{server}'}, {'{channel}'}, {'{membercount}'}</small>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleCreate}>
                Create Command
              </button>
              <button className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {commands.length > 0 ? (
          <div className="commands-list">
            {commands.map(cmd => (
              <div key={cmd.id} className="command-item">
                <div className="command-info">
                  <code>!{cmd.name}</code>
                  <p>{cmd.response.length > 100 ? cmd.response.substring(0, 100) + '...' : cmd.response}</p>
                </div>
                <button
                  className="btn btn-danger"
                  onClick={() => handleDelete(cmd.name)}
                >
                  <FiTrash2 />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <p>No custom commands yet. Create your first one!</p>
          </div>
        )}
      </div>
    </div>
  )
}
