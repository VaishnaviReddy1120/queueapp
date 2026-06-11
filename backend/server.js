// ── IMPORTS ───────────────────────────────────────────────
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const dotenv = require('dotenv')
const http = require('http')
const { Server } = require('socket.io')

// load .env file
dotenv.config()

// ── APP SETUP ─────────────────────────────────────────────
const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: '*' }
})

// middleware
app.use(cors())
app.use(express.json())

// ── CONNECT TO MONGODB ────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✓ MongoDB connected'))
  .catch((err) => console.log('✗ MongoDB error:', err))

// ── MODELS ────────────────────────────────────────────────

const shopSchema = new mongoose.Schema({
  shopName: String,
  shopCode: String,
  pin: String,
  isOpen: { type: Boolean, default: false }
})
const Shop = mongoose.model('Shop', shopSchema)

const tokenSchema = new mongoose.Schema({
  shopCode: String,
  customerName: String,
  tokenNumber: Number,
  status: { type: String, default: 'waiting' },
  joinedAt: { type: Date, default: Date.now }
})
const Token = mongoose.model('Token', tokenSchema)

// ── SOCKET.IO ─────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log('user connected:', socket.id)

  socket.on('join-shop-room', (shopCode) => {
    socket.join(shopCode)
    console.log(`joined room: ${shopCode}`)
  })

  socket.on('disconnect', () => {
    console.log('user disconnected:', socket.id)
  })
})

// ── HELPER ────────────────────────────────────────────────
// sends updated queue to all customers in a shop
async function emitQueueUpdate(shopCode) {
  const tokens = await Token.find({
    shopCode,
    status: 'waiting'
  }).sort({ tokenNumber: 1 })
  io.to(shopCode).emit('queue-updated', tokens)
}

// ── ROUTES ────────────────────────────────────────────────

// 1. REGISTER SHOP
app.post('/api/shop/register', async (req, res) => {
  try {
    const { shopName, pin } = req.body

    const shopCode = shopName.replace(/\s+/g, '').toUpperCase().slice(0, 6)
      + Math.floor(100 + Math.random() * 900)

    const shop = new Shop({ shopName, shopCode, pin })
    await shop.save()

    res.json({ success: true, shopCode, shopName })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// 2. SHOP LOGIN
app.post('/api/shop/login', async (req, res) => {
  try {
    const { shopCode, pin } = req.body

    const shop = await Shop.findOne({ shopCode, pin })
    if (!shop) {
      return res.status(401).json({
        success: false,
        message: 'Wrong shop code or PIN'
      })
    }

    res.json({ success: true, shop })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// 3. TOGGLE QUEUE OPEN/CLOSE
app.post('/api/shop/toggle', async (req, res) => {
  try {
    const { shopCode } = req.body

    const shop = await Shop.findOne({ shopCode })
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found' })
    }

    shop.isOpen = !shop.isOpen
    await shop.save()

    res.json({ success: true, isOpen: shop.isOpen })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// 4. JOIN QUEUE
app.post('/api/queue/join', async (req, res) => {
  try {
    const { shopCode, customerName } = req.body

    const shop = await Shop.findOne({ shopCode })
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found' })
    }
    if (!shop.isOpen) {
      return res.status(400).json({ success: false, message: 'Queue is closed' })
    }

    const tokenCount = await Token.countDocuments({ shopCode })
    const tokenNumber = tokenCount + 1

    const position = await Token.countDocuments({
      shopCode, status: 'waiting'
    }) + 1

    const token = new Token({ shopCode, customerName, tokenNumber })
    await token.save()

    await emitQueueUpdate(shopCode)

    res.json({
      success: true,
      tokenNumber,
      position,
      estimatedWait: position * 10,
      customerName
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// 5. GET QUEUE
app.get('/api/queue/:shopCode', async (req, res) => {
  try {
    const { shopCode } = req.params

    const shop = await Shop.findOne({ shopCode })
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop not found' })
    }

    const tokens = await Token.find({
      shopCode, status: 'waiting'
    }).sort({ tokenNumber: 1 })

    res.json({ success: true, shop, queue: tokens, totalWaiting: tokens.length })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// 6. CALL NEXT
app.post('/api/queue/next', async (req, res) => {
  try {
    const { shopCode } = req.body

    const next = await Token.findOne({
      shopCode, status: 'waiting'
    }).sort({ tokenNumber: 1 })

    if (!next) {
      return res.status(404).json({ success: false, message: 'Queue is empty!' })
    }

    next.status = 'called'
    await next.save()

    await emitQueueUpdate(shopCode)

    res.json({
      success: true,
      calledCustomer: next.customerName,
      tokenNumber: next.tokenNumber
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// 7. MARK NO SHOW
app.post('/api/queue/noshow', async (req, res) => {
  try {
    const { shopCode } = req.body

    const next = await Token.findOne({
      shopCode, status: 'waiting'
    }).sort({ tokenNumber: 1 })

    if (!next) {
      return res.status(404).json({ success: false, message: 'Queue is empty!' })
    }

    next.status = 'done'
    await next.save()

    await emitQueueUpdate(shopCode)

    res.json({ success: true, message: `${next.customerName} marked as no show` })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
})

// ── START SERVER ──────────────────────────────────────────
const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`)
})