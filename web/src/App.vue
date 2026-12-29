<script setup lang="ts">
import { useRouter } from 'vue-router'
import { logout, user } from '@/session'

const router = useRouter()

async function quit() {
  await logout()
  router.push('/login')
}
</script>

<template>
  <header v-if="user">
    <RouterLink to="/">Accueil</RouterLink>
    <RouterLink v-if="user.role === 'admin'" to="/admin">Administration</RouterLink>
    <span class="who">{{ user.fullName }}</span>
    <button @click="quit">Se déconnecter</button>
  </header>

  <main>
    <RouterView />
  </main>
</template>
