<script setup>
import {
    computed,
    onMounted,
    ref,
    watch,
    watchEffect,
} from 'vue'

import {
    useRouter,
} from 'vue-router'

import {
    useConfigStore,
} from '../stores/configStore'

import {
    weatherData,
} from '../data/WeatherData'

import {
    getWeatherList,
} from '../api/WeatherApi'

import WeatherMap
    from '../components/exercise/WeatherMap.vue'

import WeatherList
    from '../components/exercise/WeatherList.vue'

import WeatherStatusBar
    from '../components/exercise/WeatherStatusBar.vue'

// ============================================================
// Router / Store
// ============================================================

const router = useRouter()

const configStore =
    useConfigStore()

// ============================================================
// 날씨 데이터
// ============================================================

const weatherList =
    ref(
        weatherData.map(
            (item) => ({
                ...item,
            }),
        ),
    )

// ============================================================
// 상태
// ============================================================

const searchQuery =
    ref('')

const selectedStatus =
    ref('전체')

const sortOption =
    ref('default')

const selectedCityId =
    ref(null)

const favoriteIds =
    ref([])

const showFavoritesOnly =
    ref(false)

const isLoading =
    ref(false)

const apiError =
    ref('')

const selectedCityInfo =
    ref(
        '원하는 도시 카드를 선택해 보세요.',
    )

// ============================================================
// 온도 단위
// ============================================================

const temperatureSymbol =
    computed(
        () =>
            configStore.unitSymbol,
    )

