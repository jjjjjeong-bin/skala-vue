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

// ============================================================
// 즐겨찾기 localStorage
//
// 새로고침하거나 브라우저를 다시 열어도
// 사용자가 저장한 즐겨찾기를 유지합니다.
// ============================================================

const FAVORITES_STORAGE_KEY =
    'weather-favorite-ids'

const loadFavoriteIds = () => {
    if (
        typeof window ===
        'undefined'
    ) {
        return []
    }

    try {
        const savedFavorites =
            window.localStorage.getItem(
                FAVORITES_STORAGE_KEY,
            )

        if (!savedFavorites) {
            return []
        }

        const parsedFavorites =
            JSON.parse(
                savedFavorites,
            )

        if (
            !Array.isArray(
                parsedFavorites,
            )
        ) {
            return []
        }

        // 현재 weatherData에 실제로 존재하는 ID만 복원
        const validIds =
            new Set(
                weatherData.map(
                    (item) =>
                        item.id,
                ),
            )

        return parsedFavorites.filter(
            (id) =>
                validIds.has(id),
        )
    } catch (error) {
        console.error(
            '즐겨찾기 정보를 불러오지 못했습니다:',
            error,
        )

        return []
    }
}

const favoriteIds =
    ref(
        loadFavoriteIds(),
    )

const showFavoritesOnly =
    ref(false)

const isUpdating =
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
    // 화면을 막지 않고 백그라운드에서 업데이트
    isUpdating.value = true

    apiError.value = ''

    try {
        const result =
            await getWeatherList(
                weatherData,
            )

        // API 호출이 완료되면
        // Mock 데이터를 실시간 데이터로 교체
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

        // API 실패 시에도 기존 Mock 데이터 유지
        // weatherList를 다시 초기화할 필요 없음
    } finally {
        isUpdating.value =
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
// 즐겨찾기 localStorage 저장
//
// favoriteIds가 추가/삭제될 때마다 자동 저장됩니다.
// ============================================================

watch(
    favoriteIds,

    (newFavoriteIds) => {
        if (
            typeof window ===
            'undefined'
        ) {
            return
        }

        try {
            window.localStorage.setItem(
                FAVORITES_STORAGE_KEY,
                JSON.stringify(
                    newFavoriteIds,
                ),
            )
        } catch (error) {
            console.error(
                '즐겨찾기 정보를 저장하지 못했습니다:',
                error,
            )
        }
    },

    {
        deep: true,
    },
)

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

                        <el-button class="unit-change-button" size="small" type="primary" round @click="toggleUnit">
                            🌡️ 단위변경
                        </el-button>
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

            <el-alert v-if="apiError" class="api-warning element-api-alert" title="실시간 날씨 데이터를 일부 불러오지 못했습니다."
                :description="apiError" type="warning" show-icon :closable="false" />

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

                        <el-input v-model="searchQuery" class="search-input element-search-input" size="large" clearable
                            placeholder="지역 이름을 입력하세요. 예) 서울, 부산, 제주" @keyup.enter="searchCity">
                            <template #prefix>
                                🔍
                            </template>
                        </el-input>

                        <el-button class="search-button" type="primary" size="large" round @click="searchCity">
                            🔍 검색
                        </el-button>

                        <el-button class="reset-button" size="large" plain round @click="resetFilter">
                            ↻ 초기화
                        </el-button>
                    </div>

                    <div class="current-search">
                        <div>
                            <span>
                                현재 검색
                            </span>

                            <el-tag class="current-search-tag" type="primary" effect="light" round size="small">
                                {{
                                    searchQuery ||
                                    '전체 지역'
                                }}
                            </el-tag>
                        </div>

                        <el-tag class="result-count-tag" type="success" effect="plain" round size="small">
                            {{ sortedWeatherList.length }}개 결과
                        </el-tag>
                    </div>

                    <div class="filter-row">

                        <div>
                            <span class="filter-label">
                                날씨 상태
                            </span>

                            <el-radio-group v-model="selectedStatus" class="filter-buttons element-status-filter"
                                size="small">
                                <el-radio-button v-for="status in [
                                    '전체',
                                    '맑음',
                                    '비',
                                    '구름',
                                    '눈',
                                ]" :key="status" :value="status">
                                    <span v-if="status === '전체'">🌏</span>
                                    <span v-else-if="status === '맑음'">☀️</span>
                                    <span v-else-if="status === '비'">🌧️</span>
                                    <span v-else-if="status === '구름'">☁️</span>
                                    <span v-else>❄️</span>
                                    {{ status }}
                                </el-radio-button>
                            </el-radio-group>
                        </div>

                        <div class="right-filters">

                            <div>
                                <span class="filter-label">
                                    즐겨찾기
                                </span>

                                <div class="favorite-switch-control">
                                    <el-switch :model-value="showFavoritesOnly" class="favorite-switch" inline-prompt
                                        active-text="★" inactive-text="☆" size="large" @change="toggleFavoritesOnly" />

                                    <span class="favorite-switch-text">
                                        즐겨찾기만
                                    </span>
                                </div>
                            </div>

                            <div class="sort-filter">

                                <label>
                                    정렬 기준
                                </label>

                                <el-select v-model="sortOption" class="element-sort-select" placeholder="정렬 기준"
                                    size="large">
                                    <el-option label="기본 순서" value="default" />

                                    <el-option label="기온 높은 순" value="high" />

                                    <el-option label="기온 낮은 순" value="low" />

                                    <el-option label="지역 이름순" value="name" />
                                </el-select>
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
            지역 카드
            검색/요약 바로 아래에 지역별 날씨 카드 배치
            =================================================== -->

            <section class="panel weather-list-section">

                <WeatherList :weather-list="sortedWeatherList" :selected-city-id="selectedCityId"
                    :favorite-ids="favoriteIds" :show-favorites-only="showFavoritesOnly" :search-query="searchQuery"
                    :get-weather-icon="getWeatherIcon" :get-weather-description="getWeatherDescription"
                    @select-card="selectCity" @toggle-favorite="toggleFavorite" @click-detail="showDetail"
                    @reset="resetFilter" @toggle-favorites="toggleFavoritesOnly" />

            </section>

            <!-- ==================================================
            지도
            지역별 날씨 카드 아래, 페이지 하단에 배치
            =================================================== -->

            <WeatherMap class="weather-map-section" :weather-list="weatherList" :selected-city-id="selectedCityId"
                @select-city="selectCity" />

            <!-- ==================================================
            상태 바
            =================================================== -->

            <WeatherStatusBar :selected-city-info="selectedCityInfo" :city-count="weatherList.length"
                :favorite-count="favoriteIds.length" :temperature-symbol="temperatureSymbol" />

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


