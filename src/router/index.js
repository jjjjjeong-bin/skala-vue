import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      redirect: '/weather',
    },

    {
      path: '/weather',
      name: 'weather',
      component: () => import('../views/WeatherHomeView.vue'),
    },

    // ============================================================
    // 러닝 웨더
    // ============================================================
    {
      path: '/running',
      name: 'running',
      component: () => import('../views/RunningWeatherView.vue'),
    },

    {
      path: '/about',
      name: 'about',
      component: () => import('../views/WeatherAboutView.vue'),
    },

    {
      path: '/weather/:cityId',
      name: 'weather-detail',
      component: () => import('../views/WeatherDetailView.vue'),
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],

  scrollBehavior() {
    return {
      top: 0,
    }
  },
})

export default router
