<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
    <div class="about-page">
        <main class="about-container">
            <!-- ==================================================
      HERO
      =================================================== -->
            <section class="about-hero">
                <div class="hero-content">
                    <p class="eyebrow">
                        ABOUT WEATHER
                    </p>

                    <h1>
                        날씨를 더 쉽고
                        <br />
                        편리하게 확인하세요.
                    </h1>

                    <p class="hero-description">
                        Weather Dashboard는 전국 주요 도시의 날씨를
                        한눈에 비교하고 검색할 수 있도록 구성한
                        Vue 기반 날씨 서비스입니다.
                    </p>

                    <RouterLink to="/weather" class="dashboard-link">
                        날씨 대시보드로 이동
                        <span>→</span>
                    </RouterLink>
                </div>

                <div class="hero-visual">
                    <div class="weather-visual-card">
                        <span class="visual-icon">
                            ☀️
                        </span>

                        <div>
                            <p>오늘의 날씨</p>
                            <strong>
                                Weather Dashboard
                            </strong>
                        </div>
                    </div>
                </div>
            </section>

            <!-- ==================================================
      SERVICE FEATURES
      =================================================== -->
            <section class="service-section">
                <div class="section-heading">
                    <span class="section-number">
                        01
                    </span>

                    <div>
                        <h2>
                            주요 기능
                        </h2>

                        <p>
                            Weather Dashboard에서 제공하는 주요 기능입니다.
                        </p>
                    </div>
                </div>

                <div class="feature-grid">
                    <article class="feature-card">
                        <span class="feature-icon">
                            🔍
                        </span>

                        <h3>
                            도시 검색
                        </h3>

                        <p>
                            입력한 검색어를 기준으로 원하는 도시의
                            날씨 정보를 빠르게 조회할 수 있습니다.
                        </p>
                    </article>

                    <article class="feature-card">
                        <span class="feature-icon">
                            🌡️
                        </span>

                        <h3>
                            날씨 정보
                        </h3>

                        <p>
                            각 도시의 기온, 날씨 상태, 습도와
                            풍속 정보를 한눈에 확인할 수 있습니다.
                        </p>
                    </article>

                    <article class="feature-card">
                        <span class="feature-icon">
                            ⭐
                        </span>

                        <h3>
                            즐겨찾기
                        </h3>

                        <p>
                            자주 확인하는 도시를 즐겨찾기에 추가하고
                            즐겨찾기한 도시만 모아서 볼 수 있습니다.
                        </p>
                    </article>

                    <article class="feature-card">
                        <span class="feature-icon">
                            📊
                        </span>

                        <h3>
                            날씨 통계
                        </h3>

                        <p>
                            평균 기온과 평균 습도, 평균 풍속,
                            날씨 상태별 분포를 확인할 수 있습니다.
                        </p>
                    </article>

                    <article class="feature-card">
                        <span class="feature-icon">
                            🌡️
                        </span>

                        <h3>
                            기온 단위 변환
                        </h3>

                        <p>
                            섭씨와 화씨 단위를 자유롭게 전환하여
                            모든 도시의 기온을 확인할 수 있습니다.
                        </p>
                    </article>

                    <article class="feature-card">
                        <span class="feature-icon">
                            ↕️
                        </span>

                        <h3>
                            정렬 및 필터
                        </h3>

                        <p>
                            날씨 상태와 기온, 도시 이름 등
                            다양한 조건을 이용해 원하는 데이터를
                            편리하게 탐색할 수 있습니다.
                        </p>
                    </article>
                </div>
            </section>

            <!-- ==================================================
      PROJECT INFO
      =================================================== -->
            <section class="project-section">
                <div class="section-heading">
                    <span class="section-number">
                        02
                    </span>

                    <div>
                        <h2>
                            프로젝트 구성
                        </h2>

                        <p>
                            Vue의 주요 기능을 활용해 구성한 실습 프로젝트입니다.
                        </p>
                    </div>
                </div>

                <div class="project-info">
                    <div class="project-item">
                        <span>Framework</span>
                        <strong>Vue 3</strong>
                    </div>

                    <div class="project-item">
                        <span>State</span>
                        <strong>
                            Composition API
                        </strong>
                    </div>

                    <div class="project-item">
                        <span>Routing</span>
                        <strong>
                            Vue Router
                        </strong>
                    </div>

                    <div class="project-item">
                        <span>Rendering</span>
                        <strong>
                            Computed / Directive
                        </strong>
                    </div>
                </div>
            </section>

            <!-- ==================================================
      CTA
      =================================================== -->
            <section class="cta-section">
                <div>
                    <span class="cta-icon">
                        ☀️
                    </span>

                    <div>
                        <h2>
                            오늘의 날씨를 확인해 보세요.
                        </h2>

                        <p>
                            전국 주요 지역의 날씨를 검색하고 비교할 수 있습니다.
                        </p>
                    </div>
                </div>

                <RouterLink to="/weather" class="cta-button">
                    대시보드 바로가기
                    <span>→</span>
                </RouterLink>
            </section>
        </main>
    </div>
