<script setup>
import {
    computed,
    onMounted,
    ref,
    watch,
    watchEffect,
} from 'vue'

import { useRouter } from 'vue-router'

import {
    useConfigStore,
} from '../stores/configStore'

import {
    WeatherData,
} from '../data/WeatherData'

import {
    getWeatherList,
} from '../api/WeatherApi'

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
const configStore =
    useConfigStore()

// ============================================================
// 1. 날씨 데이터
//
// 처음에는 Mock 데이터 사용
// API 호출 성공 후 실제 데이터로 교체
// ============================================================

const weatherList = ref(
    WeatherData.map(
        (item) => ({
            ...item,
        }),
    ),
)

// ============================================================
// 2. API 상태
// ============================================================

const isLoading = ref(false)

const apiError = ref('')

const lastUpdated = ref(null)

// ============================================================
// 3. 상태 관리
// ============================================================

const searchQuery = ref('')

const selectedStatus =
    ref('전체')

const sortOption =
    ref('default')

const selectedCityId =
    ref(null)

const favoriteIds = ref([])

const showFavoritesOnly =
    ref(false)

const selectedCityInfo = ref(
    '원하는 도시 카드를 선택해 보세요.',
)

// ============================================================
// 4. API 데이터 불러오기
// ============================================================

const loadWeatherData =
    async () => {
        isLoading.value = true

        apiError.value = ''

        try {
            const result =
                await getWeatherList(
                    WeatherData,
                )

            weatherList.value =
                result

            const liveCount =
                result.filter(
                    (item) =>
                        item.isLive,
                ).length

            lastUpdated.value =
                new Date()

            if (
                liveCount ===
                result.length
            ) {
                selectedCityInfo.value =
                    'OpenWeatherMap에서 최신 날씨 데이터를 불러왔습니다.'
            } else if (
                liveCount > 0
            ) {
                selectedCityInfo.value =
                    `${liveCount}개 도시는 실시간 데이터, 나머지는 기본 데이터를 표시합니다.`

                apiError.value =
                    '일부 도시의 실시간 데이터를 불러오지 못했습니다.'
            } else {
                apiError.value =
                    '실시간 날씨 데이터를 불러오지 못했습니다.'

                selectedCityInfo.value =
                    'API 연결에 실패하여 기본 날씨 데이터를 표시합니다.'
            }
        } catch (error) {
            console.error(
                '날씨 데이터 로딩 실패',
                error,
            )

            apiError.value =
                error.message

            selectedCityInfo.value =
                'API 연결에 실패하여 기본 데이터를 표시합니다.'
        } finally {
            isLoading.value =
                false
        }
    }

// ============================================================
// 5. API 상태 문구
// ============================================================

const apiStatusText =
    computed(() => {
        if (isLoading.value) {
            return '날씨 데이터 불러오는 중'
        }

        if (apiError.value) {
            return '일부 기본 데이터 사용 중'
        }

        if (
            weatherList.value.some(
                (item) =>
                    item.isLive,
            )
        ) {
            return 'OpenWeatherMap 실시간 연동'
        }

        return '기본 데이터'
    })

// ============================================================
// 6. 최근 업데이트 시간
// ============================================================

const lastUpdatedText =
    computed(() => {
        if (!lastUpdated.value) {
            return '-'
        }

        return lastUpdated.value
            .toLocaleTimeString(
                'ko-KR',
                {
                    hour:
                        '2-digit',

                    minute:
                        '2-digit',

                    second:
                        '2-digit',
                },
            )
    })

// ============================================================
// 7. 필터링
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
// 8. 정렬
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
// 9. 평균 기온
// ============================================================

const averageTemp =
    computed(() => {
        const total =
            weatherList.value.reduce(
                (sum, item) =>
                    sum +
                    item.temp,
                0,
            )

        return (
            total /
            weatherList.value.length
        )
    })

// ============================================================
// 10. 평균 습도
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
// 11. 평균 풍속
// ============================================================

