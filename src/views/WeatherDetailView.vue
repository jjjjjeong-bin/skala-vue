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
    findRegionByWeatherName,
} from '../data/RegionData'

import {
    getWeather,
    getWeatherByRegion,
    getCachedRegionWeather,
    prefetchWeatherByRegion,
} from '../api/WeatherApi'

import {
    useConfigStore,
} from '../stores/configStore'

// ============================================================
// ROUTER / STORE
// ============================================================

const route =
    useRoute()

const router =
    useRouter()

const configStore =
    useConfigStore()

// ============================================================
// 대시보드에서 선택한 시·도
// ============================================================

const originalCity =
    computed(() => {
        return (
            weatherData.find(
                (item) =>
                    item.id ===
                    route.params.cityId,
            ) ?? null
        )
    })

// ============================================================
// 현재 상세 페이지 고정 시·도
// ============================================================

const fixedRegion =
    computed(() => {
        if (
            !originalCity.value
        ) {
            return null
        }

        return findRegionByWeatherName(
            originalCity.value.name,
        )
    })

// ============================================================
// 현재 화면 날씨
// ============================================================

const currentWeather =
    ref(null)

const errorMessage =
    ref('')

// ============================================================
// 지역 선택 상태
// ============================================================

const selectedCityName =
    ref('')

const selectedDistrictName =
    ref('')

// ============================================================
// 시·군 목록
// ============================================================

const cityOptions =
    computed(() => {
        return (
            fixedRegion.value
                ?.cities ?? []
        )
    })

// ============================================================
// 현재 선택한 시·군
// ============================================================

const selectedCity =
    computed(() => {
        return (
            cityOptions.value.find(
                (city) =>
                    city.name ===
                    selectedCityName.value,
            ) ?? null
        )
    })

// ============================================================
// 구 목록
// ============================================================

const districtOptions =
    computed(() => {
        return (
            selectedCity.value
                ?.districts ?? []
        )
    })

const hasDistricts =
    computed(() => {
        return (
            districtOptions.value.length >
            0
        )
    })

// ============================================================
// 온도 단위
// ============================================================

const temperatureSymbol =
    computed(() => {
        return configStore.unit ===
            'fahrenheit'
            ? '°F'
            : '°C'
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
            (temp * 9) / 5 +
            32,
        )
    }

    return Math.round(
        temp,
    )
}

// ============================================================
// 날씨 아이콘
// ============================================================

const weatherIcon =
    computed(() => {
        if (
            !currentWeather.value
        ) {
            return '❓'
        }

        const status =
            currentWeather.value.status

        if (
            status === '맑음'
        ) {
            return '☀️'
        }

        if (
            status === '비'
        ) {
            return '🌧️'
        }

        if (
            status === '천둥번개'
        ) {
            return '⛈️'
        }

        if (
            status === '눈'
        ) {
            return '🌨️'
        }

        if (
            status === '흐림'
        ) {
            return '🌫️'
        }

        if (
            status === '구름'
        ) {
            return '☁️'
        }

        return '🌤️'
    })

// ============================================================
// 표시 지역명
// ============================================================

const displayLocation =
    computed(() => {
        if (
            currentWeather.value
                ?.fullName
        ) {
            return currentWeather
                .value.fullName
        }

        return (
            fixedRegion.value
                ?.name ??
            originalCity.value
                ?.name ??
            ''
        )
    })

// ============================================================
// 현재 선택한 지역 API 파라미터
// ============================================================

const selectedRegionParams =
    computed(() => {
        if (
            !fixedRegion.value ||
            !selectedCityName.value
        ) {
            return null
        }

        return {
            regionName:
                fixedRegion.value.name,

            cityName:
                selectedCityName.value,

            districtName:
                hasDistricts.value
                    ? selectedDistrictName.value
                    : '',
        }
    })

// ============================================================
// 최초 시·도 날씨
// ============================================================

const loadInitialWeather =
    async () => {
        if (
            !originalCity.value
        ) {
            return
        }

        // 기본 데이터를 즉시 표시
        currentWeather.value = {
            ...originalCity.value,
        }

        try {
            const result =
                await getWeather(
                    originalCity.value,
                )

            currentWeather.value =
                result
        } catch (
        error
        ) {
            console.error(
                '상세 날씨 조회 실패:',
                error,
            )
        }
    }

