import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/events'
  },
  {
    path: '/events',
    name: 'events',
    component: () => import('../views/EventListView.vue')
  },
  {
    path: '/events/new',
    name: 'event-create',
    component: () => import('../views/EventFormView.vue')
  },
  {
    path: '/events/:id',
    name: 'event-detail',
    component: () => import('../views/EventDetailView.vue')
  },
  {
    path: '/events/:id/edit',
    name: 'event-edit',
    component: () => import('../views/EventFormView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
