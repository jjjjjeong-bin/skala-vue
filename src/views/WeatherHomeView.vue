<script setup>
import {
    computed,
    ref,
    watch,
    watchEffect,
} from 'vue'

import { useRouter } from 'vue-router'

import { weatherData } from '../data/weatherData'

import BaseDashboardCard
    from '../components/exercise/BaseDashboardCard.vue'

import SearchBar
    from '../components/exercise/SearchBar.vue'

import WeatherSummary
    from '../components/exercise/WeatherSummary.vue'

import WeatherList
    from '../components/exercise/WeatherList.vue'

import WeatherStatusBar
    from '../components/exercise/WeatherStatusBar.vue'

// ============================================================
// Router
// ============================================================

const router = useRouter()

// ============================================================
// 날씨 데이터
// ============================================================

const weatherList = ref(
    weatherData.map((item) => ({
        ...item,
    })),
)

// ============================================================
// 상태 관리
// ============================================================

const searchQuery = ref('')
const selectedStatus = ref('전체')
const sortOption = ref('default')
const selectedCityId = ref(null)
const favoriteIds = ref([])
const showFavoritesOnly = ref(false)
const temperatureUnit = ref('C')

const selectedCityInfo = ref(
    '원하는 도시 카드를 선택해 보세요.',
)

// ============================================================
// 검색 + 필터
// ============================================================

