import Cookies from 'js-cookie'

const TOKEN_KEY = 'auth_token'

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = Cookies.get(TOKEN_KEY)
  const headers = new Headers(options.headers)

  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  return fetch(path, { ...options, headers })
}

export async function apiJson<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await apiFetch(path, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error((data as { message?: string }).message ?? 'Request failed')
  }
  return data as T
}
