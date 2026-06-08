import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from './views/Dashboard.vue'
import Projekti from './views/Projekti.vue'
import Testeri from './views/Testeri.vue'
import TestSlucajevi from './views/TestSlucajevi.vue'
import Bugovi from './views/Bugovi.vue'

const routes = [
  { path: '/', name: 'dashboard', component: Dashboard },
  { path: '/projekti', name: 'projekti', component: Projekti },
  { path: '/testeri', name: 'testeri', component: Testeri },
  { path: '/test-slucajevi', name: 'test-slucajevi', component: TestSlucajevi },
  { path: '/bugovi', name: 'bugovi', component: Bugovi }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router