</template>

<style scoped>
/* ============================================================
RESET
============================================================ */

.about-page,
.about-page *,
.about-page *::before,
.about-page *::after {
    box-sizing: border-box;
}

/* ============================================================
PAGE
============================================================ */

.about-page {
    width: 100%;
    min-height: calc(100vh - 82px);

    padding: 42px;

    color: #202b3d;
}

/*
  핵심 수정 부분

  날씨 Dashboard와 동일하게
  width: min(1680px, calc(100vw - 84px))
  margin: 0 auto

  를 적용하여 가운데 정렬
*/
.about-container {
    width: min(1680px, calc(100vw - 84px));
    margin: 0 auto;
}

/* ============================================================
HERO
============================================================ */

.about-hero {
    display: grid;
    grid-template-columns:
        minmax(0, 1.15fr) minmax(320px, 0.85fr);

    align-items: center;

    gap: 70px;

    min-height: 420px;

    padding: 55px;

    background:
        linear-gradient(135deg,
            rgba(255, 255, 255, 0.98),
            rgba(247, 250, 255, 0.95));

    border: 1px solid #e0e6ee;
    border-radius: 24px;

    box-shadow:
        0 18px 45px rgba(40, 55, 80, 0.06);
}

.eyebrow {
    margin: 0 0 12px;

    color: #5574e5;

    font-size: 12px;
    font-weight: 850;

    letter-spacing: 2.5px;
}

.hero-content h1 {
    margin: 0;

    color: #172136;

    font-size: clamp(38px,
            4vw,
            60px);

    font-weight: 850;

    letter-spacing: -2.5px;

    line-height: 1.18;
}

.hero-description {
    max-width: 570px;

    margin: 22px 0 0;

    color: #8490a2;

    font-size: 15px;

    line-height: 1.8;
}

.dashboard-link {
    display: inline-flex;
    align-items: center;

    gap: 20px;

    margin-top: 30px;

    padding: 14px 20px;

    background: #5271df;

    color: white;

    border-radius: 11px;

    text-decoration: none;

    font-size: 13px;
    font-weight: 800;

    transition: 0.2s;
}

.dashboard-link:hover {
    background: #405dcc;
    transform: translateY(-2px);
}

/* ============================================================
HERO VISUAL
============================================================ */

.hero-visual {
    display: flex;
    align-items: center;
    justify-content: center;
}

.weather-visual-card {
    display: flex;
    align-items: center;

    gap: 20px;

    width: min(100%, 430px);

    padding: 38px;

    background:
        linear-gradient(135deg,
            #edf2ff,
            #eefaff);

    border: 1px solid #dce5f3;
    border-radius: 24px;

    box-shadow:
        0 20px 45px rgba(65, 91, 142, 0.12);
}

.visual-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 85px;
    height: 85px;

    flex-shrink: 0;

    background: white;

    border-radius: 22px;

    font-size: 43px;
}

.weather-visual-card p {
    margin: 0 0 6px;

    color: #8a95a8;

    font-size: 12px;
}

