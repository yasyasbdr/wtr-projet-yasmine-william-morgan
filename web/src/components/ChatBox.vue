<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { socket } from '@/socket'

const props = defineProps<{ gameId: number }>()

type ChatMessage = {
  gameId: number
  from: { id: number; name: string }
  text: string
  sentAt: string
}
const messages = ref<ChatMessage[]>([])
const text = ref('')
const error = ref('')

// cours, slide 57 : chaque message reçu s'ajoute à la liste.
// Le serveur renvoie aussi le nôtre (io.to) : on ne l'ajoute pas soi-même.
function onMessage(message: ChatMessage) {
  if (message.gameId === props.gameId) messages.value.push(message)
}

onMounted(() => socket?.on('chat:message', onMessage))
onUnmounted(() => socket?.off('chat:message', onMessage))

// cours, slide 52 : l'ack dit tout de suite si le serveur a accepté le message
async function send() {
  error.value = ''
  const reply = await socket?.emitWithAck('chat:message', { gameId: props.gameId, text: text.value })
  // On ne vide le champ que si le message est parti : sinon on perdrait le texte
  if (reply?.ok) text.value = ''
  else error.value = reply?.reason ?? 'pas de connexion au serveur'
}

function time(iso: string) {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}
</script>

<template>
  <section>
    <h2>Chat</h2>
    <ul>
      <!-- {{ }} affiche du texte : un message contenant du HTML n'est jamais interprété -->
      <li v-for="(message, index) in messages" :key="index">
        {{ time(message.sentAt) }} <strong>{{ message.from.name }}</strong> : {{ message.text }}
      </li>
    </ul>
    <form @submit.prevent="send">
      <input v-model="text" maxlength="500" placeholder="Votre message" />
      <button>Envoyer</button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
  </section>
</template>