const convertTemperature = (
    temp,
) => {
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
// API
// ============================================================

const loadWeather = async () => {
    isLoading.value = true

    apiError.value = ''

    try {
        const result =
            await getWeatherList(
                weatherData,
            )

        weatherList.value =
            result

        const liveCount =
            result.filter(
                (item) =>
                    item.isLive,
            ).length

        if (
            liveCount <
            result.length
        ) {
            apiError.value =
                `${result.length - liveCount}개 지역의 실시간 날씨를 불러오지 못해 기본 데이터를 표시하고 있습니다.`
        }
    } catch (error) {
        console.error(
            '전국 날씨 데이터 호출 실패:',
            error,
        )

        apiError.value =
            '실시간 날씨 데이터를 불러오지 못했습니다. API Key와 인터넷 연결을 확인해 주세요.'

        weatherList.value =
            weatherData.map(
                (item) => ({
                    ...item,
                }),
            )
    } finally {
        isLoading.value =
            false
    }
}

// ============================================================
// 필터
// ============================================================

const filteredWeatherList =
    computed(() => {
        const keyword =
            searchQuery.value.trim()

        return weatherList.value.filter(
            (item) => {
                const matchesSearch =
                    keyword === '' ||
                    item.name.includes(
                        keyword,
                    )

                const matchesStatus =
                    selectedStatus.value ===
                    '전체' ||
                    item.status ===
                    selectedStatus.value

                const matchesFavorite =
                    !showFavoritesOnly.value ||
                    favoriteIds.value.includes(
                        item.id,
                    )

                return (
                    matchesSearch &&
                    matchesStatus &&
                    matchesFavorite
                )
            },
        )
    })

// ============================================================
// 정렬
// ============================================================

const sortedWeatherList =
    computed(() => {
        const list = [
            ...filteredWeatherList.value,
        ]

        if (
            sortOption.value ===
            'high'
        ) {
            return list.sort(
                (a, b) =>
                    b.temp -
                    a.temp,
            )
        }

        if (
            sortOption.value ===
            'low'
        ) {
            return list.sort(
                (a, b) =>
                    a.temp -
                    b.temp,
            )
        }

        if (
            sortOption.value ===
            'name'
        ) {
            return list.sort(
                (a, b) =>
                    a.name.localeCompare(
                        b.name,
                        'ko',
                    ),
            )
        }

        return list
    })

// ============================================================
// 평균 기온
// ============================================================

const averageTemp =
    computed(() => {
        if (
            weatherList.value
                .length === 0
        ) {
            return 0
        }

        const total =
            weatherList.value.reduce(
                (
                    sum,
                    item,
                ) =>
                    sum +
                    item.temp,
                0,
            )

        const average =
            total /
            weatherList.value.length

        return convertTemperature(
            Number(
                average.toFixed(
                    1,
                ),
            ),
        )
    })

// ============================================================
// 평균 습도
// ============================================================

const averageHumidity =
    computed(() => {
        if (
            weatherList.value
                .length === 0
        ) {
            return 0
        }

        const total =
            weatherList.value.reduce(
                (
                    sum,
                    item,
                ) =>
                    sum +
                    item.humidity,
                0,
            )

        return Math.round(
            total /
            weatherList.value
                .length,
        )
    })

// ============================================================
// 평균 풍속
// ============================================================

const averageWind =
    computed(() => {
        if (
            weatherList.value
                .length === 0
        ) {
            return 0
        }

        const total =
            weatherList.value.reduce(
                (
                    sum,
                    item,
                ) =>
                    sum +
                    item.wind,
                0,
            )

        return (
            total /
            weatherList.value.length
        ).toFixed(1)
    })

// ============================================================
// 가장 더운 도시
// ============================================================

const hottestCity =
    computed(() => {
        if (
            weatherList.value
                .length === 0
        ) {
            return null
        }

        return weatherList.value.reduce(
            (
                max,
                item,
            ) =>
                item.temp >
                    max.temp
                    ? item
                    : max,
        )
    })

// ============================================================
// 가장 선선한 도시
// ============================================================

const coolestCity =
    computed(() => {
        if (
            weatherList.value
                .length === 0
        ) {
            return null
        }

        return weatherList.value.reduce(
            (
                min,
                item,
            ) =>
                item.temp <
                    min.temp
                    ? item
                    : min,
        )
    })

// ============================================================
// 날씨 통계
// ============================================================

const weatherStatistics =
    computed(() => ({
        sunny:
            weatherList.value.filter(
                (item) =>
                    item.status ===
                    '맑음',
            ).length,

        rainy:
            weatherList.value.filter(
                (item) =>
                    item.status ===
                    '비',
            ).length,

        cloudy:
            weatherList.value.filter(
                (item) =>
                    item.status ===
                    '구름',
            ).length,

        snow:
            weatherList.value.filter(
                (item) =>
                    item.status ===
                    '눈',
            ).length,
    }))

// ============================================================
// 도시 선택
// ============================================================

const selectCity = (
    item,
) => {
    selectedCityId.value =
        item.id

    selectedCityInfo.value =
        `${item.name} 선택 · ` +
        `${convertTemperature(
            item.temp,
        )}${temperatureSymbol.value} · ` +
        `${item.status} · ` +
        `습도 ${item.humidity}%`
}

// ============================================================
// 상세 페이지
// WeatherCard에서는 city id가 emit됨
// ============================================================

const showDetail = (
    cityId,
) => {
    router.push(
        `/weather/${cityId}`,
    )
}

// ============================================================
// 즐겨찾기
// ============================================================

const toggleFavorite = (
    id,
) => {
    if (
        favoriteIds.value.includes(
            id,
        )
    ) {
        favoriteIds.value =
            favoriteIds.value.filter(
                (
                    favoriteId,
                ) =>
                    favoriteId !==
                    id,
            )

        return
    }

    favoriteIds.value.push(
        id,
    )
}

// ============================================================
// 즐겨찾기만 보기
// ============================================================

const toggleFavoritesOnly =
    () => {
        showFavoritesOnly.value =
            !showFavoritesOnly.value

        if (
            showFavoritesOnly.value
        ) {
            selectedCityInfo.value =
                `즐겨찾기한 ${favoriteIds.value.length}개 지역만 표시합니다.`
        } else {
            selectedCityInfo.value =
                '전체 지역을 표시합니다.'
        }
    }

// ============================================================
// 검색
// ============================================================

const searchCity = () => {
    const keyword =
        searchQuery.value.trim()

    if (!keyword) {
        selectedCityInfo.value =
            '검색할 지역 이름을 입력해 주세요.'

        return
    }

    const city =
        weatherList.value.find(
            (item) =>
                item.name.includes(
                    keyword,
                ),
        )

    if (!city) {
        selectedCityId.value =
            null

        selectedCityInfo.value =
            `'${keyword}'에 해당하는 지역을 찾을 수 없습니다.`

        return
    }

    selectedCityId.value =
        city.id

    selectedCityInfo.value =
        `${city.name}을(를) 검색했습니다.`
}

// ============================================================
// 초기화
// ============================================================

const resetFilter = () => {
    searchQuery.value = ''

    selectedStatus.value =
        '전체'

    sortOption.value =
        'default'

    selectedCityId.value =
        null

    showFavoritesOnly.value =
        false

    selectedCityInfo.value =
        '검색 조건이 초기화되었습니다.'
}

// ============================================================
// 아이콘
// ============================================================

const getWeatherIcon = (
    status,
) => {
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
        status === '구름'
    ) {
        return '☁️'
    }

    if (
        status === '눈'
    ) {
        return '❄️'
    }

    if (
        status === '흐림'
    ) {
        return '🌫️'
    }

    return '🌤️'
}