// ============================================================
// 현재 선택 지역 미리 조회
//
// 사용자가 select를 선택하는 순간 실행됨.
// 화면에는 로딩을 표시하지 않음.
// ============================================================

const prefetchSelectedWeather =
    async () => {
        const params =
            selectedRegionParams.value

        if (!params) {
            return
        }

        if (
            hasDistricts.value &&
            !selectedDistrictName.value
        ) {
            return
        }

        await prefetchWeatherByRegion(
            params,
        )
    }

// ============================================================
// 날씨 조회
//
// 1. 캐시에 있으면 즉시 표시
// 2. 아직 요청 중이라면 기존 Promise 재사용
// 3. 로딩 문구를 표시하지 않음
// ============================================================

const searchLocalWeather =
    async () => {
        const params =
            selectedRegionParams.value

        if (!params) {
            errorMessage.value =
                '시·군을 선택해 주세요.'

            return
        }

        if (
            hasDistricts.value &&
            !selectedDistrictName.value
        ) {
            errorMessage.value =
                '구를 선택해 주세요.'

            return
        }

        errorMessage.value =
            ''

        // ====================================================
        // 이미 캐시에 있으면 완전 즉시 표시
        // ====================================================

        const cached =
            getCachedRegionWeather(
                params,
            )

        if (cached) {
            currentWeather.value =
                cached

            return
        }

        // ====================================================
        // 미리 조회가 아직 끝나지 않은 경우
        //
        // WeatherApi에서 동일 Promise를 재사용함
        // ====================================================

        try {
            const result =
                await getWeatherByRegion(
                    params,
                )

            currentWeather.value =
                result
        } catch (
        error
        ) {
            console.error(
                '지역 상세 날씨 조회 실패:',
                error,
            )

            errorMessage.value =
                error.message ||
                '선택한 지역의 날씨를 불러오지 못했습니다.'
        }
    }

// ============================================================
// 시·군 변경
// ============================================================

watch(
    selectedCityName,
    () => {
        if (
            districtOptions.value.length >
            0
        ) {
            selectedDistrictName.value =
                districtOptions
                    .value[0]
        } else {
            selectedDistrictName.value =
                ''
        }

        errorMessage.value =
            ''

        // 구가 없는 시/군은 여기서 바로 미리 조회
        if (
            districtOptions.value.length ===
            0
        ) {
            prefetchSelectedWeather()
        }
    },
)

// ============================================================
// 구 변경
//
// 사용자가 구를 선택하는 순간 API 미리 요청
// ============================================================

watch(
    selectedDistrictName,
    () => {
        errorMessage.value =
            ''

        if (
            selectedDistrictName.value
        ) {
            prefetchSelectedWeather()
        }
    },
)

// ============================================================
// 뒤로가기
// ============================================================

const goHome = () => {
    router.push(
        '/weather',
    )
}

// ============================================================
// 초기 실행
// ============================================================

onMounted(() => {
    if (
        !originalCity.value ||
        !fixedRegion.value
    ) {
        return
    }

    const firstCity =
        cityOptions.value[0]

    if (firstCity) {
        selectedCityName.value =
            firstCity.name

        selectedDistrictName.value =
            firstCity
                .districts?.[0] ??
            ''
    }

    // 기존 시·도 날씨 즉시 표시
    loadInitialWeather()

    // 첫 번째 상세 지역도 백그라운드에서 미리 조회
    prefetchSelectedWeather()
})
</script>

