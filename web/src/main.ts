import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { loadSession } from './session'
import './style.css'

// On attend la réponse avant d'activer le routeur :
// sinon un utilisateur déjà connecté serait renvoyé vers /login à chaque rechargement
await loadSession()

createApp(App).use(router).mount('#app')
