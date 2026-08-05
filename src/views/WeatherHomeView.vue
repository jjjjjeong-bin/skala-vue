<script setup>
import {
    computed,
    ref,
    watch,
    watchEffect,
} from 'vue'

import { useRouter } from 'vue-router'

import { useConfigStore } from '../stores/configStore'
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

import UnitToggler
    from '../components/exercise/UnitToggler.vue'

const router = useRouter()
const configStore = useConfigStore()

// ============================================================
// 1. 날씨 데이터
// ============================================================

const weatherList = ref(
    weatherData.map((item) => ({
        ...item,
    })),
)

// ============================================================
// 2. 상태 관리
// ============================================================

const searchQuery = ref('')
const selectedStatus = ref('전체')
const sortOption = ref('default')
const selectedCityId = ref(null)
const favoriteIds = ref([])
const showFavoritesOnly = ref(false)

const selectedCityInfo = ref(
    '원하는 도시 카드를 선택해 보세요.',
)

// ============================================================
// 3. 필터링
// ============================================================

const filteredWeatherList = computed(() => {
    const keyword =
        searchQuery.value.trim()

    return weatherList.value.filter(
        (item) => {
            const matchesSearch =
                keyword === '' ||
                item.name.includes(keyword)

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
// 4. 정렬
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
// 5. 평균 기온
// ============================================================

const averageTemp = computed(() => {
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

// ============================================================
// 6. 평균 습도
// ============================================================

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

// ============================================================
// 7. 평균 풍속
// ============================================================

const averageWind =
    computed(() => {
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

// ============================================================
// 8. 가장 더운 도시
// ============================================================

const hottestCity =
    computed(() => {
        return weatherList.value.reduce(
            (max, item) =>
                item.temp >
                    max.temp
                    ? item
                    : max,
        )
    })

// ============================================================
// 9. 가장 선선한 도시
// ============================================================

const coolestCity =
    computed(() => {
        return weatherList.value.reduce(
            (min, item) =>
                item.temp <
                    min.temp
                    ? item
                    : min,
        )
    })

// ============================================================
// 10. 날씨 통계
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
    }))

// ============================================================
// 11. 도시 선택
// ============================================================

const selectCity = (item) => {
    selectedCityId.value =
        item.id

    const displayTemp =
        configStore.unit === 'fahrenheit'
            ? Math.round(
                (item.temp * 9) / 5 + 32,
            )
            : item.temp

    selectedCityInfo.value =
        `${item.name} 선택 · ` +
        `${displayTemp}${configStore.unitSymbol} · ` +
        `${item.status} · 습도 ${item.humidity}%`
}

// ============================================================
// 12. 상세 페이지 이동
// ============================================================

const goToDetail = (id) => {
    router.push(
        '/weather/' + id,
    )
}

// ============================================================
// 13. 즐겨찾기
// ============================================================

const toggleFavorite = (id) => {
    if (
        favoriteIds.value.includes(id)
    ) {
        favoriteIds.value =
            favoriteIds.value.filter(
                (favoriteId) =>
                    favoriteId !== id,
            )

        return
    }

    favoriteIds.value.push(id)
}

// ============================================================
// 14. 즐겨찾기만 보기
// ============================================================

const toggleFavoritesOnly = () => {
    showFavoritesOnly.value =
        !showFavoritesOnly.value

    if (
        showFavoritesOnly.value
    ) {
        selectedCityInfo.value =
            `즐겨찾기한 ${favoriteIds.value.length}개 도시만 표시합니다.`
    } else {
        selectedCityInfo.value =
            '전체 도시를 표시합니다.'
    }
}

// ============================================================
// 15. 검색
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
// 16. 초기화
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
// 17. 아이콘
// ============================================================

const getWeatherIcon = (
    status,
) => {
    if (status === '맑음') {
        return '☀️'
    }

    if (status === '비') {
        return '🌧️'
    }

    if (status === '구름') {
        return '☁️'
    }

    return '🌤️'
}

// ============================================================
// 18. 설명
// ============================================================

const getWeatherDescription =
    (item) => {
        if (item.temp >= 28) {
            return '외출 시 더위에 주의하세요.'
        }

        if (item.status === '비') {
            return '우산을 준비하는 것이 좋습니다.'
        }

        if (
            item.status === '구름'
        ) {
            return '구름이 많은 날씨입니다.'
        }

        if (item.temp < 25) {
            return '선선하고 활동하기 좋은 날씨입니다.'
        }

        return '야외 활동하기 좋은 날씨입니다.'
    }

// ============================================================
// 19. watch
// ============================================================

watch(
    selectedCityInfo,
    (newValue, oldValue) => {
        console.log(
            '[watch 감지] 상태 바 문구가 업데이트되었습니다.',
        )

        console.log(
            '이전 상태:',
            oldValue,
        )

        console.log(
            '현재 상태:',
            newValue,
        )
    },
)

// ============================================================
// 20. watchEffect
// ============================================================

watchEffect(() => {
    const keyword =
        searchQuery.value.trim()

    const matchedCities =
        weatherList.value.filter(
            (item) =>
                keyword === '' ||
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
                        전국 주요 지역의 날씨를 검색하고 비교해 보세요.
                    </p>
                </div>

                <div class="header-actions">

                    <!-- 이전 위치 -->
                    <UnitToggler />

                    <div class="header-stats">
                        <div>
                            <span>
                                등록 도시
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
            TOP
            =================================================== -->
            <section class="top-grid">

                <BaseDashboardCard>
                    <SearchBar :search-query="searchQuery" :selected-status="selectedStatus" :sort-option="sortOption"
                        :show-favorites-only="showFavoritesOnly" :result-count="sortedWeatherList.length"
                        @update:search-query="
                            searchQuery = $event
                            " @update:selected-status="
                                selectedStatus = $event
                                " @update:sort-option="
                                    sortOption = $event
                                    " @search="searchCity" @reset="resetFilter" @toggle-favorites="
                                        toggleFavoritesOnly
                                    " />
                </BaseDashboardCard>

                <BaseDashboardCard>
                    <WeatherSummary :city-count="weatherList.length" :average-temp="averageTemp"
                        :average-humidity="averageHumidity" :average-wind="averageWind" :hottest-city="hottestCity"
                        :coolest-city="coolestCity" :weather-statistics="weatherStatistics" />
                </BaseDashboardCard>

            </section>

            <!-- ==================================================
            WEATHER LIST
            =================================================== -->

            <BaseDashboardCard>
                <WeatherList :weather-list="sortedWeatherList" :selected-city-id="selectedCityId"
                    :favorite-ids="favoriteIds" :show-favorites-only="showFavoritesOnly" :search-query="searchQuery"
                    :get-weather-icon="getWeatherIcon" :get-weather-description="getWeatherDescription"
                    @select-card="selectCity" @toggle-favorite="toggleFavorite" @click-detail="goToDetail"
                    @reset="resetFilter" @toggle-favorites="
                        toggleFavoritesOnly
                    " />
            </BaseDashboardCard>

            <!-- ==================================================
            STATUS BAR
            =================================================== -->

            <WeatherStatusBar :selected-city-info="selectedCityInfo" :city-count="weatherList.length"
                :favorite-count="favoriteIds.length" :temperature-symbol="configStore.unitSymbol" />

        </main>
    </div>
</template>

<style scoped>
/* ============================================================
PAGE
============================================================ */

.weather-page {
    width: 100%;

    min-height:
        calc(100vh - 82px);

    padding: 42px;

    background:
        radial-gradient(circle at 5% 0%,
            rgba(92, 124, 250, 0.12),
            transparent 30%),
        radial-gradient(circle at 100% 0%,
            rgba(102, 217, 232, 0.12),
            transparent 30%),
        #f4f7fb;
}

/* ============================================================
핵심

화면 전체를 충분히 사용하면서
가운데 정렬
============================================================ */

.dashboard {
    width:
        min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

/* ============================================================
HEADER
============================================================ */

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
    font-weight: 850;

    letter-spacing: -1.7px;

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

/* ============================================================
HEADER ACTIONS
============================================================ */

.header-actions {
    display: flex;

    align-items: center;

    gap: 12px;

    flex-shrink: 0;
}

/* ============================================================
HEADER STATS
============================================================ */

.header-stats {
    display: flex;

    align-items: center;

    gap: 22px;

    flex-shrink: 0;

    padding: 15px 23px;

    background:
        rgba(255,
            255,
            255,
            0.9);

    border:
        1px solid #e1e7ef;

    border-radius: 16px;

    box-shadow:
        0 10px 30px rgba(43,
            58,
            82,
            0.06);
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

.header-stats .divider {
    width: 1px;
    height: 30px;

    background: #e1e6ed;
}

/* ============================================================
TOP GRID
============================================================ */

.top-grid {
    display: grid;

    grid-template-columns:
        repeat(2,
            minmax(0, 1fr));

    align-items: stretch;

    gap: 20px;

    margin-bottom: 20px;
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1050px) {
    .weather-page {
        padding: 28px;
    }

    .dashboard {
        width: 100%;
    }

    .top-grid {
        grid-template-columns:
            1fr;
    }
}

@media (max-width: 680px) {
    .weather-page {
        padding:
            20px 12px 40px;
    }

    .dashboard-header {
        flex-direction:
            column;

        align-items:
            flex-start;
    }

    .dashboard-header h1 {
        font-size: 31px;
    }

    .header-actions {
        width: 100%;

        flex-direction:
            column;

        align-items:
            stretch;
    }

    .header-stats {
        justify-content:
            space-between;
    }
}
</style>