<template>
    <div class="detail-page">
        <main class="detail-container">

            <template v-if="
                originalCity &&
                fixedRegion
            ">
                <!-- 뒤로가기 -->

                <button class="back-button" @click="goHome">
                    ← 날씨 대시보드
                </button>

                <!-- HEADER -->

                <div class="detail-header">
                    <div>
                        <p class="eyebrow">
                            WEATHER DETAIL
                        </p>

                        <h1>
                            {{
                                displayLocation
                            }}
                            상세 날씨
                        </h1>

                        <p>
                            {{
                                currentWeather
                                    ?.description ??
                                '현재 지역의 상세 날씨를 확인해 보세요.'
                            }}
                        </p>
                    </div>

                    <div v-if="
                        currentWeather
                    " class="main-weather">
                        <span>
                            {{
                                weatherIcon
                            }}
                        </span>

                        <div>
                            <strong>
                                {{
                                    convertTemperature(
                                        currentWeather.temp,
                                    )
                                }}{{
                                    temperatureSymbol
                                }}
                            </strong>

                            <small>
                                {{
                                    currentWeather.status
                                }}
                            </small>
                        </div>
                    </div>
                </div>

                <!-- 지역 상세 조회 -->

                <section class="location-search-card">
                    <div class="location-search-header">
                        <div class="search-header-icon">
                            📍
                        </div>

                        <div>
                            <h2>
                                {{
                                    fixedRegion.name
                                }}
                                지역 상세 조회
                            </h2>

                            <p>
                                {{
                                    fixedRegion.name
                                }}
                                내 시·군과 구를 선택하여 실시간 날씨를 확인하세요.
                            </p>
                        </div>
                    </div>

                    <div class="location-controls">
                        <!-- 시·도 -->

                        <div class="select-group">
                            <label>
                                시·도
                            </label>

                            <div class="fixed-region">
                                <span>
                                    📍
                                </span>

                                <strong>
                                    {{
                                        fixedRegion.name
                                    }}
                                </strong>

                                <small>
                                    고정
                                </small>
                            </div>
                        </div>

                        <!-- 시·군 -->

                        <div class="select-group">
                            <label for="citySelect">
                                시·군 선택
                            </label>

                            <select id="citySelect" v-model="selectedCityName
                                ">
                                <option v-for="
city in
    cityOptions
                                    " :key="city.name
                                        " :value="city.name
                                            ">
                                    {{
                                        city.name
                                    }}
                                </option>
                            </select>
                        </div>

                        <!-- 구 -->

                        <div class="select-group">
                            <label for="districtSelect">
                                구 선택
                            </label>

                            <select id="districtSelect" v-model="selectedDistrictName
                                " :disabled="!hasDistricts
                                    ">
                                <template v-if="
                                    hasDistricts
                                ">
                                    <option v-for="
district in
    districtOptions
                                        " :key="district
                                            " :value="district
                                                ">
                                        {{
                                            district
                                        }}
                                    </option>
                                </template>

                                <option v-else value="">
                                    구 없음 · 시/군 전체
                                </option>
                            </select>
                        </div>

                        <!-- 조회 -->

                        <button class="location-search-button" @click="
                            searchLocalWeather
                        ">
                            🔍 날씨 조회
                        </button>
                    </div>

                    <!-- 선택 경로 -->

                    <div class="selected-path">
                        <span>
                            현재 선택
                        </span>

                        <strong>
                            {{
                                fixedRegion.name
                            }}

                            &gt;

                            {{
                                selectedCityName
                            }}

                            <template v-if="
                                selectedDistrictName
                            ">
                                &gt;

                                {{
                                    selectedDistrictName
                                }}
                            </template>
                        </strong>
                    </div>

                    <!-- 오류 -->

                    <div v-if="
                        errorMessage
                    " class="search-error">
                        ⚠️
                        {{
                            errorMessage
                        }}
                    </div>
                </section>

                <!-- 상세 날씨 -->

                <section v-if="
                    currentWeather
                " class="detail-card">
                    <div class="current-weather">
                        <div>
                            <span>
                                현재 날씨
                            </span>

                            <strong>
                                {{
                                    currentWeather.status
                                }}
                            </strong>
                        </div>

                        <div>
                            <span>
                                현재 기온
                            </span>

                            <strong>
                                {{
                                    convertTemperature(
                                        currentWeather.temp,
                                    )
                                }}{{
                                    temperatureSymbol
                                }}
                            </strong>
                        </div>

                        <div>
                            <span>
                                체감 온도
                            </span>

                            <strong>
                                {{
                                    convertTemperature(
                                        currentWeather.feelsLike ??
                                        currentWeather.temp,
                                    )
                                }}{{
                                    temperatureSymbol
                                }}
                            </strong>
                        </div>
                    </div>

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
                                    currentWeather.humidity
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
                                    currentWeather.wind
                                }}
                                m/s
                            </strong>
                        </div>

                        <div class="info-card">
                            <span class="icon">
                                🌧️
                            </span>

                            <p>
                                강수 지표
                            </p>

                            <strong>
                                {{
                                    currentWeather.precipitation ??
                                    0
                                }}%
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
                                    currentWeather.pressure ??
                                    '-'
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
                                    currentWeather.visibility ??
                                    '-'
                                }}
                                km
                            </strong>
                        </div>
                    </div>

                    <div class="selected-location-info">
                        <span>
                            📍
                        </span>

                        <div>
                            <small>
                                현재 조회 지역
                            </small>

                            <strong>
                                {{
                                    displayLocation
                                }}
                            </strong>
                        </div>

                        <span v-if="
                            currentWeather.isLive
                        " class="live-badge">
                            ● LIVE
                        </span>
                    </div>
                </section>
            </template>

            <!-- 도시 없음 -->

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

                    <button @click="
                        goHome
                    ">
                        날씨 대시보드로 돌아가기
                    </button>
                </div>
            </template>
        </main>
    </div>
