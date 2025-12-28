import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { FiZap, FiShield, FiAward, FiSettings, FiArrowRight } from 'react-icons/fi'
import './Home.css'

const features = [
  {
    icon: FiShield,
    title: 'Moderation',
    description: 'Powerful moderation tools including kick, ban, warn, timeout, and auto-mod features.'
  },
  {
    icon: FiAward,
    title: 'Leveling System',
    description: 'Engage your community with XP and leveling. Reward active members automatically.'
  },
  {
    icon: FiZap,
    title: 'Auto-Moderation',
    description: 'Automatic spam detection, link filtering, invite blocking, and banned word filtering.'
  },
  {
    icon: FiSettings,
    title: 'Web Dashboard',
    description: 'Easy-to-use web dashboard to configure all bot settings without commands.'
  }
]

export default function Home() {
  const { user, login } = useAuth()

  return (
    <div className="home">
      {/* Hero Section */}
      <header className="hero">
        <nav className="hero-nav">
          <div className="hero-logo">
            <div className="logo-icon">B</div>
            <span>Discord Bot</span>
          </div>
          <div className="hero-actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary">
                Dashboard <FiArrowRight />
              </Link>
            ) : (
              <button onClick={login} className="btn btn-primary">
                Login with Discord
              </button>
            )}
          </div>
        </nav>

        <div className="hero-content">
          <h1 className="hero-title">
            The All-in-One Discord Bot
          </h1>
          <p className="hero-subtitle">
            Powerful moderation, leveling, auto-mod, and more. Everything you need to manage your Discord server.
          </p>
          <div className="hero-buttons">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Open Dashboard <FiArrowRight />
              </Link>
            ) : (
              <button onClick={login} className="btn btn-primary btn-lg">
                Get Started <FiArrowRight />
              </button>
            )}
            <a href="#features" className="btn btn-secondary btn-lg">
              Learn More
            </a>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section id="features" className="features">
        <h2 className="section-title">Powerful Features</h2>
        <p className="section-subtitle">Everything you need to manage your Discord community</p>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon">
                <feature.icon />
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta">
        <h2>Ready to get started?</h2>
        <p>Add the bot to your server and start managing your community today.</p>
        {user ? (
          <Link to="/dashboard" className="btn btn-primary btn-lg">
            Open Dashboard
          </Link>
        ) : (
          <button onClick={login} className="btn btn-primary btn-lg">
            Login with Discord
          </button>
        )}
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2024 Discord Bot Dashboard. All rights reserved.</p>
      </footer>
    </div>
  )
}
