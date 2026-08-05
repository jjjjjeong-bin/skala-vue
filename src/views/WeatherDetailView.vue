<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { weatherData } from '../data/weatherData'
import { useConfigStore } from '../stores/configStore'

const route = useRoute()
const router = useRouter()
const configStore = useConfigStore()

// ============================================================
// 1. 선택한 도시
// ============================================================
const city = computed(() => {
    return weatherData.find(
        (item) =>
            item.id === route.params.cityId,
    )
})

// ============================================================
// 2. 날씨 아이콘
// ============================================================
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

// ============================================================
// 3. 기온 단위 변환
// ============================================================
const convertTemperature = (temp) => {
    if (configStore.unit === 'fahrenheit') {
        return Math.round(
            (temp * 9) / 5 + 32,
        )
    }

    return temp
}

// ============================================================
// 4. 현재 기온
// ============================================================
const displayTemp = computed(() => {
    if (!city.value) {
        return ''
    }

    return convertTemperature(
        city.value.temp,
    )
})

// ============================================================
// 5. 체감 온도
// ============================================================
const displayFeelsLike = computed(() => {
    if (!city.value) {
        return ''
    }

    return convertTemperature(
        city.value.feelsLike,
    )
})

// ============================================================
// 6. 대시보드 이동
// ============================================================
const goHome = () => {
    router.push('/weather')
}
</script>

<template>
    <div class="detail-page">
        <main class="detail-container">

            <!-- ==================================================
            도시 정보 존재
            =================================================== -->
            <template v-if="city">

                <!-- 뒤로가기 -->
                <button class="back-button" @click="goHome">
                    ← 날씨 대시보드
                </button>

                <!-- ==================================================
                상세 페이지 헤더
                =================================================== -->
                <div class="detail-header">

                    <div class="detail-title">
                        <p class="eyebrow">
                            WEATHER DETAIL
                        </p>

                        <h1>
                            {{ city.name }} 상세 날씨
                        </h1>

                        <p class="description">
                            {{ city.description }}
                        </p>
                    </div>

                    <!-- 현재 기온 -->
                    <div class="main-weather">
                        <span class="main-weather-icon">
                            {{ weatherIcon }}
                        </span>

                        <strong>
                            {{ displayTemp }}{{ configStore.unitSymbol }}
                        </strong>
                    </div>

                </div>

                <!-- ==================================================
                상세 날씨 카드
                =================================================== -->
                <section class="detail-card">

                    <!-- 현재 날씨 / 체감 온도 -->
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
                                {{ displayFeelsLike }}{{ configStore.unitSymbol }}
                            </strong>
                        </div>

                    </div>

                    <!-- ==================================================
                    세부 정보
                    =================================================== -->
                    <div class="weather-details">

                        <div class="info-card">
                            <span class="icon">
                                💧
                            </span>

                            <p>
                                습도
                            </p>

                            <strong>
                                {{ city.humidity }}%
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                💨
                            </span>

                            <p>
                                풍속
                            </p>

                            <strong>
                                {{ city.wind }} m/s
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                🌧️
                            </span>

                            <p>
                                강수 확률
                            </p>

                            <strong>
                                {{ city.precipitation }}%
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                🧭
                            </span>

                            <p>
                                기압
                            </p>

                            <strong>
                                {{ city.pressure }} hPa
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                👁️
                            </span>

                            <p>
                                가시거리
                            </p>

                            <strong>
                                {{ city.visibility }} km
                            </strong>
                        </div>

                    </div>

                </section>

            </template>

            <!-- ==================================================
            존재하지 않는 도시
            =================================================== -->
            <template v-else>

                <div class="not-found-city">

                    <div>
                        🔎
                    </div>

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
DETAIL PAGE
============================================================ */

.detail-page {
    width: 100%;

    min-height:
        calc(100vh - 82px);

    padding: 42px;

    background:
        radial-gradient(circle at 5% 0%,
            rgba(92, 124, 250, 0.13),
            transparent 30%),
        radial-gradient(circle at 100% 0%,
            rgba(102, 217, 232, 0.10),
            transparent 30%),
        #f4f7fb;

    box-sizing: border-box;
}

/* ============================================================
DETAIL CONTAINER

WeatherHomeView의 dashboard와 동일한 방식
============================================================ */

