import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function OwnerRegister() {
  const [shopName, setShopName] = useState('')
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRegister = async () => {
    if (!shopName.trim() || !pin.trim()) {
      setError('Please fill all fields')
      return
    }
    if (pin.length !== 4) {
      setError('PIN must be exactly 4 digits')
      return
    }
    if (pin !== confirmPin) {
      setError('PINs do not match')
      return
    }

    setLoading(true)
    setError('')

    try {
      const res = await fetch('https://queueapp-backend.onrender.com/api/shop/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopName, pin })
      })
      const data = await res.json()

      if (data.success) {
        navigate('/owner/login', {
          state: {
            message: `Shop registered! Your code is ${data.shopCode} — save this!`,
            shopCode: data.shopCode
          }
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
        <h2 style={styles.title}>Register Your Shop</h2>
        <p style={styles.subtitle}>Create your queue in 30 seconds</p>

        <div style={styles.formGroup}>
          <label style={styles.label}>Shop / Clinic Name</label>
          <input
            style={styles.input}
            type="text"
            placeholder="e.g. City Clinic, Royal Cuts"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>4-digit PIN</label>
          <input
            style={styles.input}
            type="password"
            placeholder="Choose a 4-digit PIN"
            maxLength={4}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Confirm PIN</label>
          <input
            style={styles.input}
            type="password"
            placeholder="Repeat your PIN"
            maxLength={4}
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRegister()}
          />
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <button
          style={{ ...styles.button, opacity: loading ? 0.6 : 1 }}
          onClick={handleRegister}
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Shop →'}
        </button>

        <p
          style={styles.backLink}
          onClick={() => navigate('/owner/login')}
        >
          Already registered? Login here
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
  backLink: {
    fontSize: '0.875rem',
    color: '#00d4aa',
    cursor: 'pointer',
  },
}

export default OwnerRegister