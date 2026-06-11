import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

function JoinQueue() {
  const { shopCode } = useParams()
  const navigate = useNavigate()
  const [customerName, setCustomerName] = useState('')
  const [shop, setShop] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // check if shop exists when page loads
  useEffect(() => {
    const checkShop = async () => {
      try {
        const res = await fetch(`https://queueapp-backend.onrender.com/api/queue/${shopCode}`)
        const data = await res.json()
        if (data.success) {
          setShop(data.shop)
        } else {
          setError('Shop not found')
        }
      } catch (err) {
        setError('Cannot connect to server')
      }
    }
    checkShop()
  }, [shopCode])

  const handleJoin = async () => {
    if (!customerName.trim()) {
      setError('Please enter your name')
      return
    }
    setLoading(true)
    setError('')

    try {
      const res = await fetch('https://queueapp-backend.onrender.com/api/queue/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopCode, customerName })
      })
      const data = await res.json()

      if (data.success) {
        // go to status page with token number
        navigate(`/status/${shopCode}/${data.tokenNumber}`, {
          state: {
            customerName,
            position: data.position,
            estimatedWait: data.estimatedWait
          }
        })
      } else {
        setError(data.message)
      }
    } catch (err) {
      setError('Something went wrong. Try again.')
    }
    setLoading(false)
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* SHOP INFO */}
        <div style={styles.shopBadge}>
          <span style={styles.shopIcon}>🏥</span>
          <div>
            <p style={styles.shopName}>{shop ? shop.shopName : shopCode}</p>
            <p style={styles.shopCode}>Code: {shopCode}</p>
          </div>
        </div>

        {/* STATUS */}
        {shop && (
          <div style={{
            ...styles.statusBadge,
            background: shop.isOpen ? '#00d4aa22' : '#ff6b6b22',
            border: `1px solid ${shop.isOpen ? '#00d4aa' : '#ff6b6b'}`,
            color: shop.isOpen ? '#00d4aa' : '#ff6b6b'
          }}>
            {shop.isOpen ? '🟢 Queue is Open' : '🔴 Queue is Closed'}
          </div>
        )}

        <h2 style={styles.title}>Enter your name</h2>
        <p style={styles.subtitle}>You'll get a token number to track your position</p>

        <input
          style={styles.input}
          type="text"
          placeholder="Your name e.g. Rahul"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
        />

        {error && <p style={styles.error}>{error}</p>}

        <button
          style={{
            ...styles.button,
            opacity: loading || !shop?.isOpen ? 0.6 : 1
          }}
          onClick={handleJoin}
          disabled={loading || !shop?.isOpen}
        >
          {loading ? 'Joining...' : 'Join Queue →'}
        </button>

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
    maxWidth: '420px',
  },
  shopBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: '#2a2a2a',
    borderRadius: '10px',
    padding: '12px',
    marginBottom: '1rem',
  },
  shopIcon: {
    fontSize: '2rem',
  },
  shopName: {
    fontWeight: '600',
    fontSize: '1rem',
    color: '#ffffff',
  },
  shopCode: {
    fontSize: '0.75rem',
    color: '#888',
  },
  statusBadge: {
    textAlign: 'center',
    padding: '8px',
    borderRadius: '8px',
    fontSize: '0.875rem',
    fontWeight: '500',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.3rem',
    fontWeight: '600',
    marginBottom: '0.4rem',
  },
  subtitle: {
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
    marginBottom: '1rem',
  },
  backLink: {
    textAlign: 'center',
    color: '#666',
    fontSize: '0.875rem',
    cursor: 'pointer',
  },
}

export default JoinQueue