<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { socket } from '@/socket'

const props = defineProps<{ gameId: number }>()

type Member = { id: number; name: string }
const members = ref<Member[]>([])

// Le serveur envoie toujours la liste complète : on la remplace, sans rien calculer
function onMembers(data: { gameId: number; members: Member[] }) {
  if (data.gameId === props.gameId) members.value = data.members
}

// Le onMounted d'un enfant passe avant celui de la page :
// on écoute donc déjà quand la page envoie room:join
onMounted(() => socket?.on('room:members', onMembers))
// Sinon un nouvel écouteur s'ajouterait à chaque visite de la page
onUnmounted(() => socket?.off('room:members', onMembers))
</script>

<template>
  <section>
    <h2>Présents ({{ members.length }})</h2>
    <ul>
      <!-- {{ }} affiche du texte : un nom contenant du HTML n'est jamais interprété -->
      <li v-for="member in members" :key="member.id">{{ member.name }}</li>
    </ul>
  </section>
</template>
