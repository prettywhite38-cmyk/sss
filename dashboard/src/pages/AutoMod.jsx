import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FiSave, FiPlus, FiX } from 'react-icons/fi'
import api from '../utils/api'
import './AutoMod.css'

export default function AutoMod() {
  const { guildId } = useParams()
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)
  const [newWord, setNewWord] = useState('')

  useEffect(() => {
    fetchSettings()
  }, [guildId])

  const fetchSettings = async () => {
    try {
      const response = await api.get(`/guilds/${guildId}/automod`)
      const data = response.data
      // Parse banned words JSON
      data.bannedWords = data.banned_words ? JSON.parse(data.banned_words) : []
      setSettings(data)
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.patch(`/guilds/${guildId}/automod`, {
        anti_spam: settings.anti_spam,
        anti_links: settings.anti_links,
        anti_invites: settings.anti_invites,
        banned_words: JSON.stringify(settings.bannedWords)
      })
      setMessage({ type: 'success', text: 'Settings saved successfully!' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to save settings.' })
    } finally {
      setSaving(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const addWord = () => {
    if (newWord.trim() && !settings.bannedWords.includes(newWord.trim().toLowerCase())) {
      setSettings({
        ...settings,
        bannedWords: [...settings.bannedWords, newWord.trim().toLowerCase()]
      })
      setNewWord('')
    }
  }

  const removeWord = (word) => {
    setSettings({
      ...settings,
      bannedWords: settings.bannedWords.filter(w => w !== word)
    })
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="automod-page">
      <div className="page-header">
        <h1 className="page-title">Auto-Moderation</h1>
        <p className="page-subtitle">Configure automatic moderation features</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Auto-Mod Settings</h2>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            <FiSave /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        <div className="automod-toggles">
          <div className="toggle-card">
            <div className="toggle-info">
              <h3>Anti-Spam</h3>
              <p>Delete messages from users sending too fast</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings?.anti_spam === 1}
                onChange={e => setSettings({ ...settings, anti_spam: e.target.checked ? 1 : 0 })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="toggle-card">
            <div className="toggle-info">
              <h3>Anti-Links</h3>
              <p>Delete messages containing links</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings?.anti_links === 1}
                onChange={e => setSettings({ ...settings, anti_links: e.target.checked ? 1 : 0 })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="toggle-card">
            <div className="toggle-info">
              <h3>Anti-Invites</h3>
              <p>Delete Discord invite links</p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={settings?.anti_invites === 1}
                onChange={e => setSettings({ ...settings, anti_invites: e.target.checked ? 1 : 0 })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>

      {/* Banned Words */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Banned Words</h2>
        </div>

        <div className="add-word-form">
          <input
            type="text"
            className="form-input"
            placeholder="Add a banned word..."
            value={newWord}
            onChange={e => setNewWord(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && addWord()}
          />
          <button className="btn btn-primary" onClick={addWord}>
            <FiPlus /> Add
          </button>
        </div>

        <div className="banned-words-list">
          {settings?.bannedWords?.length > 0 ? (
            settings.bannedWords.map(word => (
              <div key={word} className="word-tag">
                <span>{word}</span>
                <button onClick={() => removeWord(word)}>
                  <FiX />
                </button>
              </div>
            ))
          ) : (
            <p className="empty-text">No banned words configured.</p>
          )}
        </div>
      </div>
    </div>
  )
}
