<script setup lang="ts">
import NewsFeed from '@/components/NewsFeed.vue'
</script>

<template>
  <h1>Accueil</h1>
  <p v-if="$route.query.kicked" class="error">Un administrateur vous a exclu de la partie.</p>
  <p>La liste des parties arrivera ici.</p>
  <NewsFeed />
</template>
