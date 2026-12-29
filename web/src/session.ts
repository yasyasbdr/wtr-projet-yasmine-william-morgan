import { ref } from 'vue'
import { closeEvents, openEvents } from './events'

export type User = {
  id: number
  fullName: string | null
  email: string
  role: 'user' | 'admin'
}

export const user = ref<User | null>(null)

export async function loadSession() {
  const res = await fetch('/api/session')
  user.value = res.ok ? (await res.json()).data : null
  if (user.value) openEvents()
}

export async function login(email: string, password: string) {
  const res = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (res.ok) {
    user.value = (await res.json()).data
    openEvents()
  }
  return res
}

export async function logout() {
  await fetch('/api/session', { method: 'DELETE' })
  closeEvents()
  user.value = null
}