/* ============================================================
Element Plus
화면 배치/순서는 그대로 유지하고 조작 UI만 Element Plus로 강조
============================================================ */

/* 검색창: Element Plus wrapper와 clear 아이콘을 그대로 살림 */
:deep(.element-search-input .el-input__wrapper) {
    min-height: 46px;
    padding: 0 16px;
    background: #ffffff;
    border-radius: 14px;
    box-shadow:
        0 0 0 1px #d9e1ec inset,
        0 5px 14px rgba(43, 58, 82, 0.04);
    transition: 0.2s;
}

:deep(.element-search-input .el-input__wrapper:hover) {
    box-shadow:
        0 0 0 1px #aebdef inset,
        0 7px 18px rgba(82, 113, 223, 0.08);
}

:deep(.element-search-input .el-input__wrapper.is-focus) {
    box-shadow:
        0 0 0 1px var(--el-color-primary) inset,
        0 0 0 4px rgba(64, 158, 255, 0.11);
}

:deep(.element-search-input .el-input__inner) {
    color: #29354b;
    font-size: 13px;
}

:deep(.element-search-input .el-input__prefix-inner) {
    margin-right: 5px;
    font-size: 15px;
}

/* 검색/초기화: Element Plus의 round/primary/plain 스타일 노출 */
.search-button.el-button,
.reset-button.el-button {
    width: 100%;
    height: 46px;
    margin: 0;
    font-size: 12px;
    font-weight: 750;
}

.search-button.el-button--primary {
    box-shadow: 0 7px 16px rgba(64, 158, 255, 0.22);
}

.reset-button.el-button:hover {
    transform: translateY(-1px);
}

.unit-change-button.el-button {
    margin-left: 0;
    font-weight: 750;
    box-shadow: 0 5px 12px rgba(64, 158, 255, 0.16);
}

/* 현재 검색/결과를 Element Plus Tag로 명확하게 표시 */
:deep(.current-search-tag) {
    font-weight: 700;
}

:deep(.result-count-tag) {
    font-weight: 700;
}

/* 날씨 상태: Element Plus Radio Button 스타일을 살림 */
.element-status-filter {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
}

:deep(.element-status-filter .el-radio-button) {
    margin: 0;
}

:deep(.element-status-filter .el-radio-button__inner) {
    min-height: 34px;
    padding: 8px 12px;
    background: #ffffff;
    color: #69768a;
    border: 1px solid #dfe5ec !important;
    border-radius: 10px !important;
    box-shadow: none !important;
    font-size: 11px;
    transition: 0.2s;
}

:deep(.element-status-filter .el-radio-button__inner:hover) {
    color: var(--el-color-primary);
    border-color: #a9c6f7 !important;
    background: #f4f8ff;
}

:deep(.element-status-filter .el-radio-button__original-radio:checked + .el-radio-button__inner) {
    background: var(--el-color-primary);
    color: #ffffff;
    border-color: var(--el-color-primary) !important;
    box-shadow: 0 6px 14px rgba(64, 158, 255, 0.2) !important;
}

/* 즐겨찾기: 버튼 대신 Element Plus Switch */
.favorite-switch-control {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 40px;
}

:deep(.favorite-switch) {
    --el-switch-on-color: #e6a23c;
    --el-switch-off-color: #c7cfda;
}

:deep(.favorite-switch .el-switch__core) {
    min-width: 52px;
}

.favorite-switch-text {
    color: #68758a;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
}

/* 정렬: Element Plus Select의 floating dropdown 스타일 유지 */
:deep(.element-sort-select) {
    width: 155px;
}

:deep(.element-sort-select .el-select__wrapper) {
    min-height: 40px;
    padding: 0 12px;
    background: #ffffff;
    border-radius: 11px;
    box-shadow:
        0 0 0 1px #dce3eb inset,
        0 4px 12px rgba(43, 58, 82, 0.03);
}

:deep(.element-sort-select .el-select__wrapper:hover) {
    box-shadow: 0 0 0 1px #a9c6f7 inset;
}

:deep(.element-sort-select .el-select__wrapper.is-focused) {
    box-shadow:
        0 0 0 1px var(--el-color-primary) inset,
        0 0 0 4px rgba(64, 158, 255, 0.1);
}

/* API 에러: Element Plus Alert */
:deep(.element-api-alert) {
    margin-bottom: 20px;
    border: 1px solid #f3d19e;
    border-radius: 14px;
    box-shadow: 0 8px 20px rgba(230, 162, 60, 0.06);
}

:deep(.element-api-alert .el-alert__title) {
    font-weight: 800;
}

@media (max-width: 680px) {
    :deep(.element-sort-select) {
        width: 100%;
    }

    .element-status-filter {
        width: 100%;
    }

    .favorite-switch-control {
        justify-content: space-between;
        width: 100%;
    }
}
</style>