// ============================================================
// 설명
// ============================================================

const getWeatherDescription = (
    item,
) => {
    if (
        item.description
    ) {
        return item.description
    }

    if (
        item.status === '비'
    ) {
        return '우산을 준비하는 것이 좋습니다.'
    }

    if (
        item.status === '구름'
    ) {
        return '구름이 많은 날씨입니다.'
    }

    if (
        item.temp >= 28
    ) {
        return '외출 시 더위에 주의하세요.'
    }

    if (
        item.temp < 20
    ) {
        return '선선하고 활동하기 좋은 날씨입니다.'
    }

    return '야외 활동하기 좋은 날씨입니다.'
}

// ============================================================
// Pinia 단위 변경
// ============================================================

const toggleUnit = () => {
    configStore.toggleUnit()

    selectedCityInfo.value =
        `기온 단위를 ${configStore.unitName}(${configStore.unitSymbol})로 변경했습니다.`
}

// ============================================================
// watch
// ============================================================

watch(
    selectedCityInfo,

    (
        newValue,
        oldValue,
    ) => {
        console.log(
            '[watch] 상태바 변경',
        )

        console.log(
            '이전:',
            oldValue,
        )

        console.log(
            '현재:',
            newValue,
        )
    },
)

// ============================================================
// watchEffect
// ============================================================

watchEffect(() => {
    const keyword =
        searchQuery.value.trim()

    if (!keyword) {
        console.log(
            '[watchEffect] 전체 지역 표시',
        )

        return
    }

    const matched =
        weatherList.value.filter(
            (item) =>
                item.name.includes(
                    keyword,
                ),
        )

    console.log(
        `[watchEffect] '${keyword}' 검색 결과`,
        matched,
    )
})

// ============================================================
// 최초 API 호출
// ============================================================

onMounted(() => {
    loadWeather()
})
</script>

