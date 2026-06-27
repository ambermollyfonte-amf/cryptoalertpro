import bcrypt from 'bcryptjs'
import prisma from '../services/prisma.js'
import { formatUser, signToken } from '../services/authService.js'

function validateCredentials(email, password) {
  if (!email || !password) {
    return 'Email and password are required'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Invalid email address'
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters'
  }
  return null
}

export async function register(req, res) {
  try {
    const { email, password } = req.body
    const validationError = validateCredentials(email, password)
    if (validationError) {
      return res.status(400).json({ message: validationError })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } })
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
      data: { email: normalizedEmail, password: hashedPassword },
    })

    const token = signToken(user)
    return res.status(201).json({ token, user: formatUser(user) })
  } catch (error) {
    console.error('Register error:', error)
    return res.status(500).json({ message: 'Registration failed' })
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body
    const validationError = validateCredentials(email, password)
    if (validationError) {
      return res.status(400).json({ message: validationError })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }

    const token = signToken(user)
    return res.json({ token, user: formatUser(user) })
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ message: 'Login failed' })
  }
}

export async function me(req, res) {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } })
    if (!user) {
      return res.status(401).json({ message: 'User not found' })
    }
    return res.json({ user: formatUser(user) })
  } catch (error) {
    console.error('Me error:', error)
    return res.status(500).json({ message: 'Failed to fetch user' })
  }
}
