<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { source } from '@/events'

type News = { id: number; title: string; content: string; createdAt: string }
const newsList = ref<News[]>([])

// cours, slide 38 : la nouvelle actualité s'ajoute en haut de la liste
function addNews(event: MessageEvent) {
  newsList.value.unshift(JSON.parse(event.data))
}

onMounted(async () => {
  // On écoute avant de charger : une actualité publiée pendant le fetch n'est pas perdue
  source?.addEventListener('news', addNews)

  const res = await fetch('/api/news')
  if (!res.ok) return
  const oldNews: News[] = await res.json()
  // Déjà reçue par SSE pendant le fetch : on ne l'affiche pas deux fois
  const receivedIds = newsList.value.map((news) => news.id)
  newsList.value.push(...oldNews.filter((news) => !receivedIds.includes(news.id)))
})

// Sinon un nouvel écouteur s'ajouterait à chaque visite de la page
onUnmounted(() => source?.removeEventListener('news', addNews))
</script>

<template>
  <section>
    <h2>Actualités</h2>
    <p v-if="!newsList.length">Aucune actualité.</p>
    <article v-for="news in newsList" :key="news.id">
      <h3>{{ news.title }}</h3>
      <small>{{ new Date(news.createdAt).toLocaleString('fr-FR') }}</small>
      <p>{{ news.content }}</p>
    </article>
  </section>
</template>
