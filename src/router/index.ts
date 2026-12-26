import { createRouter, createWebHistory } from 'vue-router'
import ContractListView from '@/views/ContractListView.vue'
import ContractFormView from '@/views/ContractFormView.vue'
import ContractView from '@/views/ContractView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'list', component: ContractListView },
    { path: '/new', name: 'create', component: ContractFormView },
    { path: '/:id/edit', name: 'edit', component: ContractFormView },
    { path: '/:id', name: 'view', component: ContractView },
  ],
})

export default router