.weather-visual-card strong {
    color: #263249;

    font-size: 20px;
}

/* ============================================================
COMMON SECTION
============================================================ */

.service-section,
.project-section {
    margin-top: 20px;

    padding: 32px;

    background: rgba(255, 255, 255, 0.94);

    border: 1px solid #e0e6ee;
    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}

.section-heading {
    display: flex;
    align-items: flex-start;

    gap: 12px;

    margin-bottom: 25px;
}

.section-number {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 34px;
    height: 34px;

    flex-shrink: 0;

    background: #edf2ff;

    color: #4e6fde;

    border-radius: 9px;

    font-size: 11px;
    font-weight: 850;
}

.section-heading h2 {
    margin: 0;

    color: #263249;

    font-size: 20px;
    font-weight: 800;
}

.section-heading p {
    margin: 5px 0 0;

    color: #96a0b1;

    font-size: 12px;
}

/* ============================================================
FEATURE
============================================================ */

.feature-grid {
    display: grid;
    grid-template-columns:
        repeat(3, minmax(0, 1fr));

    gap: 14px;
}

.feature-card {
    padding: 22px;

    background:
        linear-gradient(145deg,
            #fafcff,
            #f7f9fc);

    border: 1px solid #e5eaf1;
    border-radius: 15px;
}

.feature-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 44px;
    height: 44px;

    background: #edf2ff;

    border-radius: 11px;

    font-size: 20px;
}

.feature-card h3 {
    margin: 16px 0 8px;

    color: #263249;

    font-size: 15px;
}

.feature-card p {
    margin: 0;

    color: #8d98a9;

    font-size: 11px;

    line-height: 1.7;
}

/* ============================================================
PROJECT
============================================================ */

.project-info {
    display: grid;
    grid-template-columns:
        repeat(4, minmax(0, 1fr));

    gap: 12px;
}

.project-item {
    padding: 20px;

    background: #f7f9fc;

    border: 1px solid #e7ebf1;
    border-radius: 13px;
}

.project-item span {
    display: block;

    margin-bottom: 7px;

    color: #98a2b1;

    font-size: 9px;
}

.project-item strong {
    color: #39475e;

    font-size: 13px;
}

/* ============================================================
CTA
============================================================ */

.cta-section {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 30px;

    margin-top: 20px;

    padding: 28px 32px;

    background:
        linear-gradient(135deg,
            #5271df,
            #6788ec);

    color: white;

    border-radius: 20px;

    box-shadow:
        0 18px 40px rgba(82, 113, 223, 0.2);
}

.cta-section>div {
    display: flex;
    align-items: center;

    gap: 17px;
}

.cta-icon {
    font-size: 31px;
}

.cta-section h2 {
    margin: 0;

    font-size: 18px;
}

.cta-section p {
    margin: 6px 0 0;

    opacity: 0.77;

    font-size: 11px;
}

.cta-button {
    display: inline-flex;
    align-items: center;

    gap: 16px;

    flex-shrink: 0;

    padding: 12px 17px;

    background: white;

    color: #5271df;

    border-radius: 10px;

    text-decoration: none;

    font-size: 11px;
    font-weight: 800;
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1050px) {
    .about-page {
        padding: 28px;
    }

    .about-container {
        width: 100%;
    }

    .about-hero {
        grid-template-columns: 1fr;

        gap: 35px;

        padding: 40px;
    }

    .hero-visual {
        justify-content: flex-start;
    }

    .feature-grid {
        grid-template-columns:
            repeat(2, minmax(0, 1fr));
    }

    .project-info {
        grid-template-columns:
            repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 680px) {
    .about-page {
        padding: 20px 12px 40px;
    }

    .about-hero {
        padding: 28px 22px;
    }

    .hero-content h1 {
        font-size: 34px;
    }

    .weather-visual-card {
        padding: 25px;
    }

    .feature-grid,
    .project-info {
        grid-template-columns: 1fr;
    }

    .service-section,
    .project-section {
        padding: 23px;
    }

    .cta-section {
        flex-direction: column;
        align-items: flex-start;
    }
}
</style>