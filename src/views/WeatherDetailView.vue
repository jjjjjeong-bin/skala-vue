<script setup>
import {
    computed,
    onMounted,
    ref,
} from 'vue'

import {
    useRoute,
    useRouter,
} from 'vue-router'

import {
    WeatherData,
} from '../data/WeatherData'

import {
    getCurrentWeather,
} from '../api/WeatherApi'

import {
    useConfigStore,
} from '../stores/configStore'

const route =
    useRoute()

const router =
    useRouter()

const configStore =
    useConfigStore()

// ============================================================
// 1. 기본 도시
// ============================================================

const baseCity =
    computed(() => {
        return WeatherData.find(
            (item) =>
                item.id ===
                route.params.cityId,
        )
    })

// ============================================================
// 2. 실제 화면에서 사용할 도시
// ============================================================

const city = ref(null)

// ============================================================
// 3. API 상태
// ============================================================

const isLoading =
    ref(false)

const apiError =
    ref('')

// ============================================================
// 4. 날씨 데이터 호출
// ============================================================

const loadCityWeather =
    async () => {
        if (!baseCity.value) {
            city.value = null

            return
        }

        // 우선 Mock 데이터를 표시
        city.value = {
            ...baseCity.value,
        }

        isLoading.value =
            true

        apiError.value = ''

        try {
            city.value =
                await getCurrentWeather(
                    baseCity.value,
                )
        } catch (error) {
            console.error(
                '상세 날씨 API 호출 실패',
                error,
            )

            apiError.value =
                error.message
        } finally {
            isLoading.value =
                false
        }
    }

// ============================================================
// 5. 날씨 아이콘
// ============================================================

const weatherIcon =
    computed(() => {
        if (!city.value) {
            return '❓'
        }

        if (
            city.value.status ===
            '맑음'
        ) {
            return '☀️'
        }

        if (
            city.value.status ===
            '비'
        ) {
            return '🌧️'
        }

        if (
            city.value.status ===
            '구름'
        ) {
            return '☁️'
        }

        return '🌤️'
    })

// ============================================================
// 6. 단위 변환
// ============================================================

const convertTemperature =
    (temp) => {
        if (
            configStore.unit ===
            'fahrenheit'
        ) {
            return Math.round(
                (
                    temp *
                    9
                ) /
                5 +
                32,
            )
        }

        return temp
    }

// ============================================================
// 7. 현재 기온
// ============================================================

const displayTemp =
    computed(() => {
        if (!city.value) {
            return ''
        }

        return convertTemperature(
            city.value.temp,
        )
    })

// ============================================================
// 8. 체감 온도
// ============================================================

const displayFeelsLike =
    computed(() => {
        if (!city.value) {
            return ''
        }

        return convertTemperature(
            city.value.feelsLike,
        )
    })

// ============================================================
// 9. 대시보드 이동
// ============================================================

const goHome = () => {
    router.push(
        '/weather',
    )
}

// ============================================================
// 10. 최초 호출
// ============================================================

onMounted(() => {
    loadCityWeather()
})
</script>

<template>
    <div class="detail-page">

        <main class="detail-container">

            <template v-if="city">

                <!-- ==================================================
                상단 도구
                =================================================== -->
                <div class="detail-toolbar">

                    <button class="back-button" @click="goHome">
                        ← 날씨 대시보드
                    </button>

                    <div class="live-badge" :class="{
                        error:
                            apiError,
                    }">
                        <span>
                            {{
                                apiError
                                    ? '●'
                                    : '●'
                            }}
                        </span>

                        {{
                            apiError
                                ? '기본 데이터'
                                : isLoading
                                    ? '실시간 데이터 불러오는 중'
                                    : 'OpenWeatherMap LIVE'
                        }}
                    </div>

                </div>

                <!-- ==================================================
                HEADER
                =================================================== -->
                <div class="detail-header">

                    <div class="detail-title">

                        <p class="eyebrow">
                            WEATHER DETAIL
                        </p>

                        <h1>
                            {{ city.name }}
                            상세 날씨
                        </h1>

                        <p class="description">
                            {{
                                city.description
                            }}
                        </p>

                    </div>

                    <div class="main-weather">

                        <span class="main-weather-icon">
                            {{ weatherIcon }}
                        </span>

                        <div>
                            <small>
                                현재 기온
                            </small>

                            <strong>
                                {{
                                    displayTemp
                                }}{{
                                    configStore.unitSymbol
                                }}
                            </strong>
                        </div>

                    </div>

                </div>

                <!-- ==================================================
                DETAIL CARD
                =================================================== -->
                <section class="detail-card">

                    <div class="current-weather">

                        <div>
                            <span>
                                현재 날씨
                            </span>

                            <strong>
                                {{
                                    city.status
                                }}
                            </strong>
                        </div>

                        <div>
                            <span>
                                체감 온도
                            </span>

                            <strong>
                                {{
                                    displayFeelsLike
                                }}{{
                                    configStore.unitSymbol
                                }}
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
                                {{
                                    city.humidity
                                }}%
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
                                {{
                                    city.wind
                                }}
                                m/s
                            </strong>

                        </div>

                        <div class="info-card">

                            <span class="icon">
                                🌧️
                            </span>

                            <p>
                                1시간 강수량
                            </p>

                            <strong>
                                {{
                                    city.rainfall ??
                                    0
                                }}
                                mm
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
                                {{
                                    city.pressure
                                }}
                                hPa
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
                                {{
                                    city.visibility
                                }}
                                km
                            </strong>

                        </div>

                    </div>

                </section>

                <!-- API 실패 메시지 -->
                <div v-if="apiError" class="api-error-message">
                    ⚠️ 실시간 API를 불러오지 못해
                    기본 데이터를 표시하고 있습니다.
                </div>

            </template>

            <!-- ==================================================
            도시 없음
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
.detail-page,
.detail-page *,
.detail-page *::before,
.detail-page *::after {
    box-sizing:
        border-box;
}

