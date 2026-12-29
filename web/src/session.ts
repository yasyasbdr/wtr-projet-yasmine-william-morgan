import { ref } from 'vue'

export type User = {
  id: number
  fullName: string | null
  email: string
  role: 'user' | 'admin'
}

// Déclaré hors des fonctions : toutes les pages importent la même variable, donc pas besoin de Pinia
export const user = ref<User | null>(null)

// Le cookie de session est httpOnly, donc invisible en JavaScript : seul le serveur sait qui est connecté
export async function loadSession() {
  const res = await fetch('/api/session')
  user.value = res.ok ? (await res.json()).data : null
}

// Renvoie la réponse pour que la page de connexion choisisse le message d'erreur
export async function login(email: string, password: string) {
  const res = await fetch('/api/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (res.ok) user.value = (await res.json()).data
  return res
}

export async function logout() {
  await fetch('/api/session', { method: 'DELETE' })
  user.value = null
}
