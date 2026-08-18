import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    component: () => import('./page/index.vue'),
    name: 'index'
  },
];

export const router = createRouter({
  history: createWebHashHistory(),
  routes
});