<template>
    <div class="weather-page">
        <main class="dashboard">

            <!-- ==================================================
            HEADER
            =================================================== -->
            <header class="dashboard-header">
                <div>
                    <p class="eyebrow">
                        WEATHER DASHBOARD
                    </p>

                    <h1>
                        오늘의 날씨
                        <span>☀️</span>
                    </h1>

                    <p class="header-description">
                        전국 17개 시·도의 실시간 날씨를 검색하고 비교해 보세요.
                    </p>
                </div>

                <div class="header-actions">

                    <div class="unit-control">
                        <span>
                            날씨단위:
                        </span>

                        <strong>
                            {{ configStore.unitName }}
                            ({{ temperatureSymbol }})
                        </strong>

                        <button @click="toggleUnit">
                            단위변경
                        </button>
                    </div>

                    <div class="header-stats">
                        <div>
                            <span>
                                등록 지역
                            </span>

                            <strong>
                                {{ weatherList.length }}
                            </strong>
                        </div>

                        <div class="divider"></div>

                        <div>
                            <span>
                                즐겨찾기
                            </span>

                            <strong>
                                {{ favoriteIds.length }}
                            </strong>
                        </div>
                    </div>
                </div>
            </header>

            <!-- ==================================================
            API 오류
            =================================================== -->

            <div v-if="apiError" class="api-warning">
                <span>
                    ⚠️
                </span>

                <div>
                    <strong>
                        실시간 날씨 데이터를 일부 불러오지 못했습니다.
                    </strong>

                    <p>
                        {{ apiError }}
                    </p>
                </div>
            </div>

            <!-- ==================================================
            상단
            =================================================== -->

            <section class="top-grid">

                <!-- 검색 -->
                <article class="panel top-panel">

                    <div class="section-title">
                        <span class="section-number">
                            01
                        </span>

                        <div>
                            <h2>
                                도시 검색 & 필터
                            </h2>

                            <p>
                                전국 지역의 날씨를 검색하거나 상태별로 확인해 보세요.
                            </p>
                        </div>
                    </div>

                    <div class="search-row">

                        <div class="search-input">
                            <span>
                                🔍
                            </span>

                            <input v-model="searchQuery" type="text" placeholder="지역 이름을 입력하세요. 예) 서울, 부산, 제주"
                                @keyup.enter="searchCity" />
                        </div>

                        <button class="search-button" @click="searchCity">
                            검색
                        </button>

                        <button class="reset-button" @click="resetFilter">
                            ↻ 초기화
                        </button>
                    </div>

                    <div class="current-search">
                        <div>
                            <span>
                                현재 검색
                            </span>

                            <strong>
                                {{
                                    searchQuery ||
                                    '전체 지역'
                                }}
                            </strong>
                        </div>

                        <span class="result-count">
                            {{ sortedWeatherList.length }}
                            개 결과
                        </span>
                    </div>

                    <div class="filter-row">

                        <div>
                            <span class="filter-label">
                                날씨 상태
                            </span>

                            <div class="filter-buttons">

                                <button v-for="status in [
                                    '전체',
                                    '맑음',
                                    '비',
                                    '구름',
                                    '눈',
                                ]" :key="status" class="filter-button" :class="{
                                    active:
                                        selectedStatus ===
                                        status,
                                }" @click="
                                    selectedStatus =
                                    status
                                    ">
                                    {{ status }}
                                </button>

                            </div>
                        </div>

                        <div class="right-filters">

                            <div>
                                <span class="filter-label">
                                    즐겨찾기
                                </span>

                                <button class="favorite-filter-button" :class="{
                                    active:
                                        showFavoritesOnly,
                                }" @click="
                                    toggleFavoritesOnly
                                ">
                                    {{
                                        showFavoritesOnly
                                            ? '★'
                                            : '☆'
                                    }}
                                    즐겨찾기만
                                </button>
                            </div>

                            <div class="sort-filter">

                                <label>
                                    정렬 기준
                                </label>

                                <select v-model="sortOption">
                                    <option value="default">
                                        기본 순서
                                    </option>

                                    <option value="high">
                                        기온 높은 순
                                    </option>

                                    <option value="low">
                                        기온 낮은 순
                                    </option>

                                    <option value="name">
                                        지역 이름순
                                    </option>
                                </select>
                            </div>

                        </div>
                    </div>

                </article>

                <!-- 요약 -->
                <article class="panel top-panel">

                    <div class="section-title">
                        <span class="section-number">
                            02
                        </span>

                        <div>
                            <h2>
                                오늘의 전국 날씨 요약
                            </h2>

                            <p>
                                등록된 {{ weatherList.length }}개 지역의 데이터를 기준으로 계산합니다.
                            </p>
                        </div>
                    </div>

                    <div class="summary-grid">

                        <div class="summary-card">
                            <span class="summary-icon">
                                🌡️
                            </span>

                            <div>
                                <p>
                                    평균 기온
                                </p>

                                <strong>
                                    {{ averageTemp }}
                                    <small>
                                        {{ temperatureSymbol }}
                                    </small>
                                </strong>
                            </div>
                        </div>

                        <div v-if="hottestCity" class="summary-card">
                            <span class="summary-icon">
                                🔥
                            </span>

                            <div>
                                <p>
                                    가장 더운 지역
                                </p>

                                <strong>
                                    {{ hottestCity.name }}
                                </strong>

                                <small>
                                    {{
                                        convertTemperature(
                                            hottestCity.temp,
                                        )
                                    }}
                                    {{ temperatureSymbol }}
                                </small>
                            </div>
                        </div>

                        <div v-if="coolestCity" class="summary-card">
                            <span class="summary-icon">
                                ❄️
                            </span>

                            <div>
                                <p>
                                    가장 선선한 지역
                                </p>

                                <strong>
                                    {{ coolestCity.name }}
                                </strong>

                                <small>
                                    {{
                                        convertTemperature(
                                            coolestCity.temp,
                                        )
                                    }}
                                    {{ temperatureSymbol }}
                                </small>
                            </div>
                        </div>

                        <div class="summary-card">
                            <span class="summary-icon">
                                💧
                            </span>

                            <div>
                                <p>
                                    평균 습도
                                </p>

                                <strong>
                                    {{ averageHumidity }}%
                                </strong>
                            </div>
                        </div>

                        <div class="summary-card">
                            <span class="summary-icon">
                                💨
                            </span>

                            <div>
                                <p>
                                    평균 풍속
                                </p>

                                <strong>
                                    {{ averageWind }}
                                    <small>
                                        m/s
                                    </small>
                                </strong>
                            </div>
                        </div>

                        <div class="summary-card">
                            <span class="summary-icon">
                                📊
                            </span>

                            <div>
                                <p>
                                    날씨 분포
                                </p>

                                <div class="weather-statistics">
                                    <span>
                                        ☀️ {{ weatherStatistics.sunny }}
                                    </span>

                                    <span>
                                        🌧️ {{ weatherStatistics.rainy }}
                                    </span>

                                    <span>
                                        ☁️ {{ weatherStatistics.cloudy }}
                                    </span>
                                </div>
                            </div>
                        </div>

                    </div>

                </article>
            </section>

            <!-- ==================================================
            지도
            =================================================== -->

            <WeatherMap class="weather-map-section" :weather-list="weatherList" :selected-city-id="selectedCityId"
                @select-city="selectCity" />

            <!-- ==================================================
            지역 카드
            =================================================== -->

            <section class="panel weather-list-section">

                <WeatherList :weather-list="sortedWeatherList" :selected-city-id="selectedCityId"
                    :favorite-ids="favoriteIds" :show-favorites-only="showFavoritesOnly" :search-query="searchQuery"
                    :get-weather-icon="getWeatherIcon" :get-weather-description="getWeatherDescription"
                    @select-card="selectCity" @toggle-favorite="toggleFavorite" @click-detail="showDetail"
                    @reset="resetFilter" @toggle-favorites="toggleFavoritesOnly" />

            </section>

            <!-- ==================================================
            상태 바
            =================================================== -->

            <WeatherStatusBar :selected-city-info="selectedCityInfo" :city-count="weatherList.length"
                :favorite-count="favoriteIds.length" :temperature-symbol="temperatureSymbol" />

            <div v-if="isLoading" class="loading-overlay">
                <div class="loading-box">
                    <span>
                        🌤️
                    </span>

                    <strong>
                        전국 실시간 날씨를 불러오는 중입니다...
                    </strong>
                </div>
            </div>

        </main>
    </div>
