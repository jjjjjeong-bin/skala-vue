import { createRouter, createWebHistory } from 'vue-router'

// ============================================================
// Router 설정
// Lazy Loading 적용
// ============================================================

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    // ========================================================
    // 기본 경로
    // / 접속 시 /weather로 이동
    // ========================================================
    {
      path: '/',
      redirect: '/weather',
    },

    // ========================================================
    // 날씨 대시보드
    // ========================================================
    {
      path: '/weather',
      name: 'weather-home',
      component: () => import('../views/WeatherHomeView.vue'),
    },

    // ========================================================
    // 서비스 소개
    // 중요: /about이 아니라 /weather/about
    // ========================================================
    {
      path: '/weather/about',
      name: 'weather-about',
      component: () => import('../views/WeatherAboutView.vue'),
    },

    // ========================================================
    // 도시 상세 페이지
    // 예:
    // /weather/city_01
    // /weather/city_02
    // ========================================================
    {
      path: '/weather/:cityId',
      name: 'weather-detail',
      component: () => import('../views/WeatherDetailView.vue'),
    },

    // ========================================================
    // Catch-all Route
    // 정의되지 않은 모든 경로
    // ========================================================
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('../views/NotFoundView.vue'),
    },
  ],
})

export default router
