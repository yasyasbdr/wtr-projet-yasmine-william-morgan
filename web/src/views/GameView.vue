<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ChatBox from '@/components/ChatBox.vue'
import RoomMembers from '@/components/RoomMembers.vue'
import { socket } from '@/socket'

// Page minimale d'une partie : A y ajoutera l'échiquier
const gameId = Number(useRoute().params.id)
const router = useRouter()
const error = ref('')

// L'accueil affiche le message : cette page disparaît tout de suite
function onKicked(data: { gameId: number }) {
  if (data.gameId === gameId) router.push('/?kicked=1')
}

// cours, slide 64 (rejoindre) et slide 52 (ack) : la réponse arrive dans le retour de l'envoi
onMounted(async () => {
  socket?.on('room:kicked', onKicked)
  const reply = await socket?.emitWithAck('room:join', gameId)
  if (!reply?.ok) error.value = reply?.reason ?? 'pas de connexion au serveur'
})

// En quittant la page, les autres doivent nous voir partir
onUnmounted(() => {
  socket?.off('room:kicked', onKicked)
  socket?.emitWithAck('room:leave', gameId)
})
</script>

<template>
  <h1>Partie {{ gameId }}</h1>
  <p v-if="error" class="error">{{ error }}</p>
  <template v-else>
    <RoomMembers :game-id="gameId" />
    <ChatBox :game-id="gameId" />
  </template>
</template>
