<script setup>
import {
  RouterLink,
  RouterView,
} from 'vue-router'
</script>

<template>
  <div class="app-shell">
    <!-- =========================================================
    NAVIGATION
    ========================================================== -->
    <header class="navigation">
      <div class="navigation-inner">
        <!-- LOGO -->
        <RouterLink to="/weather" class="brand">
          <span class="brand-icon">
            ☀️
          </span>

          <strong>
            Weather
          </strong>
        </RouterLink>

        <!-- MENU -->
        <nav class="nav-menu">
          <RouterLink to="/weather" class="nav-link">
            날씨 대시보드
          </RouterLink>

          <RouterLink to="/running" class="nav-link">
            러닝 적합도
          </RouterLink>

          <RouterLink to="/about" class="nav-link">
            서비스 소개
          </RouterLink>
        </nav>
      </div>
    </header>

    <!-- =========================================================
    ROUTER VIEW
    ========================================================== -->
    <main class="router-content">
      <RouterView />
    </main>
  </div>
</template>

<style>
/* ============================================================
GLOBAL RESET
============================================================ */

html,
body,
#app {
  width: 100%;
  min-width: 320px;
  min-height: 100%;
  margin: 0;
  padding: 0;
}

body {
  min-height: 100vh;

  background: #f4f7fb;

  font-family:
    Pretendard,
    -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}

#app {
  width: 100%;
  max-width: none;
  margin: 0;
  padding: 0;
}

* {
  box-sizing: border-box;
}

/* ============================================================
APP
============================================================ */

.app-shell {
  width: 100%;
  min-height: 100vh;
}

/* ============================================================
NAVIGATION
============================================================ */

.navigation {
  position: relative;
  z-index: 100;

  width: 100%;

  background: rgba(255, 255, 255, 0.96);

  border-bottom: 1px solid #e5eaf1;
}

/*
페이지 콘텐츠와 동일한 기준으로
가운데 정렬
*/
.navigation-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;

  width: min(1680px,
      calc(100% - 84px));

  min-height: 90px;

  margin: 0 auto;
}

/* ============================================================
BRAND
============================================================ */

.brand {
  display: inline-flex;
  align-items: center;

  gap: 8px;

  color: #1c2940;

  text-decoration: none;
}

.brand-icon {
  font-size: 23px;
}

.brand strong {
  font-size: 22px;
  font-weight: 850;
}

/* ============================================================
MENU
============================================================ */

.nav-menu {
  display: flex;
  align-items: center;

  gap: 8px;
}

.nav-link {
  display: flex;
  align-items: center;
  justify-content: center;

  min-height: 52px;

  padding: 0 20px;

  color: #8290a5;

  border: 2px solid transparent;
  border-radius: 14px;

  text-decoration: none;

  font-size: 13px;
  font-weight: 750;

  transition:
    background 0.2s,
    color 0.2s,
    border-color 0.2s;
}

.nav-link:hover {
  background: #f5f7fc;

  color: #4e6edb;
}

.nav-link.router-link-active {
  background: #edf2ff;

  color: #4e6fdf;

  border-color: #5374e5;
}

/* ============================================================
ROUTER
============================================================ */

.router-content {
  width: 100%;
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 900px) {
  .navigation-inner {
    width: calc(100% - 40px);
  }

  .nav-link {
    padding: 0 13px;

    font-size: 12px;
  }
}

@media (max-width: 680px) {
  .navigation-inner {
    flex-direction: column;

    align-items: stretch;

    gap: 12px;

    width: calc(100% - 24px);

    padding: 15px 0;
  }

  .brand {
    justify-content: center;
  }

  .nav-menu {
    width: 100%;
  }

  .nav-link {
    flex: 1;

    padding: 0 8px;

    text-align: center;
  }
}
</style>