<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { user } from '@/session'
import { socket } from '@/socket'

const props = defineProps<{ gameId: number }>()

type Person = { id: number; name: string }
type ChatMessage = {
  gameId: number
  from: Person
  // Seulement pour un message privé
  to?: Person
  text: string
  sentAt: string
}

const messages = ref<ChatMessage[]>([])
const members = ref<Person[]>([])
const typers = ref<Person[]>([])
const text = ref('')
// null : le message part à toute la partie
const to = ref<number | null>(null)
const error = ref('')

// Les autres présents : on n'écrit pas en privé à soi-même
const recipients = computed(() => members.value.filter((m) => m.id !== user.value?.id))

// cours, slide 57 : chaque message reçu s'ajoute à la liste, public ou privé.
// Le serveur renvoie aussi les nôtres : on ne les ajoute pas soi-même.
function onMessage(message: ChatMessage) {
  if (message.gameId === props.gameId) messages.value.push(message)
}

function onMembers(data: { gameId: number; members: Person[] }) {
  if (data.gameId !== props.gameId) return
  members.value = data.members
  // Quelqu'un qui part en pleine frappe n'enverra jamais "typing: false" : on le retire ici
  typers.value = typers.value.filter((t) => data.members.some((m) => m.id === t.id))
  // Destinataire parti : on repasse sur « Tout le monde »
  if (to.value !== null && !data.members.some((m) => m.id === to.value)) to.value = null
}

function onTyping(data: { gameId: number; user: Person; typing: boolean }) {
  if (data.gameId !== props.gameId) return
  typers.value = typers.value.filter((t) => t.id !== data.user.id)
  if (data.typing) typers.value.push(data.user)
}

onMounted(() => {
  socket?.on('chat:message', onMessage)
  socket?.on('chat:private', onMessage)
  socket?.on('room:members', onMembers)
  socket?.on('chat:typing', onTyping)
})

// Sinon de nouveaux écouteurs s'ajouteraient à chaque visite de la page
onUnmounted(() => {
  stopTyping()
  socket?.off('chat:message', onMessage)
  socket?.off('chat:private', onMessage)
  socket?.off('room:members', onMembers)
  socket?.off('chat:typing', onTyping)
})

// « En train d'écrire » : un seul envoi au début de la frappe, puis un autre
// après 2 s sans touche. Pas un envoi par touche : ce serait inutile pour les autres.
let typingTimer: ReturnType<typeof setTimeout> | undefined

function onInput() {
  if (typingTimer === undefined) sendTyping(true)
  clearTimeout(typingTimer)
  typingTimer = setTimeout(stopTyping, 2000)
}

function stopTyping() {
  if (typingTimer === undefined) return
  clearTimeout(typingTimer)
  typingTimer = undefined
  sendTyping(false)
}

function sendTyping(typing: boolean) {
  // Pas d'await : ce n'est qu'une indication, rien à afficher si elle est refusée
  socket?.emitWithAck('chat:typing', { gameId: props.gameId, typing })
}

// cours, slide 52 : l'ack dit tout de suite si le serveur a accepté le message
async function send() {
  error.value = ''
  // L'indication disparaît à l'envoi
  stopTyping()
  const reply =
    to.value === null
      ? await socket?.emitWithAck('chat:message', { gameId: props.gameId, text: text.value })
      : await socket?.emitWithAck('chat:private', {
          gameId: props.gameId,
          toUserId: to.value,
          text: text.value,
        })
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
      <li v-for="(message, index) in messages" :key="index" :class="{ private: message.to }">
        {{ time(message.sentAt) }} <strong>{{ message.from.name }}</strong>
        <em v-if="message.to"> (privé à {{ message.to.name }})</em> : {{ message.text }}
      </li>
    </ul>
    <p v-if="typers.length" class="typing">
      {{ typers.map((t) => t.name).join(', ') }}
      {{ typers.length > 1 ? 'sont' : 'est' }} en train d'écrire…
    </p>
    <form @submit.prevent="send">
      <select v-model="to">
        <option :value="null">Tout le monde</option>
        <option v-for="member in recipients" :key="member.id" :value="member.id">
          {{ member.name }} (privé)
        </option>
      </select>
      <input v-model="text" maxlength="500" placeholder="Votre message" @input="onInput" />
      <button>Envoyer</button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
  </section>
</template>

<style scoped>
.private {
  color: #6a1b9a;
}

.typing {
  color: #666;
  font-style: italic;
}
</style>
