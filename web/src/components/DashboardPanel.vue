<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { source } from '@/events'

type Dashboard = {
  connectedUsers: number
  games: { gameId: number; members: number; messages: number }[]
}
const dashboard = ref<Dashboard | null>(null)

// cours, slide 38 : un événement nommé sur l'EventSource unique de l'application
function onDashboard(event: MessageEvent) {
  dashboard.value = JSON.parse(event.data)
}

onMounted(async () => {
  // On écoute d'abord, puis on charge l'état actuel :
  // un changement qui arrive pendant le fetch n'est pas perdu
  source?.addEventListener('dashboard', onDashboard)

  const res = await fetch('/api/dashboard')
  // Si un événement SSE est déjà arrivé, il est au moins aussi récent : on le garde
  if (res.ok && !dashboard.value) dashboard.value = await res.json()
})

// Sinon un nouvel écouteur s'ajouterait à chaque visite de la page
onUnmounted(() => source?.removeEventListener('dashboard', onDashboard))
</script>

<template>
  <section>
    <h2>Tableau de bord</h2>
    <p v-if="!dashboard">Chargement…</p>
    <template v-else>
      <p>Utilisateurs connectés : <strong>{{ dashboard.connectedUsers }}</strong></p>
      <table v-if="dashboard.games.length">
        <thead>
          <tr>
            <th>Partie</th>
            <th>Présents</th>
            <th>Messages</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="game in dashboard.games" :key="game.gameId">
            <td>
              <RouterLink :to="`/games/${game.gameId}`">Partie {{ game.gameId }}</RouterLink>
            </td>
            <td>{{ game.members }}</td>
            <td>{{ game.messages }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else>Aucune partie active.</p>
    </template>
  </section>
</template>

<style scoped>
th,
td {
  padding: 0.25rem 1rem 0.25rem 0;
  text-align: left;
}
</style>
