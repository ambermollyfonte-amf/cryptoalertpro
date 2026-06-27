import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET ?? 'cryptoalertpro-dev-secret'

export function signToken(user) {
  const name = user.email.split('@')[0]
  return jwt.sign(
    { sub: user.id, email: user.email, name },
    JWT_SECRET,
    { expiresIn: '7d' },
  )
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET)
}

export function formatUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.email.split('@')[0],
  }
}
