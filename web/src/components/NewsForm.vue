<script setup lang="ts">
import { ref } from 'vue'

const title = ref('')
const content = ref('')
const success = ref('')
const error = ref('')

// Un POST classique : SSE va seulement du serveur vers le client (cours, slide 41)
async function publish() {
  success.value = ''
  error.value = ''
  const res = await fetch('/api/news', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: title.value, content: content.value }),
  })
  // On ne vide les champs que si l'actualité est publiée : sinon on perdrait le texte
  if (!res.ok) {
    error.value = "L'actualité n'a pas été publiée"
    return
  }
  title.value = ''
  content.value = ''
  success.value = 'Actualité publiée'
}
</script>

<template>
  <section>
    <h2>Publier une actualité</h2>
    <form @submit.prevent="publish">
      <label>
        Titre
        <input v-model="title" required maxlength="150" />
      </label>
      <label>
        Texte
        <textarea v-model="content" required maxlength="2000" rows="4" />
      </label>
      <button>Publier</button>
      <p v-if="success">{{ success }}</p>
      <p v-if="error" class="error">{{ error }}</p>
    </form>
  </section>
</template>
