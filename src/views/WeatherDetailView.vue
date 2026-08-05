<script setup>
import {
    computed,
    onMounted,
    ref,
    watch,
} from 'vue'

import {
    useRoute,
    useRouter,
} from 'vue-router'

import {
    weatherData,
} from '../data/WeatherData'

import {
    getWeather,
} from '../api/WeatherApi'

import {
    useConfigStore,
} from '../stores/configStore'

// ============================================================
// Router / Store
// ============================================================

const route = useRoute()

const router = useRouter()

const configStore =
    useConfigStore()

// ============================================================
// 1. URL의 cityId와 일치하는 기본 도시 찾기
//
// 예:
// /weather/city_01
// → route.params.cityId === 'city_01'
// ============================================================

const baseCity =
    computed(() => {
        return weatherData.find(
            (item) =>
                item.id ===
                route.params.cityId,
        )
    })

// ============================================================
// 2. 실제 화면에서 사용할 도시 정보
// ============================================================

const city = ref(null)

// ============================================================
// 3. API 상태
// ============================================================

const isLoading = ref(false)

const apiError = ref('')

// ============================================================
// 4. 현재 온도 단위
// ============================================================

const temperatureSymbol =
    computed(() => {
        return configStore.unitSymbol
    })

const convertTemperature = (
    temp,
) => {
    if (
        temp === undefined ||
        temp === null
    ) {
        return '-'
    }

    if (
        configStore.unit ===
        'fahrenheit'
    ) {
        return Math.round(
            (temp * 9) / 5 + 32,
        )
    }

    return temp
}

// ============================================================
// 5. 현재 날씨 아이콘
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

        if (
            city.value.status ===
            '눈'
        ) {
            return '❄️'
        }

        if (
            city.value.status ===
            '흐림'
        ) {
            return '🌫️'
        }

        return '🌤️'
    })

// ============================================================
// 6. 상세 날씨 API 호출
// ============================================================

const loadCityWeather =
    async () => {
        // 존재하지 않는 cityId
        if (!baseCity.value) {
            city.value = null

            return
        }

        // 우선 기본 데이터를 바로 화면에 표시
        city.value = {
            ...baseCity.value,
        }

        isLoading.value = true

        apiError.value = ''

        try {
            const result =
                await getWeather(
                    baseCity.value,
                )

            city.value = result
        } catch (error) {
            console.error(
                '상세 날씨 API 호출 실패:',
                error,
            )

            apiError.value =
                '실시간 날씨 데이터를 불러오지 못해 기본 데이터를 표시하고 있습니다.'

            city.value = {
                ...baseCity.value,
                isLive: false,
            }
        } finally {
            isLoading.value =
                false
        }
    }

// ============================================================
// 7. 날씨 대시보드로 돌아가기
// ============================================================

const goHome = () => {
    router.push('/weather')
}

// ============================================================
// 8. 단위 변경
// ============================================================

const toggleUnit = () => {
    configStore.toggleUnit()
}

// ============================================================
// 9. 같은 View에서 cityId가 변경되는 경우 대응
// ============================================================

watch(
    () => route.params.cityId,
    () => {
        loadCityWeather()
    },
)

// ============================================================
// 최초 실행
// ============================================================

onMounted(() => {
    loadCityWeather()
})
</script>

