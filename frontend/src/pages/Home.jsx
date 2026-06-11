import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function Home() {
  const [shopCode, setShopCode] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleJoin = () => {
    if (!shopCode.trim()) {
      setError('Please enter a shop code')
      return
    }
    navigate(`/join/${shopCode.toUpperCase()}`)
  }

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <h1 style={styles.logo}>⏱ QueueEase</h1>
        <p style={styles.tagline}>Skip the wait. Join smart.</p>
      </div>

      {/* MAIN CARD */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Join a Queue</h2>
        <p style={styles.cardSubtitle}>Enter the shop code to get your token</p>

        <input
          style={styles.input}
          type="text"
          placeholder="Enter shop code e.g. CITYCL993"
          value={shopCode}
          onChange={(e) => setShopCode(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
        />

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.button} onClick={handleJoin}>
          Find Queue →
        </button>
      </div>

      {/* OWNER LINK */}
      <p style={styles.ownerText}>
        Are you a shop owner?{' '}
        <span
          style={styles.ownerLink}
          onClick={() => navigate('/owner/login')}
        >
          Login here
        </span>
      </p>

      {/* HOW IT WORKS */}
      <div style={styles.steps}>
        <div style={styles.step}>
          <span style={styles.stepIcon}>📱</span>
          <p style={styles.stepText}>Scan QR or enter code</p>
        </div>
        <div style={styles.step}>
          <span style={styles.stepIcon}>🎫</span>
          <p style={styles.stepText}>Get your token</p>
        </div>
        <div style={styles.step}>
          <span style={styles.stepIcon}>⚡</span>
          <p style={styles.stepText}>Track live position</p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2.5rem',
  },
  logo: {
    fontSize: '2.5rem',
    fontWeight: '700',
    color: '#00d4aa',
    marginBottom: '0.5rem',
  },
  tagline: {
    fontSize: '1rem',
    color: '#888',
  },
  card: {
    background: '#1e1e1e',
    border: '1px solid #2a2a2a',
    borderRadius: '16px',
    padding: '2rem',
    width: '100%',
    maxWidth: '420px',
    marginBottom: '1.5rem',
  },
  cardTitle: {
    fontSize: '1.4rem',
    fontWeight: '600',
    marginBottom: '0.4rem',
    color: '#ffffff',
  },
  cardSubtitle: {
    fontSize: '0.875rem',
    color: '#888',
    marginBottom: '1.5rem',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '10px',
    border: '1px solid #333',
    background: '#2a2a2a',
    color: '#ffffff',
    fontSize: '0.95rem',
    marginBottom: '0.75rem',
    outline: 'none',
  },
  error: {
    color: '#ff6b6b',
    fontSize: '0.8rem',
    marginBottom: '0.75rem',
  },
  button: {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: 'none',
    background: 'linear-gradient(135deg, #00d4aa, #0099ff)',
    color: '#ffffff',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  ownerText: {
    fontSize: '0.875rem',
    color: '#666',
    marginBottom: '2rem',
  },
  ownerLink: {
    color: '#00d4aa',
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  steps: {
    display: 'flex',
    gap: '2rem',
    justifyContent: 'center',
  },
  step: {
    textAlign: 'center',
  },
  stepIcon: {
    fontSize: '1.5rem',
    display: 'block',
    marginBottom: '0.4rem',
  },
  stepText: {
    fontSize: '0.75rem',
    color: '#666',
  },
}

export default Home