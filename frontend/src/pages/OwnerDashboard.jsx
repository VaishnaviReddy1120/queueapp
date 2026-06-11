import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'
import { QRCodeSVG as QRCode } from 'qrcode.react'

function OwnerDashboard() {
  const { shopCode } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const [shop, setShop] = useState(location.state?.shop || null)
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [showQR, setShowQR] = useState(false)

  const joinUrl = `${window.location.origin}/join/${shopCode}`

  // fetch queue from backend
  const fetchQueue = async () => {
    try {
      const res = await fetch(`https://queueapp-backend.onrender.com/api/queue/${shopCode}`)
      const data = await res.json()
      if (data.success) {
        setQueue(data.queue)
        setShop(data.shop)
      }
    } catch (err) {
      console.log('fetch error', err)
    }
  }

  useEffect(() => {
    fetchQueue()

    // connect to socket.io
    const socket = io('https://queueapp-backend.onrender.com')
    socket.on('connect', () => {
      socket.emit('join-shop-room', shopCode)
    })

    // when queue updates — refresh
    socket.on('queue-updated', (updatedQueue) => {
      setQueue(updatedQueue)
    })

    return () => socket.disconnect()
  }, [shopCode])

  // toggle queue open/close
  const handleToggle = async () => {
    try {
      const res = await fetch('https://queueapp-backend.onrender.com/api/shop/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopCode })
      })
      const data = await res.json()
      if (data.success) {
        setShop(prev => ({ ...prev, isOpen: data.isOpen }))
        setMessage(data.isOpen ? '✓ Queue opened' : '✓ Queue closed')
        setTimeout(() => setMessage(''), 2000)
      }
    } catch (err) {
      setMessage('Error toggling queue')
    }
  }

  // call next customer
  const handleNext = async () => {
    setLoading(true)
    try {
      const res = await fetch('https://queueapp-backend.onrender.com/api/queue/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopCode })
      })
      const data = await res.json()
      if (data.success) {
        setMessage(`📢 Calling ${data.calledCustomer} — Token #${data.tokenNumber}`)
        setTimeout(() => setMessage(''), 3000)
      } else {
        setMessage(data.message)
        setTimeout(() => setMessage(''), 2000)
      }
    } catch (err) {
      setMessage('Error calling next')
    }
    setLoading(false)
  }

  // mark no show
  const handleNoShow = async () => {
    try {
      const res = await fetch('https://queueapp-backend.onrender.com/api/queue/noshow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shopCode })
      })
      const data = await res.json()
      if (data.success) {
        setMessage('✓ Marked as no show')
        setTimeout(() => setMessage(''), 2000)
      }
    } catch (err) {
      setMessage('Error marking no show')
    }
  }

  return (
    <div style={styles.container}>
      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.shopName}>{shop?.shopName || shopCode}</h1>
          <p style={styles.shopCode}>Code: {shopCode}</p>
        </div>
        <div style={styles.headerRight}>
          <div style={{
            ...styles.statusBadge,
            background: shop?.isOpen ? '#00d4aa22' : '#ff6b6b22',
            color: shop?.isOpen ? '#00d4aa' : '#ff6b6b',
            border: `1px solid ${shop?.isOpen ? '#00d4aa' : '#ff6b6b'}`
          }}>
            {shop?.isOpen ? '🟢 Open' : '🔴 Closed'}
          </div>
          <button
            style={styles.logoutBtn}
            onClick={() => navigate('/owner/login')}
          >
            Logout
          </button>
        </div>
      </div>

      {/* MESSAGE */}
      {message && <div style={styles.messageBox}>{message}</div>}

      {/* STATS ROW */}
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <p style={styles.statValue}>{queue.length}</p>
          <p style={styles.statLabel}>Waiting</p>
        </div>
        <div style={styles.statCard}>
          <p style={styles.statValue}>~{queue.length * 10}</p>
          <p style={styles.statLabel}>Min total</p>
        </div>
        <div style={styles.statCard}>
          <p style={styles.statValue}>
            {queue.length > 0 ? `#${queue[0].tokenNumber}` : '--'}
          </p>
          <p style={styles.statLabel}>Next token</p>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div style={styles.actionsRow}>
        <button
          style={{
            ...styles.actionBtn,
            background: 'linear-gradient(135deg, #00d4aa, #0099ff)',
            opacity: loading ? 0.6 : 1
          }}
          onClick={handleNext}
          disabled={loading}
        >
          📢 Call Next
        </button>
        <button
          style={{
            ...styles.actionBtn,
            background: '#2a2a2a',
            border: '1px solid #333'
          }}
          onClick={handleNoShow}
        >
          ❌ No Show
        </button>
        <button
          style={{
            ...styles.actionBtn,
            background: shop?.isOpen ? '#ff6b6b22' : '#00d4aa22',
            border: `1px solid ${shop?.isOpen ? '#ff6b6b' : '#00d4aa'}`,
            color: shop?.isOpen ? '#ff6b6b' : '#00d4aa'
          }}
          onClick={handleToggle}
        >
          {shop?.isOpen ? '🔒 Close Queue' : '🔓 Open Queue'}
        </button>
        <button
          style={{
            ...styles.actionBtn,
            background: '#2a2a2a',
            border: '1px solid #333'
          }}
          onClick={() => setShowQR(!showQR)}
        >
          📱 {showQR ? 'Hide QR' : 'Show QR'}
        </button>
      </div>

      {/* QR CODE */}
      {showQR && (
        <div style={styles.qrSection}>
          <p style={styles.qrTitle}>Customers scan this to join</p>
          <div style={styles.qrBox}>
            <QRCode
              value={joinUrl}
              size={180}
              bgColor="#ffffff"
              fgColor="#000000"
            />
          </div>
          <p style={styles.qrUrl}>{joinUrl}</p>
        </div>
      )}

      {/* QUEUE LIST */}
      <div style={styles.queueSection}>
        <h3 style={styles.queueTitle}>
          Live Queue
          <span style={styles.liveDot} />
        </h3>

        {queue.length === 0 ? (
          <div style={styles.emptyQueue}>
            <p style={styles.emptyIcon}>🎉</p>
            <p style={styles.emptyText}>Queue is empty</p>
          </div>
        ) : (
          queue.map((token, index) => (
            <div key={token._id} style={{
              ...styles.tokenCard,
              border: index === 0
                ? '1px solid #00d4aa'
                : '1px solid #2a2a2a'
            }}>
              <div style={styles.tokenLeft}>
                <span style={{
                  ...styles.positionBadge,
                  background: index === 0 ? '#00d4aa' : '#2a2a2a',
                  color: index === 0 ? '#000' : '#888'
                }}>
                  {index + 1}
                </span>
                <div>
                  <p style={styles.tokenName}>{token.customerName}</p>
                  <p style={styles.tokenTime}>
                    Joined {new Date(token.joinedAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
              <div style={styles.tokenRight}>
                <span style={styles.tokenNum}>#{token.tokenNumber}</span>
                {index === 0 && (
                  <span style={styles.nextBadge}>NEXT</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#0f0f0f',
    padding: '1.5rem',
    maxWidth: '600px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
  },
  shopName: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#ffffff',
  },
  shopCode: {
    fontSize: '0.8rem',
    color: '#888',
    marginTop: '2px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '500',
  },
  logoutBtn: {
    background: 'transparent',
    border: '1px solid #333',
    color: '#888',
    padding: '4px 12px',
    borderRadius: '8px',
    fontSize: '0.8rem',
    cursor: 'pointer',
  },
  messageBox: {
    background: '#1e1e1e',
    border: '1px solid #00d4aa',
    borderRadius: '10px',
    padding: '10px 16px',
    marginBottom: '1rem',
    fontSize: '0.875rem',
    color: '#00d4aa',
    textAlign: 'center',
  },
  statsRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '10px',
    marginBottom: '1rem',
  },
  statCard: {
    background: '#1e1e1e',
    border: '1px solid #2a2a2a',
    borderRadius: '12px',
    padding: '1rem',
    textAlign: 'center',
  },
  statValue: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: '#00d4aa',
  },
  statLabel: {
    fontSize: '0.75rem',
    color: '#888',
    marginTop: '4px',
  },
  actionsRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '10px',
    marginBottom: '1rem',
  },
  actionBtn: {
    padding: '12px',
    borderRadius: '10px',
    border: 'none',
    color: '#ffffff',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
  },
  qrSection: {
    background: '#1e1e1e',
    border: '1px solid #2a2a2a',
    borderRadius: '12px',
    padding: '1.5rem',
    textAlign: 'center',
    marginBottom: '1rem',
  },
  qrTitle: {
    fontSize: '0.875rem',
    color: '#888',
    marginBottom: '1rem',
  },
  qrBox: {
    display: 'inline-block',
    padding: '12px',
    background: '#ffffff',
    borderRadius: '8px',
    marginBottom: '0.75rem',
  },
  qrUrl: {
    fontSize: '0.75rem',
    color: '#555',
    wordBreak: 'break-all',
  },
  queueSection: {
    background: '#1e1e1e',
    border: '1px solid #2a2a2a',
    borderRadius: '12px',
    padding: '1.25rem',
  },
  queueTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    marginBottom: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  liveDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#00d4aa',
    display: 'inline-block',
  },
  emptyQueue: {
    textAlign: 'center',
    padding: '2rem',
  },
  emptyIcon: {
    fontSize: '2rem',
    marginBottom: '0.5rem',
  },
  emptyText: {
    color: '#555',
    fontSize: '0.875rem',
  },
  tokenCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: '#2a2a2a',
    borderRadius: '10px',
    padding: '12px 16px',
    marginBottom: '8px',
  },
  tokenLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  positionBadge: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
  tokenName: {
    fontWeight: '500',
    fontSize: '0.95rem',
  },
  tokenTime: {
    fontSize: '0.75rem',
    color: '#666',
    marginTop: '2px',
  },
  tokenRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '4px',
  },
  tokenNum: {
    fontSize: '0.875rem',
    color: '#888',
  },
  nextBadge: {
    background: '#00d4aa',
    color: '#000',
    fontSize: '0.65rem',
    fontWeight: '700',
    padding: '2px 6px',
    borderRadius: '4px',
  },
}

export default OwnerDashboard