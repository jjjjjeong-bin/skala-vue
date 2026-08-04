<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="app">
    <!-- ==================================================
    HEADER
    =================================================== -->
    <header class="app-header">
      <div class="app-header-inner">
        <!-- 로고 -->
        <RouterLink to="/weather" class="brand">
          <span class="brand-icon">☀️</span>
          <span class="brand-text">Weather</span>
        </RouterLink>

        <!-- 네비게이션 -->
        <nav class="navigation">
          <RouterLink to="/weather" class="nav-link">
            날씨 대시보드
          </RouterLink>

          <RouterLink to="/weather/about" class="nav-link">
            서비스 소개
          </RouterLink>
        </nav>
      </div>
    </header>

    <!-- ==================================================
    ROUTER VIEW
    =================================================== -->
    <main class="app-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
/* ============================================================
GLOBAL
============================================================ */

:global(html) {
  width: 100%;
  margin: 0;
  padding: 0;
}

:global(body) {
  width: 100%;
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
  padding: 0;
  background: #f4f7fb;
}

:global(#app) {
  width: 100%;
  max-width: none !important;
  min-height: 100vh;
  margin: 0 !important;
  padding: 0 !important;
  text-align: left !important;
}

/* ============================================================
APP
============================================================ */

.app {
  width: 100%;
  min-height: 100vh;

  background:
    radial-gradient(circle at 5% 0%,
      rgba(92, 124, 250, 0.12),
      transparent 30%),
    radial-gradient(circle at 100% 0%,
      rgba(102, 217, 232, 0.12),
      transparent 30%),
    #f4f7fb;

  color: #202b3d;

  font-family:
    Pretendard,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}

/* ============================================================
HEADER
============================================================ */

.app-header {
  width: 100%;

  background: rgba(255, 255, 255, 0.96);

  border-bottom: 1px solid #e3e8ef;

  box-shadow:
    0 4px 18px rgba(40, 55, 80, 0.035);
}

.app-header-inner {
  width: min(1680px, calc(100vw - 84px));
  min-height: 82px;

  margin: 0 auto;

  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 30px;
}

/* ============================================================
BRAND
============================================================ */

.brand {
  display: inline-flex;
  align-items: center;

  gap: 7px;

  color: #263249;

  text-decoration: none;
}

.brand-icon {
  font-size: 21px;
}

.brand-text {
  font-size: 22px;
  font-weight: 850;
  letter-spacing: -0.6px;
}

/* ============================================================
NAVIGATION
============================================================ */

.navigation {
  display: flex;
  align-items: center;

  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  justify-content: center;

  min-height: 46px;

  padding: 0 18px;

  color: #8490a2;

  border-radius: 12px;

  text-decoration: none;

  font-size: 13px;
  font-weight: 750;

  transition: 0.2s;
}

.nav-link:hover {
  color: #5271df;
  background: #f3f6ff;
}

.nav-link.router-link-active {
  color: #5271df;
  background: #edf2ff;
}

/* ============================================================
CONTENT
============================================================ */

.app-content {
  width: 100%;
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1050px) {
  .app-header-inner {
    width: calc(100% - 56px);
  }
}

@media (max-width: 680px) {
  .app-header-inner {
    width: calc(100% - 24px);
    min-height: 70px;
  }

  .brand-text {
    font-size: 19px;
  }

  .navigation {
    gap: 3px;
  }

  .nav-link {
    min-height: 40px;
    padding: 0 11px;
    font-size: 11px;
  }
}
</style>