<template>
    <div class="detail-page">
        <main class="detail-container">

            <!-- ==================================================
            정상적인 도시
            =================================================== -->

            <template v-if="baseCity">

                <!-- 상단 버튼 -->
                <div class="detail-toolbar">
                    <button class="back-button" @click="goHome">
                        ← 날씨 대시보드
                    </button>

                    <button class="unit-button" @click="toggleUnit">
                        기온 단위:
                        {{ configStore.unitName }}
                        ({{ temperatureSymbol }})
                    </button>
                </div>

                <!-- ==================================================
                로딩
                =================================================== -->

                <div v-if="isLoading && !city" class="loading-state">
                    <div>
                        🌤️
                    </div>

                    <strong>
                        날씨 정보를 불러오는 중입니다.
                    </strong>
                </div>

                <!-- ==================================================
                상세 내용
                =================================================== -->

                <template v-if="city">

                    <!-- 헤더 -->
                    <section class="detail-header">
                        <div class="detail-title-area">
                            <div class="live-row">
                                <p class="eyebrow">
                                    WEATHER DETAIL
                                </p>

                                <span v-if="city.isLive" class="live-badge">
                                    ● 실시간 데이터
                                </span>

                                <span v-else class="mock-badge">
                                    기본 데이터
                                </span>
                            </div>

                            <h1>
                                {{ city.name }}
                                상세 날씨
                            </h1>

                            <p class="detail-description">
                                {{
                                    city.description
                                }}
                            </p>
                        </div>

                        <!-- 대표 날씨 -->
                        <div class="main-weather">
                            <span class="main-weather-icon">
                                {{ weatherIcon }}
                            </span>

                            <div>
                                <strong>
                                    {{
                                        convertTemperature(
                                            city.temp,
                                        )
                                    }}
                                    {{ temperatureSymbol }}
                                </strong>

                                <p>
                                    {{ city.status }}
                                </p>
                            </div>
                        </div>
                    </section>

                    <!-- ==================================================
                    상세 카드
                    =================================================== -->

                    <section class="detail-card">

                        <!-- 현재 날씨 / 체감온도 -->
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
                                    {{
                                        convertTemperature(
                                            city.feelsLike,
                                        )
                                    }}
                                    {{ temperatureSymbol }}
                                </strong>
                            </div>
                        </div>

                        <!-- 상세 정보 -->
                        <div class="weather-details">

                            <!-- 현재 기온 -->
                            <div class="info-card">
                                <span class="icon">
                                    🌡️
                                </span>

                                <p>
                                    현재 기온
                                </p>

                                <strong>
                                    {{
                                        convertTemperature(
                                            city.temp,
                                        )
                                    }}
                                    {{ temperatureSymbol }}
                                </strong>
                            </div>

                            <!-- 습도 -->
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

                            <!-- 풍속 -->
                            <div class="info-card">
                                <span class="icon">
                                    💨
                                </span>

                                <p>
                                    풍속
                                </p>

                                <strong>
                                    {{ city.wind }}
                                    m/s
                                </strong>
                            </div>

                            <!-- 강수량 -->
                            <div class="info-card">
                                <span class="icon">
                                    🌧️
                                </span>

                                <p>
                                    강수 정보
                                </p>

                                <strong>
                                    {{
                                        city.precipitation ??
                                        0
                                    }}%
                                </strong>
                            </div>

                            <!-- 기압 -->
                            <div class="info-card">
                                <span class="icon">
                                    🧭
                                </span>

                                <p>
                                    기압
                                </p>

                                <strong>
                                    {{ city.pressure }}
                                    hPa
                                </strong>
                            </div>

                            <!-- 가시거리 -->
                            <div class="info-card">
                                <span class="icon">
                                    👁️
                                </span>

                                <p>
                                    가시거리
                                </p>

                                <strong>
                                    {{ city.visibility }}
                                    km
                                </strong>
                            </div>
                        </div>

                        <!-- API 설명 -->
                        <div v-if="city.apiDescription" class="api-description">
                            <span>
                                ☁️ OpenWeather 상태
                            </span>

                            <strong>
                                {{
                                    city.apiDescription
                                }}
                            </strong>
                        </div>

                        <!-- API 오류 -->
                        <div v-if="apiError" class="api-error-message">
                            ⚠️
                            {{ apiError }}
                        </div>
                    </section>
                </template>
            </template>

            <!-- ==================================================
            존재하지 않는 cityId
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
GLOBAL
============================================================ */

:global(html),
:global(body),
:global(#app) {
    width: 100%;
    margin: 0;
    padding: 0;
}

:global(#app) {
    max-width: none !important;
}

/* ============================================================
PAGE
============================================================ */

.detail-page {
    width: 100%;
    min-height: calc(100vh - 82px);

    padding: 42px;

    background:
        radial-gradient(circle at 5% 0%,
            rgba(92,
                124,
                250,
                0.12),
            transparent 30%),
        radial-gradient(circle at 100% 0%,
            rgba(102,
                217,
                232,
                0.12),
            transparent 30%),
        #f4f7fb;

    color: #202b3d;

    box-sizing: border-box;
}

.detail-page *,
.detail-page *::before,
.detail-page *::after {
    box-sizing: border-box;
}

/* ============================================================
중앙 컨테이너
날씨 대시보드와 동일한 폭 기준
============================================================ */

.detail-container {
    width:
        min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

/* ============================================================
TOOLBAR
============================================================ */

.detail-toolbar {
    display: flex;

    align-items: center;

    justify-content:
        space-between;

    gap: 20px;

    margin-bottom: 24px;
}

.back-button,
.unit-button {
    min-height: 42px;

    padding: 0 15px;

    border-radius: 10px;

    cursor: pointer;

    font-size: 12px;

    font-weight: 700;

    transition: 0.2s;
}

.back-button {
    background: white;

    color: #65738a;

    border:
        1px solid #dce3eb;
}

.back-button:hover {
    color: #5271df;

    border-color: #b9c6f5;

    background: #f6f8ff;
}

.unit-button {
    background: #5271df;

    color: white;

    border: 0;
}

.unit-button:hover {
    background: #405dcc;
}

/* ============================================================
HEADER
============================================================ */

.detail-header {
    display: flex;

    align-items: center;

    justify-content:
        space-between;

    gap: 30px;

    margin-bottom: 24px;

    padding: 32px;

    background:
        rgba(255,
            255,
            255,
            0.94);

    border:
        1px solid #e0e6ee;

    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40,
            55,
            80,
            0.055);
}

.detail-title-area {
    min-width: 0;
}