.detail-container {
    width:
        min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

/* ============================================================
BACK BUTTON
============================================================ */

.back-button {
    margin:
        0 0 30px;

    padding:
        11px 17px;

    background:
        rgba(255, 255, 255, 0.95);

    color:
        #65738a;

    border:
        1px solid #dce3eb;

    border-radius:
        11px;

    cursor:
        pointer;

    font-size:
        13px;

    transition:
        0.2s;
}

.back-button:hover {
    background:
        #5271df;

    color:
        white;

    border-color:
        #5271df;
}

/* ============================================================
DETAIL HEADER
============================================================ */

.detail-header {
    display:
        flex;

    align-items:
        center;

    justify-content:
        space-between;

    width:
        100%;

    gap:
        40px;

    margin-bottom:
        30px;
}

.detail-title {
    min-width: 0;
}

/* ============================================================
EYEBROW
============================================================ */

.eyebrow {
    margin:
        0 0 12px;

    color:
        #5574e5;

    font-size:
        12px;

    font-weight:
        800;

    letter-spacing:
        2.5px;
}

/* ============================================================
TITLE
============================================================ */

.detail-header h1 {
    margin: 0;

    color:
        #172136;

    font-size:
        42px;

    font-weight:
        850;

    letter-spacing:
        -1.5px;

    line-height:
        1.25;
}

.detail-header .description {
    margin:
        12px 0 0;

    color:
        #8792a5;

    font-size:
        14px;

    line-height:
        1.7;
}

/* ============================================================
MAIN WEATHER
============================================================ */

.main-weather {
    display:
        flex;

    align-items:
        center;

    justify-content:
        center;

    gap:
        18px;

    min-width:
        220px;

    min-height:
        125px;

    padding:
        24px 30px;

    background:
        rgba(255, 255, 255, 0.96);

    border:
        1px solid #e1e7ef;

    border-radius:
        20px;

    box-shadow:
        0 12px 35px rgba(43, 58, 82, 0.055);
}

.main-weather-icon {
    font-size:
        48px;
}

.main-weather strong {
    color:
        #172136;

    font-size:
        39px;

    font-weight:
        800;

    white-space:
        nowrap;
}

/* ============================================================
DETAIL CARD
============================================================ */

.detail-card {
    width:
        100%;

    padding:
        32px;

    background:
        rgba(255, 255, 255, 0.97);

    border:
        1px solid #e0e6ee;

    border-radius:
        22px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);

    box-sizing:
        border-box;
}

/* ============================================================
CURRENT WEATHER
============================================================ */

.current-weather {
    display:
        grid;

    grid-template-columns:
        repeat(2,
            minmax(0, 1fr));

    gap:
        16px;

    margin-bottom:
        22px;
}

.current-weather div {
    padding:
        25px 28px;

    background:
        #f6f8fc;

    border-radius:
        16px;
}

.current-weather span {
    display:
        block;

    margin-bottom:
        8px;

    color:
        #929cab;

    font-size:
        12px;
}

.current-weather strong {
    color:
        #263249;

    font-size:
        22px;

    font-weight:
        750;
}

/* ============================================================
WEATHER DETAILS
============================================================ */

.weather-details {
    display:
        grid;

    grid-template-columns:
        repeat(5,
            minmax(0, 1fr));

    gap:
        14px;
}

/* ============================================================
INFO CARD
============================================================ */

.info-card {
    min-width:
        0;

    padding:
        23px 15px;

    background:
        #fafcff;

    border:
        1px solid #e8edf3;

    border-radius:
        15px;

    text-align:
        center;
}

.icon {
    display:
        inline-block;

    font-size:
        26px;
}

.info-card p {
    margin:
        10px 0 6px;

    color:
        #929cab;

    font-size:
        11px;
}

.info-card strong {
    color:
        #28344a;

    font-size:
        15px;

    font-weight:
        750;

    white-space:
        nowrap;
}

/* ============================================================
NOT FOUND
============================================================ */

.not-found-city {
    width:
        min(700px,
            100%);

    margin:
        0 auto;

    padding:
        120px 20px;

    text-align:
        center;
}

.not-found-city>div {
    font-size:
        52px;
}

.not-found-city h1 {
    margin:
        16px 0 8px;

    color:
        #263249;
}

.not-found-city p {
    margin: 0;

    color:
        #929cab;
}

.not-found-city button {
    margin-top:
        22px;

    padding:
        11px 18px;

    background:
        #5271df;

    color:
        white;

    border:
        0;

    border-radius:
        10px;

    cursor:
        pointer;
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1350px) {
    .weather-details {
        grid-template-columns:
            repeat(3,
                minmax(0, 1fr));
    }
}

@media (max-width: 1050px) {
    .detail-page {
        padding:
            28px;
    }

    .detail-container {
        width:
            100%;
    }

    .weather-details {
        grid-template-columns:
            repeat(2,
                minmax(0, 1fr));
    }
}

@media (max-width: 800px) {
    .detail-header {
        flex-direction:
            column;

        align-items:
            stretch;
    }

    .main-weather {
        width:
            100%;
    }

    .current-weather {
        grid-template-columns:
            1fr;
    }
}

@media (max-width: 600px) {
    .detail-page {
        padding:
            20px 12px 40px;
    }

    .detail-header h1 {
        font-size:
            31px;
    }

    .detail-card {
        padding:
            20px;
    }

    .weather-details {
        grid-template-columns:
            1fr;
    }
}
</style>