</template>

<style scoped>
.detail-page {
    width: 100%;
    min-height: calc(100vh - 90px);
    padding: 42px;
    box-sizing: border-box;

    background:
        radial-gradient(circle at 5% 0%,
            rgba(92, 124, 250, 0.12),
            transparent 30%),
        radial-gradient(circle at 100% 0%,
            rgba(102, 217, 232, 0.12),
            transparent 30%),
        #f4f7fb;
}

.detail-container {
    width: min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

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
    background: #f5f7fc;
    color: #5271df;
}

.detail-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 30px;
    margin-bottom: 25px;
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

    font-size: 13px;
}

.main-weather {
    display: flex;
    align-items: center;

    gap: 15px;

    min-width: 180px;

    padding: 20px 25px;

    background: white;

    border: 1px solid #e1e7ef;
    border-radius: 18px;

    box-shadow:
        0 10px 30px rgba(43, 58, 82, 0.06);
}

.main-weather>span {
    font-size: 45px;
}

.main-weather>div {
    display: flex;
    flex-direction: column;
}

.main-weather strong {
    color: #172136;

    font-size: 36px;
    line-height: 1;
}

.main-weather small {
    margin-top: 7px;

    color: #8792a5;

    font-size: 11px;
}

/* ============================================================
LOCATION SEARCH
============================================================ */

.location-search-card {
    margin-bottom: 20px;
    padding: 26px;

    background:
        rgba(255, 255, 255, 0.96);

    border: 1px solid #e0e6ee;
    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}

.location-search-header {
    display: flex;
    align-items: flex-start;

    gap: 12px;
}

.search-header-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 38px;
    height: 38px;

    flex-shrink: 0;

    background: #edf2ff;

    border-radius: 10px;

    font-size: 17px;
}

.location-search-header h2 {
    margin: 0;

    color: #263249;

    font-size: 18px;
}

.location-search-header p {
    margin: 5px 0 0;

    color: #96a0b1;

    font-size: 11px;
}

.location-controls {
    display: grid;

    grid-template-columns:
        1fr 1.25fr 1.25fr 135px;

    align-items: end;

    gap: 12px;

    margin-top: 22px;
}

.select-group {
    min-width: 0;
}

.select-group label {
    display: block;

    margin-bottom: 7px;

    color: #7d899b;

    font-size: 10px;
    font-weight: 750;
}

.fixed-region {
    display: flex;
    align-items: center;

    gap: 8px;

    height: 46px;

    padding: 0 14px;

    background: #eef2ff;
    color: #455fc1;

    border:
        1px solid #cbd6fb;

    border-radius: 11px;
}

.fixed-region>span {
    font-size: 14px;
}

.fixed-region strong {
    overflow: hidden;

    text-overflow: ellipsis;
    white-space: nowrap;

    font-size: 12px;
}

.fixed-region small {
    margin-left: auto;

    padding: 4px 6px;

    background: white;
    color: #7383b5;

    border-radius: 5px;

    font-size: 8px;

    white-space: nowrap;
}