</template>

<style scoped>
:global(html),
:global(body),
:global(#app) {
    width: 100%;
    min-width: 320px;
    margin: 0;
    padding: 0;
}

:global(#app) {
    max-width: none !important;
}

.weather-page,
.weather-page * {
    box-sizing: border-box;
}

.weather-page {
    width: 100%;
    min-height: 100vh;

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

.dashboard {
    position: relative;

    width:
        min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

/* HEADER */

.dashboard-header {
    display: flex;

    align-items:
        flex-end;

    justify-content:
        space-between;

    gap: 30px;

    margin-bottom: 28px;
}

.eyebrow {
    margin: 0 0 8px;

    color: #5574e5;

    font-size: 12px;

    font-weight: 800;

    letter-spacing: 2.5px;
}

.dashboard-header h1 {
    margin: 0;

    color: #172136;

    font-size: 40px;

    line-height: 1.2;
}

.dashboard-header h1 span {
    font-size: 30px;
}

.header-description {
    margin: 10px 0 0;

    color: #8792a5;

    font-size: 14px;
}

.header-actions {
    display: flex;

    align-items: center;

    gap: 12px;
}

.unit-control {
    display: flex;

    align-items: center;

    gap: 8px;

    font-size: 11px;
}

.unit-control span {
    color: #8e98a9;
}

.unit-control strong {
    color: #59677c;
}

.unit-control button {
    height: 42px;

    padding: 0 14px;

    background: #5271df;

    color: white;

    border: 0;

    border-radius: 10px;

    cursor: pointer;

    font-size: 11px;

    font-weight: 750;
}

.header-stats {
    display: flex;

    align-items: center;

    gap: 20px;

    padding: 14px 20px;

    background: white;

    border: 1px solid #e1e7ef;

    border-radius: 16px;

    box-shadow:
        0 10px 30px rgba(43, 58, 82, 0.06);
}

.header-stats>div:not(.divider) {
    display: flex;

    align-items: center;

    gap: 8px;
}

.header-stats span {
    color: #8e98a9;

    font-size: 11px;
}

.header-stats strong {
    color: #5271df;

    font-size: 21px;
}

.divider {
    width: 1px;

    height: 28px;

    background: #e1e6ed;
}

/* API ERROR */

.api-warning {
    display: flex;

    align-items: center;

    gap: 16px;

    margin-bottom: 20px;

    padding: 18px 22px;

    background: #fff8e9;

    border: 1px solid #f1d694;

    border-radius: 16px;

    color: #80693e;
}

.api-warning>span {
    font-size: 25px;
}

.api-warning strong {
    display: block;

    margin-bottom: 5px;
}

.api-warning p {
    margin: 0;

    font-size: 12px;
}

/* PANEL */

.panel {
    background: white;

    border: 1px solid #e0e6ee;

    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}

/* TOP */

.top-grid {
    display: grid;

    grid-template-columns:
        repeat(2,
            minmax(0, 1fr));

    gap: 20px;

    margin-bottom: 20px;
}

.top-panel {
    display: flex;

    flex-direction: column;

    min-width: 0;

    padding: 26px;
}

.section-title {
    display: flex;

    align-items:
        flex-start;

    gap: 12px;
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

.section-title h2 {
    margin: 0;

    color: #263249;

    font-size: 19px;
}

.section-title p {
    margin: 5px 0 0;

    color: #96a0b1;

    font-size: 12px;
}

/* SEARCH */

.search-row {
    display: grid;

    grid-template-columns:
        minmax(0, 1fr) 78px 96px;

    gap: 9px;

    margin-top: 24px;
}

.search-input {
    position: relative;
}

.search-input span {
    position: absolute;

    top: 50%;

    left: 15px;

    transform:
        translateY(-50%);
}

.search-input input {
    width: 100%;

    height: 46px;

    padding:
        0 15px 0 44px;

    background: #f8fafc;

    border: 1px solid #dce3eb;

    border-radius: 11px;

    outline: none;
}

.search-button,
.reset-button {
    height: 46px;

    border-radius: 11px;

    cursor: pointer;
}

.search-button {
    background: #5271df;

    color: white;

    border: 0;
}

.reset-button {
    background: white;

    color: #697589;

    border: 1px solid #dce3eb;
}

.current-search {
    display: flex;

    align-items: center;

    justify-content:
        space-between;

    margin-top: 10px;

    font-size: 10px;
}

.current-search>div {
    display: flex;

    gap: 8px;

    color: #929cac;
}

.current-search strong {
    padding: 4px 9px;

    background: #f0f3f8;

    color: #5e6b80;

    border-radius: 6px;
}

.result-count {
    color: #63769c;
}

/* FILTER */

.filter-row {
    display: flex;

    align-items:
        flex-end;

    justify-content:
        space-between;

    gap: 15px;

    margin-top: auto;

    padding-top: 20px;

    border-top:
        1px solid #edf0f4;
}

.filter-label,
.sort-filter label {
    display: block;

    margin-bottom: 8px;

    color: #828d9e;

    font-size: 10px;
}

.filter-buttons {
    display: flex;

    flex-wrap: wrap;

    gap: 7px;
}

.filter-button,
.favorite-filter-button {
    height: 37px;

    padding: 0 11px;

    background: #f7f9fc;

    color: #68758a;

    border: 1px solid #dfe5ec;

    border-radius: 9px;

    cursor: pointer;
}

.filter-button.active {
    background: #edf2ff;

    color: #4564d6;

    border-color: #b9c6f5;
}

.favorite-filter-button.active {
    background: #fff4d9;

    color: #d58a00;

    border-color: #edc76b;
}

.right-filters {
    display: flex;

    align-items:
        flex-end;

    gap: 9px;
}

.sort-filter select {
    width: 145px;

    height: 37px;

    padding: 0 10px;

    background: white;

    border: 1px solid #dce3eb;

    border-radius: 9px;
}

/* SUMMARY */

.summary-grid {
    display: grid;

    grid-template-columns:
        repeat(3,
            minmax(0, 1fr));

    gap: 11px;

    margin-top: 24px;
}

.summary-card {
    display: flex;

    align-items: center;

    gap: 12px;

    padding: 16px;

    background:
        linear-gradient(145deg,
            #fafcff,
            #f7f9fc);

    border: 1px solid #e8edf3;

    border-radius: 13px;
}

.summary-icon {
    display: flex;

    align-items: center;

    justify-content: center;

    width: 41px;

    height: 41px;

    flex-shrink: 0;

    background: #edf3ff;

    border-radius: 11px;
}

.summary-card p {
    margin: 0 0 4px;

    color: #929cab;

    font-size: 9px;
}

.summary-card strong {
    display: block;

    color: #28344a;

    font-size: 16px;
}

.summary-card small {
    color: #7d899b;

    font-size: 9px;
}

.weather-statistics {
    display: flex;

    flex-wrap: wrap;

    gap: 5px;

    font-size: 9px;
}

/* MAP */

.weather-map-section {
    margin-bottom: 20px;
}

/* LIST */

.weather-list-section {
    margin-bottom: 20px;
}

/* LOADING */

.loading-overlay {
    position: fixed;

    inset: 0;

    display: flex;

    align-items: center;

    justify-content: center;

    z-index: 9999;

    background:
        rgba(244,
            247,
            251,
            0.68);

    backdrop-filter:
        blur(3px);
}

.loading-box {
    display: flex;

    align-items: center;

    gap: 12px;

    padding: 20px 25px;

    background: white;

    border: 1px solid #e0e6ee;

    border-radius: 16px;

    box-shadow:
        0 15px 40px rgba(40,
            55,
            80,
            0.15);
}

.loading-box span {
    font-size: 25px;
}

.loading-box strong {
    color: #536176;

    font-size: 13px;
}

/* RESPONSIVE */

@media (max-width: 1050px) {
    .top-grid {
        grid-template-columns:
            1fr;
    }

    .dashboard-header {
        align-items:
            flex-start;
    }

    .header-actions {
        flex-wrap: wrap;

        justify-content:
            flex-end;
    }
}

@media (max-width: 680px) {
    .weather-page {
        padding:
            20px 12px 40px;
    }

    .dashboard {
        width: 100%;
    }

    .dashboard-header {
        flex-direction:
            column;
    }

    .header-actions {
        width: 100%;

        justify-content:
            flex-start;
    }

    .search-row {
        grid-template-columns:
            1fr 1fr;
    }

    .search-input {
        grid-column:
            1 / -1;
    }

    .filter-row {
        flex-direction:
            column;

        align-items:
            stretch;
    }

    .right-filters {
        width: 100%;

        flex-direction:
            column;

        align-items:
            stretch;
    }

    .sort-filter select,
    .favorite-filter-button {
        width: 100%;
    }

    .summary-grid {
        grid-template-columns:
            1fr;
    }
}
</style>