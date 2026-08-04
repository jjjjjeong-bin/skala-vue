<script setup>
import { computed } from 'vue'

import {
    useRoute,
    useRouter,
} from 'vue-router'

import { weatherData } from '../data/weatherData'

const route = useRoute()
const router = useRouter()

const city = computed(() => {
    return weatherData.find(
        (item) =>
            item.id ===
            route.params.cityId,
    )
})

const weatherIcon = computed(() => {
    if (!city.value) {
        return '❓'
    }

    if (city.value.status === '맑음') {
        return '☀️'
    }

    if (city.value.status === '비') {
        return '🌧️'
    }

    if (city.value.status === '구름') {
        return '☁️'
    }

    return '🌤️'
})

const goHome = () => {
    router.push('/weather')
}
</script>

<template>
    <div class="detail-page">
        <main class="detail-container">
            <template v-if="city">
                <button class="back-button" @click="goHome">
                    ← 날씨 대시보드
                </button>

                <div class="detail-header">
                    <div>
                        <p class="eyebrow">
                            WEATHER DETAIL
                        </p>

                        <h1>
                            {{ city.name }}
                            상세 날씨
                        </h1>

                        <p>
                            {{ city.description }}
                        </p>
                    </div>

                    <div class="main-weather">
                        <span>
                            {{ weatherIcon }}
                        </span>

                        <strong>
                            {{ city.temp }}°C
                        </strong>
                    </div>
                </div>

                <section class="detail-card">
                    <div class="current-weather">
                        <div>
                            <span>
                                현재 날씨
                            </span>

                            <strong>
                                {{ city.status }}
                            </strong>
                        </div>

                        <div>
                            <span>
                                체감 온도
                            </span>

                            <strong>
                                {{ city.feelsLike }}°C
                            </strong>
                        </div>
                    </div>

                    <div class="weather-details">
                        <div class="info-card">
                            <span class="icon">
                                💧
                            </span>

                            <p>습도</p>

                            <strong>
                                {{ city.humidity }}%
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                💨
                            </span>

                            <p>풍속</p>

                            <strong>
                                {{ city.wind }} m/s
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                🌧️
                            </span>

                            <p>강수 확률</p>

                            <strong>
                                {{ city.precipitation }}%
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                🧭
                            </span>

                            <p>기압</p>

                            <strong>
                                {{ city.pressure }} hPa
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                👁️
                            </span>

                            <p>가시거리</p>

                            <strong>
                                {{ city.visibility }} km
                            </strong>
                        </div>
                    </div>
                </section>
            </template>

            <template v-else>
                <div class="not-found-city">
                    <div>🔎</div>

                    <h1>
                        도시 정보를 찾을 수 없습니다.
                    </h1>

                    <p>
                        존재하지 않는 도시 ID입니다.
                    </p>

                    <button @click="goHome">
                        날씨 대시보드로 돌아가기
                    </button>
                </div>
            </template>
        </main>
    </div>
</template>

<style scoped>
/* ============================================================
PAGE
============================================================ */

.detail-page {
    width: 100%;
    min-height: calc(100vh - 82px);

    padding: 42px;

    background:
        radial-gradient(circle at 10% 0%,
            rgba(92, 124, 250, 0.13),
            transparent 35%),
        radial-gradient(circle at 100% 0%,
            rgba(102, 217, 232, 0.08),
            transparent 30%),
        #f4f7fb;

    box-sizing: border-box;
}

/* ============================================================
CONTAINER
대시보드 / 서비스 소개와 동일한 중앙 정렬 기준
============================================================ */

.detail-container {
    width: min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

/* ============================================================
BACK BUTTON
============================================================ */

.back-button {
    margin-bottom: 25px;

    padding: 10px 15px;

    background: white;
    color: #65738a;

    border: 1px solid #dce3eb;
    border-radius: 10px;

    cursor: pointer;

    transition: 0.2s;
}

.back-button:hover {
    background: #f3f6ff;
    color: #5271df;
    border-color: #cbd6f7;
}

/* ============================================================
DETAIL HEADER
============================================================ */

.detail-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 30px;

    margin-bottom: 25px;

    padding: 30px;

    background: rgba(255,
            255,
            255,
            0.94);

    border: 1px solid #e0e6ee;
    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}