const averageWind =
    computed(() => {
        const total =
            weatherList.value.reduce(
                (sum, item) =>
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
// 12. 가장 더운 도시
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
// 13. 가장 선선한 도시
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
// 14. 날씨 통계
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
// 15. 도시 선택
// ============================================================

const selectCity =
    (item) => {
        selectedCityId.value =
            item.id

        const displayTemp =
            configStore.unit ===
                'fahrenheit'
                ? Math.round(
                    (
                        item.temp *
                        9
                    ) /
                    5 +
                    32,
                )
                : item.temp

        selectedCityInfo.value =
            `${item.name} 선택 · ` +
            `${displayTemp}${configStore.unitSymbol} · ` +
            `${item.status} · ` +
            `습도 ${item.humidity}%`
    }

// ============================================================
// 16. 상세 페이지
// ============================================================

const goToDetail =
    (id) => {
        router.push(
            '/weather/' +
            id,
        )
    }

// ============================================================
// 17. 즐겨찾기
// ============================================================

const toggleFavorite =
    (id) => {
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
// 18. 즐겨찾기만
// ============================================================

const toggleFavoritesOnly =
    () => {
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
// 19. 검색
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
        selectedCityId.value =
            null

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
// 20. 초기화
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
// 21. 아이콘
// ============================================================

const getWeatherIcon =
    (status) => {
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

        return '🌤️'
    }

// ============================================================
// 22. 날씨 설명
// ============================================================

const getWeatherDescription =
    (item) => {
        // API에서 받아온 한국어 설명이 있는 경우
        if (
            item.isLive &&
            item.description
        ) {
            return item.description
        }

        if (
            item.temp >= 28
        ) {
            return '외출 시 더위에 주의하세요.'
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
            item.temp < 25
        ) {
            return '선선하고 활동하기 좋은 날씨입니다.'
        }

        return '야외 활동하기 좋은 날씨입니다.'
    }

// ============================================================
// 23. watch
// ============================================================

watch(
    selectedCityInfo,

    (
        newValue,
        oldValue,
    ) => {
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
// 24. watchEffect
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

// ============================================================
// 25. 페이지 진입 시 API 호출
// ============================================================

onMounted(() => {
    loadWeatherData()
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

                    <!-- 기온 단위 -->
                    <UnitToggler />

                    <!-- API 상태 -->
                    <div class="api-status-card" :class="{
                        loading:
                            isLoading,

                        warning:
                            apiError,
                    }">
                        <div class="api-status-info">

                            <span class="api-dot"></span>

                            <div>
                                <strong>
                                    {{
                                        apiStatusText
                                    }}
                                </strong>

                                <small>
                                    업데이트
                                    {{
                                        lastUpdatedText
                                    }}
                                </small>
                            </div>

                        </div>

                        <button class="refresh-button" :disabled="isLoading" @click="loadWeatherData">
                            {{
                                isLoading
                                    ? '불러오는 중...'
                                    : '↻ 새로고침'
                            }}
                        </button>
                    </div>

                    <!-- 기존 통계 -->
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

                        <div class="divider">
                        </div>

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

            <!-- API 안내 -->
            <div v-if="apiError" class="api-message">
                <span>
                    ⚠️
                </span>

                <div>
                    <strong>
                        실시간 날씨 데이터를 불러오지 못했습니다.
                    </strong>

                    <p>
                        {{ apiError }}
                    </p>
                </div>

                <button class="api-retry-button" :disabled="isLoading" @click="loadWeatherData">
                    {{
                        isLoading
                            ? '재시도 중...'
                            : '다시 시도'
                    }}
                </button>
            </div>

            <!-- ==================================================
            TOP
            =================================================== -->
            <section class="top-grid">

                <BaseDashboardCard>
                    <SearchBar :search-query="searchQuery" :selected-status="selectedStatus" :sort-option="sortOption"
                        :show-favorites-only="showFavoritesOnly" :result-count="sortedWeatherList.length"
                        @update:search-query="
                            searchQuery =
                            $event
                            " @update:selected-status="
                                selectedStatus =
                                $event
                                " @update:sort-option="
                                    sortOption =
                                    $event
                                    " @search="
                                        searchCity
                                    " @reset="
                                        resetFilter
                                    " @toggle-favorites="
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

                <div v-if="isLoading" class="loading-bar">
                    <div class="loading-bar-inner"></div>
                </div>

                <WeatherList :weather-list="sortedWeatherList" :selected-city-id="selectedCityId"
                    :favorite-ids="favoriteIds" :show-favorites-only="showFavoritesOnly" :search-query="searchQuery"
                    :get-weather-icon="getWeatherIcon" :get-weather-description="getWeatherDescription" @select-card="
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
DASHBOARD
============================================================ */

.dashboard {
    width:
        min(1680px,
            calc(100vw - 84px));

    margin:
        0 auto;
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

    margin-bottom:
        22px;
}

.eyebrow {
    margin:
        0 0 8px;

    color:
        #5574e5;

    font-size:
        12px;

    font-weight:
        800;

    letter-spacing:
        2.5px;
}

.dashboard-header h1 {
    margin: 0;

    color:
        #172136;

    font-size:
        40px;

    font-weight:
        850;

    letter-spacing:
        -1.7px;

    line-height:
        1.2;
}

.dashboard-header h1 span {
    font-size:
        30px;
}

.header-description {
    margin:
        10px 0 0;

    color:
        #8792a5;

    font-size:
        14px;
}

/* ============================================================
HEADER ACTIONS
============================================================ */

.header-actions {
    display: flex;

    align-items:
        center;

    justify-content:
        flex-end;

    gap:
        12px;

    flex-wrap:
        wrap;

    flex-shrink:
        0;
}

/* ============================================================
API STATUS
============================================================ */

.api-status-card {
    display:
        flex;

    align-items:
        center;

    gap:
        14px;

    min-height:
        60px;

    padding:
        10px 12px 10px 15px;

    background:
        rgba(255,
            255,
            255,
            0.92);

    border:
        1px solid #dfe6ee;

    border-radius:
        15px;

    box-shadow:
        0 10px 30px rgba(43,
            58,
            82,
            0.055);
}

.api-status-info {
    display:
        flex;

    align-items:
        center;

    gap:
        9px;
}

.api-dot {
    width:
        9px;

    height:
        9px;

    flex-shrink:
        0;

    background:
        #35bf67;

    border-radius:
        50%;

    box-shadow:
        0 0 0 4px rgba(53,
            191,
            103,
            0.12);
}

.api-status-card.loading .api-dot {
    background:
        #f4aa28;

    box-shadow:
        0 0 0 4px rgba(244,
            170,
            40,
            0.13);
}

.api-status-card.warning .api-dot {
    background:
        #ef665f;

    box-shadow:
        0 0 0 4px rgba(239,
            102,
            95,
            0.12);
}

.api-status-info strong {
    display:
        block;

    color:
        #55637a;

    font-size:
        10px;

    white-space:
        nowrap;
}

.api-status-info small {
    display:
        block;

    margin-top:
        2px;

    color:
        #a1aab9;

    font-size:
        8px;

    white-space:
        nowrap;
}

.refresh-button {
    height:
        36px;

    padding:
        0 12px;

    background:
        #eef3ff;

    color:
        #5271df;

    border:
        1px solid #d5def9;

    border-radius:
        9px;

    cursor:
        pointer;

    font-size:
        10px;

    font-weight:
        800;

    white-space:
        nowrap;

    transition:
        0.2s;
}

.refresh-button:hover:not(:disabled) {
    background:
        #5271df;

    color:
        white;
}

.refresh-button:disabled {
    opacity:
        0.65;

    cursor:
        wait;
}

/* ============================================================
API MESSAGE
============================================================ */

.api-message {
    display:
        flex;

    align-items:
        flex-start;

    gap:
        11px;

    margin-bottom:
        20px;

    padding:
        14px 17px;

    background:
        #fff9ed;

    color:
        #7b6945;

    border:
        1px solid #f1dfb4;

    border-radius:
        12px;
}

.api-message>span {
    font-size:
        17px;
}

.api-message strong {
    display:
        block;

    font-size:
        11px;
}

.api-message p {
    margin:
        4px 0 0;

    color:
        #9c8d6f;

    font-size:
        10px;

    line-height:
        1.5;
}

/* ============================================================
HEADER STATS
============================================================ */

.header-stats {
    display:
        flex;

    align-items:
        center;

    gap:
        22px;

    flex-shrink:
        0;

    padding:
        15px 23px;

    background:
        rgba(255,
            255,
            255,
            0.9);

    border:
        1px solid #e1e7ef;

    border-radius:
        16px;

    box-shadow:
        0 10px 30px rgba(43,
            58,
            82,
            0.06);
}

.header-stats>div:not(.divider) {
    display:
        flex;

    align-items:
        center;

    gap:
        10px;
}

.header-stats span {
    color:
        #8e98a9;

    font-size:
        12px;
}

.header-stats strong {
    color:
        #5070df;

    font-size:
        23px;
}

.header-stats .divider {
    width:
        1px;

    height:
        30px;

    background:
        #e1e6ed;
}

/* ============================================================
TOP GRID
============================================================ */

.top-grid {
    display:
        grid;

    grid-template-columns:
        repeat(2,
            minmax(0, 1fr));

    align-items:
        stretch;

    gap:
        20px;

    margin-bottom:
        20px;
}

/* ============================================================
LOADING BAR
============================================================ */

.loading-bar {
    width:
        100%;

    height:
        3px;

    overflow:
        hidden;

    background:
        #edf2ff;

    border-radius:
        20px 20px 0 0;
}

.loading-bar-inner {
    width:
        35%;

    height:
        100%;

    background:
        #5271df;

    animation:
        loadingMove 1.1s infinite ease-in-out;
}

@keyframes loadingMove {
    from {
        transform:
            translateX(-110%);
    }

    to {
        transform:
            translateX(320%);
    }
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1250px) {
    .dashboard-header {
        align-items:
            flex-start;
    }

    .header-actions {
        max-width:
            650px;
    }
}

@media (max-width: 1050px) {
    .weather-page {
        padding:
            28px;
    }

    .dashboard {
        width:
            100%;
    }

    .dashboard-header {
        flex-direction:
            column;

        align-items:
            flex-start;
    }

    .header-actions {
        width:
            100%;

        justify-content:
            flex-start;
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

    .dashboard-header h1 {
        font-size:
            31px;
    }

    .header-actions {
        flex-direction:
            column;

        align-items:
            stretch;
    }

    .api-status-card {
        justify-content:
            space-between;
    }

    .header-stats {
        justify-content:
            space-between;
    }
}
</style>