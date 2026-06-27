import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import authRoutes from './routes/auth.js'
import dashboardRoutes from './routes/dashboard.js'

const app = express()
const PORT = process.env.PORT ?? 3001

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  }),
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/auth', authRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use((_req, res) => {
  res.status(404).json({ message: 'Not found' })
})

app.use((error, _req, res, _next) => {
  console.error('Unhandled error:', error)
  res.status(500).json({ message: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`CryptoAlert Pro API running on http://localhost:${PORT}`)
})