.select-group select {
    width: 100%;
    height: 46px;

    padding: 0 14px;

    background: #f8fafc;
    color: #344158;

    border:
        1px solid #dce3eb;

    border-radius: 11px;

    outline: none;
    cursor: pointer;
}

.select-group select:focus {
    background: white;

    border-color: #6683e6;

    box-shadow:
        0 0 0 3px rgba(82, 113, 223, 0.09);
}

.select-group select:disabled {
    background: #f1f3f6;
    color: #9da5b2;

    cursor: not-allowed;
}

.location-search-button {
    height: 46px;

    background: #5271df;
    color: white;

    border: 0;
    border-radius: 11px;

    cursor: pointer;

    font-size: 12px;
    font-weight: 750;

    transition: 0.2s;
}

.location-search-button:hover {
    background: #405dcc;

    transform:
        translateY(-1px);

    box-shadow:
        0 7px 18px rgba(82, 113, 223, 0.2);
}

.location-search-button:active {
    transform:
        translateY(0);
}

.selected-path {
    display: flex;
    align-items: center;

    gap: 10px;

    margin-top: 15px;

    padding: 11px 14px;

    background: #f6f8fc;

    border-radius: 9px;
}

.selected-path span {
    color: #9aa4b3;

    font-size: 9px;
}

.selected-path strong {
    color: #56657b;

    font-size: 11px;
}

.search-error {
    margin-top: 13px;

    padding: 10px 13px;

    background: #fff6f6;
    color: #c95d5d;

    border:
        1px solid #f3cece;

    border-radius: 9px;

    font-size: 10px;
}

/* ============================================================
DETAIL
============================================================ */

.detail-card {
    padding: 30px;

    background: white;

    border:
        1px solid #e0e6ee;

    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}

.current-weather {
    display: grid;

    grid-template-columns:
        repeat(3,
            minmax(0, 1fr));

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

.weather-details {
    display: grid;

    grid-template-columns:
        repeat(5,
            minmax(0, 1fr));

    gap: 12px;
}

.info-card {
    padding: 20px;

    background: #fafcff;

    border:
        1px solid #e8edf3;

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

.selected-location-info {
    display: flex;
    align-items: center;

    gap: 12px;

    margin-top: 20px;

    padding: 15px 17px;

    background: #f3f6fb;

    border-radius: 12px;
}

.selected-location-info>div {
    display: flex;
    flex-direction: column;

    gap: 3px;
}

.selected-location-info small {
    color: #99a3b3;

    font-size: 9px;
}

.selected-location-info strong {
    color: #334057;

    font-size: 13px;
}

.live-badge {
    margin-left: auto;

    padding: 6px 9px;

    background: #eaf8ef;
    color: #35a95a;

    border-radius: 7px;

    font-size: 8px;
    font-weight: 850;
}

/* ============================================================
NOT FOUND
============================================================ */

.not-found-city {
    padding: 100px 20px;

    text-align: center;
}

.not-found-city>div {
    font-size: 50px;
}

.not-found-city h1 {
    color: #263249;
}

.not-found-city p {
    color: #929cab;
}

.not-found-city button {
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

@media (max-width: 1100px) {
    .location-controls {
        grid-template-columns:
            repeat(2,
                minmax(0, 1fr));
    }

    .location-search-button {
        width: 100%;
    }

    .weather-details {
        grid-template-columns:
            repeat(3,
                minmax(0, 1fr));
    }
}

@media (max-width: 800px) {
    .detail-page {
        padding:
            30px 20px 50px;
    }

    .detail-container {
        width: 100%;
    }

    .detail-header {
        flex-direction: column;

        align-items:
            flex-start;
    }

    .location-controls {
        grid-template-columns:
            1fr;
    }

    .current-weather {
        grid-template-columns:
            1fr;
    }

    .weather-details {
        grid-template-columns:
            repeat(2,
                minmax(0, 1fr));
    }
}

@media (max-width: 500px) {
    .weather-details {
        grid-template-columns:
            1fr;
    }

    .detail-header h1 {
        font-size: 30px;
    }

    .location-search-card,
    .detail-card {
        padding: 20px;
    }
}
</style>