/* ============================================================
PAGE
============================================================ */

.detail-page {
    width:
        100%;

    min-height:
        calc(100vh - 82px);

    padding:
        42px;

    background:
        radial-gradient(circle at 5% 0%,
            rgba(92,
                124,
                250,
                0.13),
            transparent 30%),
        radial-gradient(circle at 100% 0%,
            rgba(102,
                217,
                232,
                0.10),
            transparent 30%),
        #f4f7fb;
}

/* ============================================================
CONTAINER
============================================================ */

.detail-container {
    width:
        min(1680px,
            calc(100vw - 84px));

    margin:
        0 auto;
}

/* ============================================================
TOOLBAR
============================================================ */

.detail-toolbar {
    display:
        flex;

    align-items:
        center;

    justify-content:
        space-between;

    gap:
        20px;

    margin-bottom:
        30px;
}

/* ============================================================
BACK
============================================================ */

.back-button {
    padding:
        11px 17px;

    background:
        rgba(255,
            255,
            255,
            0.96);

    color:
        #65738a;

    border:
        1px solid #dce3eb;

    border-radius:
        11px;

    cursor:
        pointer;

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
LIVE BADGE
============================================================ */

.live-badge {
    display:
        inline-flex;

    align-items:
        center;

    gap:
        7px;

    padding:
        9px 12px;

    background:
        #edf9f1;

    color:
        #3f9560;

    border:
        1px solid #ccebd6;

    border-radius:
        20px;

    font-size:
        10px;

    font-weight:
        800;
}

.live-badge>span {
    color:
        #38c66b;

    font-size:
        10px;
}

.live-badge.error {
    background:
        #fff6e9;

    color:
        #a27b36;

    border-color:
        #f0ddaf;
}

.live-badge.error>span {
    color:
        #e7a62d;
}

/* ============================================================
HEADER
============================================================ */

.detail-header {
    display:
        flex;

    align-items:
        center;

    justify-content:
        space-between;

    gap:
        40px;

    width:
        100%;

    margin-bottom:
        30px;
}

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
}

.description {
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

    gap:
        18px;

    min-width:
        245px;

    padding:
        23px 28px;

    background:
        rgba(255,
            255,
            255,
            0.97);

    border:
        1px solid #e1e7ef;

    border-radius:
        20px;

    box-shadow:
        0 13px 36px rgba(43,
            58,
            82,
            0.06);
}

.main-weather-icon {
    font-size:
        48px;
}

.main-weather small {
    display:
        block;

    margin-bottom:
        4px;

    color:
        #9ba5b4;

    font-size:
        9px;
}

.main-weather strong {
    display:
        block;

    color:
        #172136;

    font-size:
        38px;

    font-weight:
        850;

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
        rgba(255,
            255,
            255,
            0.97);

    border:
        1px solid #e0e6ee;

    border-radius:
        22px;

    box-shadow:
        0 14px 40px rgba(40,
            55,
            80,
            0.055);
}

/* ============================================================
CURRENT
============================================================ */

.current-weather {
    display:
        grid;

    grid-template-columns:
        repeat(2,
            minmax(0,
                1fr));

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
}

/* ============================================================
DETAILS
============================================================ */

.weather-details {
    display:
        grid;

    grid-template-columns:
        repeat(5,
            minmax(0,
                1fr));

    gap:
        14px;
}

.info-card {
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
    font-size:
        27px;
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

    white-space:
        nowrap;
}

/* ============================================================
API ERROR
============================================================ */

.api-error-message {
    margin-top:
        16px;

    padding:
        13px 16px;

    background:
        #fff8ec;

    color:
        #907445;

    border:
        1px solid #f0dfba;

    border-radius:
        11px;

    font-size:
        11px;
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
    color:
        #263249;
}

.not-found-city p {
    color:
        #929cab;
}

.not-found-city button {
    margin-top:
        20px;

    padding:
        11px 18px;

    background:
        #5271df;

    color:
        white;

    border: 0;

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
                minmax(0,
                    1fr));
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
                minmax(0,
                    1fr));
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

    .detail-toolbar {
        align-items:
            flex-start;

        flex-direction:
            column;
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