.eyebrow {
    margin: 0 0 8px;

    color: #5574e5;

    font-size: 12px;
    font-weight: 800;
    letter-spacing: 2px;
}

.detail-header h1 {
    margin: 0;

    color: #172136;

    font-size: 38px;

    letter-spacing: -1px;
}

.detail-header p {
    margin: 10px 0 0;

    color: #8792a5;

    font-size: 14px;
}

/* ============================================================
MAIN WEATHER
============================================================ */

.main-weather {
    display: flex;
    align-items: center;

    gap: 15px;

    flex-shrink: 0;

    padding: 20px 25px;

    background: white;

    border: 1px solid #e1e7ef;
    border-radius: 18px;

    box-shadow:
        0 10px 25px rgba(43, 58, 82, 0.05);
}

.main-weather span {
    font-size: 45px;
}

.main-weather strong {
    color: #172136;

    font-size: 36px;
}

/* ============================================================
DETAIL CARD
============================================================ */

.detail-card {
    padding: 30px;

    background: white;

    border: 1px solid #e0e6ee;
    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}

/* ============================================================
CURRENT WEATHER
============================================================ */

.current-weather {
    display: grid;

    grid-template-columns:
        repeat(2, minmax(0, 1fr));

    gap: 15px;

    margin-bottom: 20px;
}

.current-weather div {
    padding: 20px;

    background: #f6f8fc;

    border-radius: 14px;
}

.current-weather span {
    display: block;

    margin-bottom: 6px;

    color: #929cab;

    font-size: 12px;
}

.current-weather strong {
    color: #263249;

    font-size: 22px;
}

/* ============================================================
WEATHER DETAILS
============================================================ */

.weather-details {
    display: grid;

    grid-template-columns:
        repeat(5, minmax(0, 1fr));

    gap: 12px;
}

/* ============================================================
INFO CARD
============================================================ */

.info-card {
    min-width: 0;

    padding: 20px;

    background: #fafcff;

    border: 1px solid #e8edf3;
    border-radius: 14px;

    text-align: center;
}

.icon {
    font-size: 25px;
}

.info-card p {
    margin: 10px 0 5px;

    color: #929cab;

    font-size: 11px;
}

.info-card strong {
    color: #28344a;

    font-size: 15px;
}

/* ============================================================
NOT FOUND CITY
============================================================ */

.not-found-city {
    min-height: 500px;

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;

    padding: 100px 20px;

    background: white;

    border: 1px solid #e0e6ee;
    border-radius: 20px;

    text-align: center;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}

.not-found-city>div {
    font-size: 50px;
}

.not-found-city h1 {
    margin: 15px 0 8px;

    color: #263249;
}

.not-found-city p {
    margin: 0;

    color: #929cab;
}

.not-found-city button {
    margin-top: 20px;

    padding: 11px 18px;

    background: #5271df;
    color: white;

    border: 0;
    border-radius: 10px;

    cursor: pointer;
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1050px) {
    .detail-page {
        padding: 28px;
    }

    .detail-container {
        width: 100%;
    }

    .weather-details {
        grid-template-columns:
            repeat(3, minmax(0, 1fr));
    }
}

@media (max-width: 800px) {
    .detail-header {
        flex-direction: column;
        align-items: flex-start;
    }

    .weather-details {
        grid-template-columns:
            repeat(2, minmax(0, 1fr));
    }
}

@media (max-width: 680px) {
    .detail-page {
        padding: 20px 12px 40px;
    }

    .detail-header {
        padding: 22px;
    }

    .detail-header h1 {
        font-size: 30px;
    }

    .main-weather {
        width: 100%;

        justify-content: center;
    }

    .detail-card {
        padding: 20px;
    }

    .current-weather {
        grid-template-columns: 1fr;
    }

    .weather-details {
        grid-template-columns: 1fr;
    }
}
</style>