.live-row {
    display: flex;

    align-items: center;

    flex-wrap: wrap;

    gap: 10px;

    margin-bottom: 8px;
}

.eyebrow {
    margin: 0;

    color: #5574e5;

    font-size: 12px;

    font-weight: 800;

    letter-spacing: 2px;
}

.live-badge,
.mock-badge {
    padding: 5px 8px;

    border-radius: 7px;

    font-size: 9px;

    font-weight: 750;
}

.live-badge {
    background: #eaf9ef;

    color: #2ca75b;
}

.mock-badge {
    background: #f1f4f8;

    color: #8591a4;
}

.detail-header h1 {
    margin: 0;

    color: #172136;

    font-size: 40px;

    font-weight: 850;

    letter-spacing: -1.5px;
}

.detail-description {
    margin: 10px 0 0;

    color: #8792a5;

    font-size: 14px;

    line-height: 1.6;
}

/* ============================================================
MAIN WEATHER
============================================================ */

.main-weather {
    display: flex;

    align-items: center;

    gap: 18px;

    flex-shrink: 0;

    min-width: 230px;

    padding: 22px 26px;

    background:
        linear-gradient(145deg,
            #f8faff,
            #f3f6ff);

    border:
        1px solid #dde5f5;

    border-radius: 18px;
}

.main-weather-icon {
    font-size: 48px;
}

.main-weather strong {
    color: #172136;

    font-size: 38px;

    line-height: 1;
}

.main-weather p {
    margin: 7px 0 0;

    color: #8792a5;

    font-size: 12px;
}

/* ============================================================
DETAIL CARD
============================================================ */

.detail-card {
    padding: 30px;

    background: white;

    border:
        1px solid #e0e6ee;

    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40,
            55,
            80,
            0.055);
}

/* ============================================================
CURRENT WEATHER
============================================================ */

.current-weather {
    display: grid;

    grid-template-columns:
        repeat(2,
            minmax(0, 1fr));

    gap: 15px;

    margin-bottom: 22px;
}

.current-weather div {
    padding: 22px 24px;

    background: #f6f8fc;

    border-radius: 14px;
}

.current-weather span {
    display: block;

    margin-bottom: 7px;

    color: #929cab;

    font-size: 11px;
}

.current-weather strong {
    color: #263249;

    font-size: 22px;
}

/* ============================================================
DETAIL ITEMS
============================================================ */

.weather-details {
    display: grid;

    grid-template-columns:
        repeat(6,
            minmax(0, 1fr));

    gap: 12px;
}

.info-card {
    min-width: 0;

    padding: 22px 12px;

    background:
        linear-gradient(145deg,
            #fafcff,
            #f7f9fc);

    border:
        1px solid #e8edf3;

    border-radius: 14px;

    text-align: center;
}

.icon {
    font-size: 26px;
}

.info-card p {
    margin: 10px 0 5px;

    color: #929cab;

    font-size: 10px;
}

.info-card strong {
    color: #28344a;

    font-size: 14px;

    white-space: nowrap;
}

/* ============================================================
API DESCRIPTION
============================================================ */

.api-description {
    display: flex;

    align-items: center;

    justify-content:
        space-between;

    gap: 20px;

    margin-top: 18px;

    padding: 14px 17px;

    background: #f7f9fc;

    border:
        1px solid #e8edf3;

    border-radius: 11px;

    font-size: 11px;
}

.api-description span {
    color: #8c97a7;
}

.api-description strong {
    color: #56657a;
}

/* ============================================================
ERROR
============================================================ */

.api-error-message {
    margin-top: 16px;

    padding: 13px 16px;

    background: #fff8ec;

    color: #907445;

    border:
        1px solid #f0dfba;

    border-radius: 11px;

    font-size: 11px;
}

/* ============================================================
LOADING
============================================================ */

.loading-state {
    display: flex;

    flex-direction: column;

    align-items: center;

    justify-content: center;

    min-height: 400px;

    gap: 12px;

    color: #68758a;
}

.loading-state>div {
    font-size: 42px;
}

/* ============================================================
NOT FOUND
============================================================ */

.not-found-city {
    width:
        min(700px,
            100%);

    margin: 0 auto;

    padding:
        120px 20px;

    text-align: center;
}

.not-found-city>div {
    font-size: 52px;
}

.not-found-city h1 {
    color: #263249;
}

.not-found-city p {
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

@media (max-width: 1350px) {
    .weather-details {
        grid-template-columns:
            repeat(3,
                minmax(0, 1fr));
    }
}

@media (max-width: 1050px) {
    .detail-page {
        padding: 28px;
    }

    .detail-container {
        width: 100%;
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
        width: 100%;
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
            stretch;

        flex-direction:
            column;
    }

    .detail-header {
        padding: 22px;
    }

    .detail-header h1 {
        font-size: 31px;
    }

    .detail-card {
        padding: 20px;
    }

    .weather-details {
        grid-template-columns:
            1fr;
    }
}
</style>