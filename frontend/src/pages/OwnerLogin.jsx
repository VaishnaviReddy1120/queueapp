import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function OwnerLogin() {
  const [shopCode, setShopCode] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async () => {
    if (!shopCode.trim() || !pin.trim()) {
      setError('Please enter both shop code and PIN')
      return
    }
    setLoading(true)
    setError('')

    try {
      const res = await fetch('https://queueapp-backend.onrender.com/api/shop/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopCode: shopCode.toUpperCase(), pin })
      })
      const data = await res.json()

      if (data.success) {
        navigate(`/owner/dashboard/${shopCode.toUpperCase()}`, {
          state: { shop: data.shop }
        })
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError('Cannot connect to server')
    }
    setLoading(false)
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.iconWrap}>🏪</div>
        <h2 style={styles.title}>Owner Login</h2>
        <p style={styles.subtitle}>Access your queue dashboard</p>

        <div style={styles.formGroup}>
          <label style={styles.label}>Shop Code</label>
          <input
            style={styles.input}
            type="text"
            placeholder="e.g. CITYCL993"
            value={shopCode}
            onChange={(e) => setShopCode(e.target.value)}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>4-digit PIN</label>
          <input
            style={styles.input}
            type="password"
            placeholder="Enter your PIN"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          style={{ ...styles.button, opacity: loading ? 0.6 : 1 }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login →'}
        </button>

        <p style={styles.registerText}>
          New here?{' '}
          <span
            style={styles.registerLink}
            onClick={() => navigate('/owner/register')}
          >
            Register your shop
          </span>
        </p>

        <p
          style={styles.backLink}
          onClick={() => navigate('/')}
        >
          ← Back to home
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f0f0f 0%, #1a1a2e 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  card: {
    background: '#1e1e1e',
    border: '1px solid #2a2a2a',
    borderRadius: '16px',
    padding: '2rem',
    width: '100%',
    maxWidth: '400px',
    textAlign: 'center',
  },
  iconWrap: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: '600',
    marginBottom: '0.4rem',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#888',
    marginBottom: '1.5rem',
  },
  formGroup: {
    marginBottom: '1rem',
    textAlign: 'left',
  },
  label: {
    display: 'block',
    fontSize: '0.8rem',
    color: '#888',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '10px',
    border: '1px solid #333',
    background: '#2a2a2a',
    color: '#ffffff',
    fontSize: '0.95rem',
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
    marginBottom: '1rem',
  },
  registerText: {
    fontSize: '0.875rem',
    color: '#666',
    marginBottom: '0.75rem',
  },
  registerLink: {
    color: '#00d4aa',
    cursor: 'pointer',
  },
  backLink: {
    fontSize: '0.875rem',
    color: '#555',
    cursor: 'pointer',
  },
}

export default OwnerLogin