const filteredWeatherList = computed(() => {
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

const sortedWeatherList = computed(() => {
    const list = [
        ...filteredWeatherList.value,
    ]

    if (sortOption.value === 'high') {
        return list.sort(
            (a, b) =>
                b.temp - a.temp,
        )
    }

    if (sortOption.value === 'low') {
        return list.sort(
            (a, b) =>
                a.temp - b.temp,
        )
    }

    if (sortOption.value === 'name') {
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
// 기온
// ============================================================

const convertTemperature = (temp) => {
    if (
        temperatureUnit.value === 'F'
    ) {
        return (
            (temp * 9) / 5 +
            32
        ).toFixed(1)
    }

    return temp
}

const temperatureSymbol =
    computed(() =>
        temperatureUnit.value === 'C'
            ? '°C'
            : '°F',
    )

const changeTemperatureUnit = (
    unit,
) => {
    temperatureUnit.value = unit

    selectedCityInfo.value =
        unit === 'C'
            ? '기온 단위를 섭씨(°C)로 변경했습니다.'
            : '기온 단위를 화씨(°F)로 변경했습니다.'
}

// ============================================================
// 통계
// ============================================================

const averageTempCelsius =
    computed(() => {
        const total =
            weatherList.value.reduce(
                (sum, item) =>
                    sum + item.temp,
                0,
            )

        return (
            total /
            weatherList.value.length
        )
    })

const averageTemp = computed(() => {
    if (
        temperatureUnit.value === 'F'
    ) {
        return (
            (averageTempCelsius.value *
                9) /
            5 +
            32
        ).toFixed(1)
    }

    return averageTempCelsius.value.toFixed(
        1,
    )
})

const averageHumidity =
    computed(() => {
        const total =
            weatherList.value.reduce(
                (sum, item) =>
                    sum +
                    item.humidity,
                0,
            )

        return Math.round(
            total /
            weatherList.value.length,
        )
    })

const averageWind = computed(() => {
    const total =
        weatherList.value.reduce(
            (sum, item) =>
                sum + item.wind,
            0,
        )

    return (
        total /
        weatherList.value.length
    ).toFixed(1)
})

const hottestCity = computed(() =>
    weatherList.value.reduce(
        (max, item) =>
            item.temp > max.temp
                ? item
                : max,
    ),
)

const coolestCity = computed(() =>
    weatherList.value.reduce(
        (min, item) =>
            item.temp < min.temp
                ? item
                : min,
    ),
)

const weatherStatistics =
    computed(() => ({
        sunny:
            weatherList.value.filter(
                (item) =>
                    item.status === '맑음',
            ).length,

        rainy:
            weatherList.value.filter(
                (item) =>
                    item.status === '비',
            ).length,

        cloudy:
            weatherList.value.filter(
                (item) =>
                    item.status === '구름',
            ).length,
    }))

// ============================================================
// 카드 선택
// ============================================================

const selectCity = (item) => {
    selectedCityId.value = item.id

    selectedCityInfo.value =
        `${item.name} 선택 · ` +
        `${convertTemperature(item.temp)}${temperatureSymbol.value} · ` +
        `${item.status} · 습도 ${item.humidity}%`
}

// ============================================================
// Router 상세보기
//
// 기존 window.alert() 제거
// Programmatic Navigation 적용
// ============================================================

const goToDetail = (id) => {
    router.push(
        '/weather/' + id,
    )
}

// ============================================================
// 즐겨찾기
// ============================================================

const toggleFavorite = (id) => {
    if (
        favoriteIds.value.includes(id)
    ) {
        favoriteIds.value =
            favoriteIds.value.filter(
                (item) =>
                    item !== id,
            )

        return
    }

    favoriteIds.value.push(id)
}

const toggleFavoritesOnly = () => {
    showFavoritesOnly.value =
        !showFavoritesOnly.value

    selectedCityInfo.value =
        showFavoritesOnly.value
            ? `즐겨찾기한 ${favoriteIds.value.length}개 도시만 표시합니다.`
            : '전체 도시를 표시합니다.'
}

// ============================================================
// 검색
// ============================================================

const searchCity = () => {
    const keyword =
        searchQuery.value.trim()

    if (!keyword) {
        selectedCityInfo.value =
            '검색할 도시 이름을 입력해 주세요.'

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
        selectedCityId.value = null

        selectedCityInfo.value =
            `'${keyword}'에 해당하는 도시를 찾을 수 없습니다.`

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
    selectedStatus.value = '전체'
    sortOption.value = 'default'
    selectedCityId.value = null
    showFavoritesOnly.value = false

    selectedCityInfo.value =
        '검색 조건이 초기화되었습니다.'
}

// ============================================================
// 아이콘
// ============================================================

const getWeatherIcon = (
    status,
) => {
    if (status === '맑음')
        return '☀️'

    if (status === '비')
        return '🌧️'

    if (status === '구름')
        return '☁️'

    return '🌤️'
}

const getWeatherDescription = (
    item,
) => {
    if (item.temp >= 28) {
        return '외출 시 더위에 주의하세요.'
    }

    if (item.status === '비') {
        return '우산을 준비하는 것이 좋습니다.'
    }

    if (item.status === '구름') {
        return '구름이 많은 날씨입니다.'
    }

    if (item.temp < 25) {
        return '선선하고 활동하기 좋은 날씨입니다.'
    }

    return '야외 활동하기 좋은 날씨입니다.'
}

// ============================================================
// watch
// ============================================================

watch(
    selectedCityInfo,
    (newValue, oldValue) => {
        console.log(
            '[watch 감지]',
            oldValue,
            '→',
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

    const matchedCities =
        weatherList.value.filter(
            (item) =>
                !keyword ||
                item.name.includes(
                    keyword,
                ),
        )

    console.log(
        '[watchEffect 검색 결과]',
        matchedCities,
    )
})
</script>

<template>
    <div class="weather-page">
        <main class="dashboard">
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
                        전국 주요 지역의 날씨를 검색하고 비교해 보세요.
                    </p>
                </div>

                <div class="header-actions">
                    <div class="unit-toggle">
                        <span>
                            기온 단위
                        </span>

                        <div>
                            <button :class="{
                                active:
                                    temperatureUnit ===
                                    'C',
                            }" @click="
                                changeTemperatureUnit(
                                    'C'
                                )
                                ">
                                °C
                            </button>

                            <button :class="{
                                active:
                                    temperatureUnit ===
                                    'F',
                            }" @click="
                                changeTemperatureUnit(
                                    'F'
                                )
                                ">
                                °F
                            </button>
                        </div>
                    </div>

                    <div class="header-stats">
                        <div>
                            <span>
                                등록 도시
                            </span>

                            <strong>
                                {{
                                    weatherList.length
                                }}
                            </strong>
                        </div>

                        <div class="divider"></div>

                        <div>
                            <span>
                                즐겨찾기
                            </span>

                            <strong>
                                {{
                                    favoriteIds.length
                                }}
                            </strong>
                        </div>
                    </div>
                </div>
            </header>

            <section class="top-grid">
                <BaseDashboardCard>
                    <SearchBar :search-query="searchQuery
                        " :selected-status="selectedStatus
                            " :sort-option="sortOption
                                " :show-favorites-only="showFavoritesOnly
                                    " :result-count="sortedWeatherList.length
                                        " @update:search-query="
                                            searchQuery = $event
                                            " @update:selected-status="
                                                selectedStatus =
                                                $event
                                                " @update:sort-option="
                                                    sortOption = $event
                                                    " @search="searchCity" @reset="resetFilter" @toggle-favorites="
                                                        toggleFavoritesOnly
                                                    " />
                </BaseDashboardCard>

                <BaseDashboardCard>
                    <WeatherSummary :city-count="weatherList.length
                        " :average-temp="averageTemp
                            " :average-humidity="averageHumidity
                                " :average-wind="averageWind
                                    " :hottest-city="hottestCity
                                        " :coolest-city="coolestCity
                                            " :weather-statistics="weatherStatistics
                                                " :temperature-symbol="temperatureSymbol
                                                    " :convert-temperature="convertTemperature
                                                        " />
                </BaseDashboardCard>
            </section>

            <BaseDashboardCard>
                <WeatherList :weather-list="sortedWeatherList
                    " :selected-city-id="selectedCityId
                        " :favorite-ids="favoriteIds
                            " :temperature-symbol="temperatureSymbol
                                " :show-favorites-only="showFavoritesOnly
                                    " :search-query="searchQuery
                                        " :convert-temperature="convertTemperature
                                            " :get-weather-icon="getWeatherIcon
                                                " :get-weather-description="getWeatherDescription
                                                    " @select-card="
                                                    selectCity
                                                " @toggle-favorite="
                                                toggleFavorite
                                            " @click-detail="
                                            goToDetail
                                        " @reset="
                                        resetFilter
                                    " @toggle-favorites="
                                    toggleFavoritesOnly
                                " />
            </BaseDashboardCard>

            <WeatherStatusBar :selected-city-info="selectedCityInfo
                " :city-count="weatherList.length
                    " :favorite-count="favoriteIds.length
                        " :temperature-symbol="temperatureSymbol
                            " />
        </main>
    </div>
</template>

<style scoped>
:global(html),
:global(body),
:global(#app) {
    width: 100%;

    margin: 0;
    padding: 0;
}

:global(body) {
    min-width: 320px;
    min-height: 100vh;

    background: #f4f7fb;
}

:global(*) {
    box-sizing: border-box;
}

.weather-page {
    width: 100%;
    min-height: calc(100vh - 64px);

    padding: 42px;

    background:
        radial-gradient(circle at 5% 0%,
            rgba(92, 124, 250, 0.12),
            transparent 30%),
        radial-gradient(circle at 100% 0%,
            rgba(102, 217, 232, 0.12),
            transparent 30%),
        #f4f7fb;

    font-family:
        Pretendard,
        -apple-system,
        BlinkMacSystemFont,
        "Segoe UI",
        sans-serif;
}

.dashboard {
    width: min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

.dashboard-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;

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
    font-weight: 850;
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

.unit-toggle {
    display: flex;
    align-items: center;

    gap: 10px;

    padding: 12px 14px;

    background: white;

    border: 1px solid #e1e7ef;
    border-radius: 16px;
}

.unit-toggle>span {
    color: #8e98a9;

    font-size: 11px;
}

.unit-toggle>div {
    display: flex;

    padding: 3px;

    background: #eef2f7;

    border-radius: 9px;
}

.unit-toggle button {
    min-width: 42px;
    height: 30px;

    background: transparent;

    color: #8490a2;

    border: 0;
    border-radius: 7px;

    cursor: pointer;
}

.unit-toggle button.active {
    background: #5271df;
    color: white;
}

.header-stats {
    display: flex;
    align-items: center;

    gap: 22px;

    padding: 15px 23px;

    background: white;

    border: 1px solid #e1e7ef;
    border-radius: 16px;
}

.header-stats>div:not(.divider) {
    display: flex;
    align-items: center;

    gap: 10px;
}

.header-stats span {
    color: #8e98a9;

    font-size: 12px;
}

.header-stats strong {
    color: #5070df;

    font-size: 23px;
}

.divider {
    width: 1px;
    height: 30px;

    background: #e1e6ed;
}

.top-grid {
    display: grid;

    grid-template-columns:
        repeat(2, minmax(0, 1fr));

    align-items: stretch;

    gap: 20px;

    margin-bottom: 20px;
}

@media (max-width: 1050px) {
    .weather-page {
        padding: 28px;
    }

    .dashboard {
        width: 100%;
    }

    .top-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 680px) {
    .weather-page {
        padding: 20px 12px 40px;
    }

    .dashboard-header {
        flex-direction: column;
        align-items: flex-start;
    }

    .header-actions {
        width: 100%;

        flex-wrap: wrap;
    }
}
</style>