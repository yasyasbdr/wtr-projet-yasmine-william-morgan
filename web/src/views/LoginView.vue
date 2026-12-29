<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/session'

const router = useRouter()
const email = ref('')
const password = ref('')
const error = ref('')

async function submit() {
  const res = await login(email.value, password.value)
  if (res.ok) {
    router.push('/')
  } else {
    // 5xx : l'API est arrêtée ou en panne, l'utilisateur n'y est pour rien
    error.value =
      res.status >= 500 ? 'Le serveur ne répond pas' : 'Email ou mot de passe incorrect'
  }
}
</script>

<template>
  <h1>Connexion</h1>
  <!-- .prevent : sans lui, le navigateur envoie le formulaire lui-même et recharge la page -->
  <form @submit.prevent="submit">
    <label>
      Email
      <input v-model="email" type="email" autocomplete="username" required />
    </label>
    <label>
      Mot de passe
      <input v-model="password" type="password" autocomplete="current-password" required />
    </label>
    <button>Se connecter</button>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
  </form>
</template>
