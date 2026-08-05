<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = () => {
    router.push('/weather')
}
</script>

<template>
    <div class="about-page">
        <main class="about-container">

            <!-- ==================================================
            01. HERO
            =================================================== -->
            <section class="about-hero">
                <p class="eyebrow">
                    ABOUT WEATHER SERVICE
                </p>

                <h1>
                    날씨 정보를
                    <br />
                    더 쉽고 빠르게 확인하세요.
                </h1>

                <p class="hero-description">
                    주요 도시의 현재 날씨를 검색하고,
                    기온·습도·풍속과 같은 정보를 한눈에 비교할 수 있는
                    날씨 대시보드입니다.
                </p>

                <button class="home-button" @click="goHome">
                    날씨 대시보드로 돌아가기
                </button>
            </section>

            <!-- ==================================================
            02. 주요 기능
            =================================================== -->
            <section class="section-block">
                <div class="section-heading">
                    <span class="section-number">
                        01
                    </span>

                    <div>
                        <h2>
                            주요 기능
                        </h2>

                        <p>
                            날씨 정보를 확인하는 데 필요한 기능을
                            한 화면에서 사용할 수 있습니다.
                        </p>
                    </div>
                </div>

                <div class="feature-grid">
                    <!-- 도시 검색 -->
                    <article class="feature-card">
                        <span class="feature-icon">
                            🔍
                        </span>

                        <h3>
                            도시 검색
                        </h3>

                        <p>
                            도시 이름을 입력하면 입력한 검색어가
                            포함된 지역의 날씨 정보를 빠르게
                            확인할 수 있습니다.
                        </p>
                    </article>

                    <!-- 기온 단위 -->
                    <article class="feature-card">
                        <span class="feature-icon">
                            🌡️
                        </span>

                        <h3>
                            기온 단위 변경
                        </h3>

                        <p>
                            Pinia Store를 이용해 섭씨와 화씨
                            단위를 전역에서 동일하게 관리하고
                            즉시 변환할 수 있습니다.
                        </p>
                    </article>

                    <!-- 즐겨찾기 -->
                    <article class="feature-card">
                        <span class="feature-icon">
                            ⭐
                        </span>

                        <h3>
                            즐겨찾기
                        </h3>

                        <p>
                            관심 있는 도시를 즐겨찾기에 등록하고
                            즐겨찾기한 도시만 별도로 필터링하여
                            확인할 수 있습니다.
                        </p>
                    </article>

                    <!-- 날씨 통계 -->
                    <article class="feature-card">
                        <span class="feature-icon">
                            📊
                        </span>

                        <h3>
                            날씨 통계
                        </h3>

                        <p>
                            평균 기온, 평균 습도, 평균 풍속과
                            맑음·비·구름 상태의 분포를 한눈에
                            확인할 수 있습니다.
                        </p>
                    </article>
                </div>
            </section>

            <!-- ==================================================
            03. 추가 기능
            =================================================== -->
            <section class="section-block">
                <div class="section-heading">
                    <span class="section-number">
                        02
                    </span>

                    <div>
                        <h2>
                            더 편리한 날씨 확인
                        </h2>

                        <p>
                            단순한 날씨 조회를 넘어 다양한 조건으로
                            데이터를 확인할 수 있습니다.
                        </p>
                    </div>
                </div>

                <div class="service-grid">
                    <article class="service-card">
                        <div class="service-top">
                            <span>
                                🧩
                            </span>

                            <strong>
                                조건별 필터
                            </strong>
                        </div>

                        <p>
                            전체, 맑음, 비, 구름 상태별로
                            원하는 도시만 골라서 확인할 수 있습니다.
                        </p>
                    </article>

                    <article class="service-card">
                        <div class="service-top">
                            <span>
                                ↕️
                            </span>

                            <strong>
                                다양한 정렬
                            </strong>
                        </div>

                        <p>
                            기본 순서뿐 아니라 기온 높은 순,
                            기온 낮은 순, 도시 이름순으로
                            정렬할 수 있습니다.
                        </p>
                    </article>

                    <article class="service-card">
                        <div class="service-top">
                            <span>
                                🏙️
                            </span>

                            <strong>
                                상세 날씨
                            </strong>
                        </div>

                        <p>
                            각 도시의 상세 페이지에서 체감 온도,
                            습도, 풍속, 강수 확률, 기압,
                            가시거리 등을 확인할 수 있습니다.
                        </p>
                    </article>

                    <article class="service-card">
                        <div class="service-top">
                            <span>
                                ⚡
                            </span>

                            <strong>
                                반응형 상태 관리
                            </strong>
                        </div>

                        <p>
                            Vue의 ref, computed, watch,
                            watchEffect를 활용하여 화면의 상태가
                            즉시 반영되도록 구현했습니다.
                        </p>
                    </article>
                </div>
            </section>

            <!-- ==================================================
            04. 기술 구성
            =================================================== -->
            <section class="tech-section">
                <div class="section-heading">
                    <span class="section-number">
                        03
                    </span>

                    <div>
                        <h2>
                            프로젝트 구성
                        </h2>

                        <p>
                            Vue의 주요 기능을 활용하여
                            컴포넌트 단위로 구성했습니다.
                        </p>
                    </div>
                </div>

                <div class="tech-grid">
                    <div class="tech-card">
                        <span class="tech-icon">
                            🟢
                        </span>

                        <div>
                            <strong>
                                Vue 3
                            </strong>

                            <p>
                                Composition API 기반
                            </p>
                        </div>
                    </div>

                    <div class="tech-card">
                        <span class="tech-icon">
                            🧭
                        </span>

                        <div>
                            <strong>
                                Vue Router
                            </strong>

                            <p>
                                페이지 및 상세 화면 이동
                            </p>
                        </div>
                    </div>

                    <div class="tech-card">
                        <span class="tech-icon">
                            🍍
                        </span>

                        <div>
                            <strong>
                                Pinia
                            </strong>

                            <p>
                                기온 단위 전역 상태 관리
                            </p>
                        </div>
                    </div>

                    <div class="tech-card">
                        <span class="tech-icon">
                            🧱
                        </span>

                        <div>
                            <strong>
                                Components
                            </strong>

                            <p>
                                기능별 UI 컴포넌트 분리
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <!-- ==================================================
            05. CTA
            =================================================== -->
            <section class="bottom-cta">
                <div>
                    <span class="cta-icon">
                        ☀️
                    </span>

                    <h2>
                        오늘의 날씨를 확인해 보세요.
                    </h2>

                    <p>
                        도시별 날씨를 검색하고 비교하여
                        필요한 정보를 빠르게 확인할 수 있습니다.
                    </p>
                </div>

                <button @click="goHome">
                    날씨 대시보드 열기
                    <span>→</span>
                </button>
            </section>
        </main>
    </div>
