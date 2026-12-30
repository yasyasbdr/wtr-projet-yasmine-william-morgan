import { createRouter, createWebHistory } from 'vue-router'
import { user } from '@/session'
import AdminView from '@/views/AdminView.vue'
import GameView from '@/views/GameView.vue'
import HomeView from '@/views/HomeView.vue'
import LoginView from '@/views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/login', component: LoginView },
    { path: '/admin', component: AdminView, meta: { admin: true } },
    { path: '/games/:id', component: GameView },
  ],
})

// Ce contrôle sert au confort d'affichage. La vraie sécurité est côté serveur,
// avec les middlewares auth et admin : le code du navigateur peut être modifié.
router.beforeEach((to) => {
  if (!user.value && to.path !== '/login') return '/login'
  // Se connecter une deuxième fois ouvrirait une deuxième connexion SSE
  if (user.value && to.path === '/login') return '/'
  if (to.meta.admin && user.value?.role !== 'admin') return '/'
})

export default router
