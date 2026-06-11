import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'

function QueueStatus() {
  const { shopCode, tokenNumber } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const customerName = location.state?.customerName || 'Customer'
  const [position, setPosition] = useState(location.state?.position || 1)
  const [estimatedWait, setEstimatedWait] = useState(location.state?.estimatedWait || 10)
  const [isCalled, setIsCalled] = useState(false)
  const [queue, setQueue] = useState([])

  useEffect(() => {
    // connect to socket.io server
    const socket = io('https://queueapp-backend.onrender.com')

    // join this shop's room to get live updates
    socket.on('connect', () => {
      socket.emit('join-shop-room', shopCode)
    })

    // when queue updates — recalculate our position
    socket.on('queue-updated', (updatedQueue) => {
      setQueue(updatedQueue)
      const myToken = updatedQueue.find(t => t.tokenNumber === parseInt(tokenNumber))

      if (!myToken) {
        // our token is no longer in waiting — we got called!
        setIsCalled(true)
        setPosition(0)
      } else {
        const newPosition = updatedQueue.indexOf(myToken) + 1
        setPosition(newPosition)
        setEstimatedWait(newPosition * 10)
      }
    })

    return () => socket.disconnect()
  }, [shopCode, tokenNumber])

  // called screen
  if (isCalled) {
    return (
      <div style={styles.container}>
        <div style={styles.calledCard}>
          <div style={styles.calledIcon}>🎉</div>
          <h2 style={styles.calledTitle}>It's your turn!</h2>
          <p style={styles.calledSubtitle}>Please proceed to the counter</p>
          <p style={styles.tokenBig}>Token #{tokenNumber}</p>
          <button style={styles.button} onClick={() => navigate('/')}>
            Done
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* TOKEN */}
        <div style={styles.tokenSection}>
          <p style={styles.tokenLabel}>Your Token</p>
          <div style={styles.tokenNumber}>#{tokenNumber}</div>
          <p style={styles.customerName}>Hello, {customerName}! 👋</p>
        </div>

        {/* POSITION */}
        <div style={styles.statsRow}>
          <div style={styles.statBox}>
            <p style={styles.statValue}>{position}</p>
            <p style={styles.statLabel}>Position</p>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statBox}>
            <p style={styles.statValue}>~{estimatedWait}</p>
            <p style={styles.statLabel}>Min wait</p>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statBox}>
            <p style={styles.statValue}>{queue.length || position}</p>
            <p style={styles.statLabel}>In queue</p>
          </div>
        </div>

        {/* LIVE INDICATOR */}
        <div style={styles.liveRow}>
          <span style={styles.liveDot} />
          <span style={styles.liveText}>Live updates via WebSocket</span>
        </div>

        <p style={styles.hint}>
          You can leave this page and come back — your token is saved.
        </p>

        <button
          style={styles.leaveButton}
          onClick={() => navigate('/')}
        >
          Leave Queue
        </button>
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
    textAlign: 'center',
  },
  tokenSection: {
    marginBottom: '2rem',
  },
  tokenLabel: {
    fontSize: '0.875rem',
    color: '#888',
    marginBottom: '0.5rem',
  },
  tokenNumber: {
    fontSize: '4rem',
    fontWeight: '700',
    color: '#00d4aa',
    lineHeight: '1',
    marginBottom: '0.5rem',
  },
  customerName: {
    fontSize: '1rem',
    color: '#ccc',
  },
  statsRow: {
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    background: '#2a2a2a',
    borderRadius: '12px',
    padding: '1.25rem',
    marginBottom: '1.5rem',
  },
  statBox: {
    textAlign: 'center',
  },
  statValue: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: '0.75rem',
    color: '#888',
    marginTop: '4px',
  },
  statDivider: {
    width: '1px',
    height: '40px',
    background: '#333',
  },
  liveRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginBottom: '1rem',
  },
  liveDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#00d4aa',
    display: 'inline-block',
    animation: 'pulse 1.5s infinite',
  },
  liveText: {
    fontSize: '0.75rem',
    color: '#00d4aa',
  },
  hint: {
    fontSize: '0.8rem',
    color: '#666',
    marginBottom: '1.5rem',
    lineHeight: '1.5',
  },
  leaveButton: {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: '1px solid #333',
    background: 'transparent',
    color: '#888',
    fontSize: '0.95rem',
    cursor: 'pointer',
  },
  calledCard: {
    background: '#1e1e1e',
    border: '1px solid #00d4aa',
    borderRadius: '16px',
    padding: '2.5rem',
    width: '100%',
    maxWidth: '420px',
    textAlign: 'center',
  },
  calledIcon: {
    fontSize: '4rem',
    marginBottom: '1rem',
  },
  calledTitle: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#00d4aa',
    marginBottom: '0.5rem',
  },
  calledSubtitle: {
    color: '#888',
    marginBottom: '1rem',
  },
  tokenBig: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: '1.5rem',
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
  },
}

export default QueueStatus