</template>

<style scoped>
/* ============================================================
PAGE
============================================================ */

.about-page {
    width: 100%;
    min-height: calc(100vh - 82px);

    padding: 42px;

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
CONTAINER
대시보드와 동일한 폭
============================================================ */

.about-container {
    width:
        min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

/* ============================================================
HERO
============================================================ */

.about-hero {
    width: 100%;
    min-height: 420px;

    display: flex;
    flex-direction: column;

    align-items: center;
    justify-content: center;

    padding: 60px;

    background:
        rgba(255,
            255,
            255,
            0.96);

    border: 1px solid #e0e6ee;
    border-radius: 24px;

    box-shadow:
        0 16px 45px rgba(40,
            55,
            80,
            0.06);

    text-align: center;
}

.eyebrow {
    margin: 0 0 14px;

    color: #5574e5;

    font-size: 12px;
    font-weight: 800;

    letter-spacing: 2.5px;
}

.about-hero h1 {
    margin: 0;

    color: #172136;

    font-size: 46px;
    font-weight: 850;

    letter-spacing: -1.7px;

    line-height: 1.3;
}

.hero-description {
    max-width: 760px;

    margin: 22px auto 0;

    color: #8792a5;

    font-size: 15px;

    line-height: 1.8;
}

.home-button {
    margin-top: 30px;

    padding: 13px 22px;

    background: #5271df;

    color: white;

    border: 0;
    border-radius: 11px;

    cursor: pointer;

    font-size: 13px;
    font-weight: 750;

    transition: 0.2s;
}

.home-button:hover {
    background: #405dcc;

    transform:
        translateY(-1px);
}

/* ============================================================
공통 SECTION
============================================================ */

.section-block,
.tech-section {
    margin-top: 22px;

    padding: 30px;

    background:
        rgba(255,
            255,
            255,
            0.96);

    border: 1px solid #e0e6ee;
    border-radius: 22px;

    box-shadow:
        0 14px 40px rgba(40,
            55,
            80,
            0.05);
}

.section-heading {
    display: flex;
    align-items: flex-start;

    gap: 13px;

    margin-bottom: 24px;
}

.section-number {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 38px;
    height: 38px;

    flex-shrink: 0;

    background: #edf2ff;

    color: #4e6fde;

    border-radius: 10px;

    font-size: 12px;
    font-weight: 850;
}

.section-heading h2 {
    margin: 0;

    color: #263249;

    font-size: 21px;
    font-weight: 800;
}

.section-heading p {
    margin: 5px 0 0;

    color: #96a0b1;

    font-size: 12px;
}

/* ============================================================
FEATURE GRID
============================================================ */

.feature-grid {
    display: grid;

    grid-template-columns:
        repeat(4,
            minmax(0, 1fr));

    gap: 16px;
}

.feature-card {
    min-height: 205px;

    padding: 25px;

    background:
        linear-gradient(145deg,
            #ffffff,
            #fafcff);

    border: 1px solid #e5eaf1;
    border-radius: 16px;
}

.feature-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 48px;
    height: 48px;

    background: #f0f4ff;

    border-radius: 13px;

    font-size: 23px;
}

.feature-card h3 {
    margin: 18px 0 9px;

    color: #263249;

    font-size: 17px;
}

.feature-card p {
    margin: 0;

    color: #8c97a9;

    font-size: 12px;

    line-height: 1.7;
}

/* ============================================================
SERVICE GRID
============================================================ */

.service-grid {
    display: grid;

    grid-template-columns:
        repeat(2,
            minmax(0, 1fr));

    gap: 14px;
}

.service-card {
    padding: 22px;

    background: #f8fafc;

    border: 1px solid #e7ecf2;
    border-radius: 15px;
}

.service-top {
    display: flex;
    align-items: center;

    gap: 10px;
}

.service-top>span {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 38px;
    height: 38px;

    background: white;

    border-radius: 10px;

    font-size: 18px;
}

.service-top strong {
    color: #334158;

    font-size: 14px;
}

.service-card p {
    margin: 13px 0 0;

    color: #8c97a9;

    font-size: 12px;

    line-height: 1.7;
}

/* ============================================================
TECH
============================================================ */

.tech-grid {
    display: grid;

    grid-template-columns:
        repeat(4,
            minmax(0, 1fr));

    gap: 14px;
}

.tech-card {
    display: flex;
    align-items: center;

    gap: 13px;

    padding: 18px;

    background: #f8fafc;

    border: 1px solid #e7ecf2;
    border-radius: 14px;
}

.tech-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 43px;
    height: 43px;

    flex-shrink: 0;

    background: white;

    border-radius: 11px;

    font-size: 20px;
}

.tech-card strong {
    display: block;

    color: #334158;

    font-size: 14px;
}

.tech-card p {
    margin: 4px 0 0;

    color: #99a3b2;

    font-size: 10px;
}

/* ============================================================
BOTTOM CTA
============================================================ */

.bottom-cta {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 30px;

    margin-top: 22px;

    padding: 32px;

    background:
        linear-gradient(135deg,
            #edf2ff,
            #f1fbff);

    border: 1px solid #dbe4f2;
    border-radius: 22px;
}

.cta-icon {
    font-size: 30px;
}

.bottom-cta h2 {
    margin: 8px 0 5px;

    color: #263249;

    font-size: 20px;
}

.bottom-cta p {
    margin: 0;

    color: #8c97a9;

    font-size: 12px;
}

.bottom-cta button {
    display: flex;
    align-items: center;

    gap: 20px;

    flex-shrink: 0;

    padding: 13px 18px;

    background: #5271df;

    color: white;

    border: 0;
    border-radius: 11px;

    cursor: pointer;

    font-size: 12px;
    font-weight: 750;

    transition: 0.2s;
}

.bottom-cta button:hover {
    background: #405dcc;

    transform:
        translateY(-1px);
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1200px) {

    .feature-grid,
    .tech-grid {
        grid-template-columns:
            repeat(2,
                minmax(0, 1fr));
    }
}

@media (max-width: 1050px) {
    .about-page {
        padding: 28px;
    }

    .about-container {
        width: 100%;
    }
}

@media (max-width: 680px) {
    .about-page {
        padding:
            20px 12px 40px;
    }

    .about-hero {
        min-height: 360px;

        padding: 38px 24px;
    }

    .about-hero h1 {
        font-size: 32px;
    }

    .section-block,
    .tech-section {
        padding: 22px;
    }

    .feature-grid,
    .service-grid,
    .tech-grid {
        grid-template-columns:
            1fr;
    }

    .bottom-cta {
        flex-direction: column;

        align-items: flex-start;
    }

    .bottom-cta button {
        width: 100%;

        justify-content: space-between;
    }
}
</style>