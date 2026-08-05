<script setup>
import {
    computed,
    onMounted,
    ref,
} from 'vue'

import {
    weatherData,
} from '../data/WeatherData'

import {
    getWeatherList,
} from '../api/WeatherApi'

import {
    useConfigStore,
} from '../stores/configStore'

// ============================================================
// 1. STORE
// ============================================================

const configStore = useConfigStore()

// ============================================================
// 2. 상태
//
// 핵심 수정:
// 처음부터 weatherData를 넣어두기 때문에
// API 응답을 기다리지 않고 즉시 화면 표시
// ============================================================

const weatherList = ref(
    weatherData.map((item) => ({
        ...item,
        isLive: false,
    })),
)

const selectedCityId = ref(
    weatherData[0]?.id ?? '',
)

const loadError = ref('')

// ============================================================
// 3. 기온 변환
// ============================================================

const temperatureSymbol = computed(() => {
    return configStore.unit === 'fahrenheit'
        ? '°F'
        : '°C'
})

const convertTemperature = (temp) => {
    if (configStore.unit === 'fahrenheit') {
        return Math.round(
            (temp * 9) / 5 + 32,
        )
    }

    return Math.round(temp)
}

// ============================================================
// 4. API 데이터 불러오기
//
// 핵심 수정:
// 화면을 막는 loading 상태를 사용하지 않음
//
// 1. weatherData로 화면 즉시 표시
// 2. API는 백그라운드에서 호출
// 3. API 완료 시 weatherList 교체
// 4. computed 값들은 자동으로 다시 계산
// ============================================================

const loadWeather = async () => {
    loadError.value = ''

    try {
        const result =
            await getWeatherList(
                weatherData,
            )

        // 실시간 데이터가 도착하면
        // 기본 데이터를 API 데이터로 교체
        weatherList.value = result

        const liveCount =
            result.filter(
                (item) =>
                    item.isLive,
            ).length

        // 일부 지역에서 API 호출 실패 시 안내
        if (
            liveCount <
            result.length
        ) {
            loadError.value =
                `${result.length - liveCount}개 지역은 실시간 날씨를 불러오지 못해 기본 데이터를 사용하고 있습니다.`
        }
    } catch (error) {
        console.error(
            '러닝 날씨 조회 실패:',
            error,
        )

        loadError.value =
            '실시간 날씨를 불러오지 못해 기본 데이터로 러닝 점수를 계산하고 있습니다.'

        // 오류가 발생해도 weatherList를 비우지 않음
        // 처음부터 weatherData가 들어있기 때문에
        // 화면은 정상적으로 유지됨
    }
}

// ============================================================
// 5. 선택 지역
// ============================================================

const selectedCity = computed(() => {
    return weatherList.value.find(
        (item) =>
            item.id ===
            selectedCityId.value,
    )
})

// ============================================================
// 6. 러닝 점수 계산
//
// 100점에서 감점하는 방식
//
// 기온
// 습도
// 풍속
// 날씨 상태
// ============================================================

const calculateRunningScore = (
    city,
) => {
    if (!city) {
        return 0
    }

    let score = 100

    // ----------------------------------------------------------
    // 기온
    // ----------------------------------------------------------

    if (
        city.temp >= 10 &&
        city.temp <= 20
    ) {
        score -= 0
    } else if (
        city.temp >= 5 &&
        city.temp < 10
    ) {
        score -= 8
    } else if (
        city.temp > 20 &&
        city.temp <= 25
    ) {
        score -= 8
    } else if (
        city.temp > 25 &&
        city.temp <= 28
    ) {
        score -= 18
    } else if (
        city.temp > 28 &&
        city.temp <= 31
    ) {
        score -= 30
    } else if (
        city.temp > 31 &&
        city.temp <= 34
    ) {
        score -= 45
    } else if (
        city.temp > 34
    ) {
        score -= 60
    } else if (
        city.temp >= 0 &&
        city.temp < 5
    ) {
        score -= 20
    } else {
        score -= 35
    }

    // ----------------------------------------------------------
    // 습도
    // ----------------------------------------------------------

    if (
        city.humidity >= 40 &&
        city.humidity <= 60
    ) {
        score -= 0
    } else if (
        city.humidity > 60 &&
        city.humidity <= 70
    ) {
        score -= 5
    } else if (
        city.humidity > 70 &&
        city.humidity <= 80
    ) {
        score -= 12
    } else if (
        city.humidity > 80
    ) {
        score -= 20
    } else if (
        city.humidity < 30
    ) {
        score -= 8
    }

    // ----------------------------------------------------------
    // 풍속
    // ----------------------------------------------------------

    if (
        city.wind >= 1 &&
        city.wind <= 4
    ) {
        score -= 0
    } else if (
        city.wind > 4 &&
        city.wind <= 7
    ) {
        score -= 5
    } else if (
        city.wind > 7 &&
        city.wind <= 10
    ) {
        score -= 12
    } else if (
        city.wind > 10
    ) {
        score -= 25
    }

    // ----------------------------------------------------------
    // 날씨
    // ----------------------------------------------------------

    if (city.status === '비') {
        score -= 25
    }

    if (city.status === '눈') {
        score -= 35
    }

    if (
        city.status === '천둥번개'
    ) {
        score -= 60
    }

    return Math.max(
        0,
        Math.min(100, score),
    )
}

// ============================================================
// 7. 현재 도시 점수
// ============================================================

const runningScore = computed(() => {
    return calculateRunningScore(
        selectedCity.value,
    )
})

// ============================================================
// 8. 점수 등급
// ============================================================

const getRunningGrade = (score) => {
    if (score >= 90) {
        return {
            label: '매우 좋음',
            icon: '🟢',
            className: 'excellent',
            message:
                '러닝하기 아주 좋은 날씨입니다.',
        }
    }

    if (score >= 70) {
        return {
            label: '좋음',
            icon: '🔵',
            className: 'good',
            message:
                '야외 러닝을 즐기기 좋은 날씨입니다.',
        }
    }

    if (score >= 50) {
        return {
            label: '보통',
            icon: '🟡',
            className: 'normal',
            message:
                '가볍게 달리기에는 괜찮은 날씨입니다.',
        }
    }

    if (score >= 30) {
        return {
            label: '주의',
            icon: '🟠',
            className: 'warning',
            message:
                '강도를 낮추고 몸 상태를 확인하면서 달려주세요.',
        }
    }

    return {
        label: '비추천',
        icon: '🔴',
        className: 'danger',
        message:
            '현재 날씨에서는 야외 러닝을 피하는 것을 권장합니다.',
    }
}

const runningGrade = computed(() => {
    return getRunningGrade(
        runningScore.value,
    )
})

// ============================================================
// 9. 기온 평가
// ============================================================

const temperatureEvaluation =
    computed(() => {
        const city =
            selectedCity.value

        if (!city) {
            return '-'
        }

        if (
            city.temp >= 10 &&
            city.temp <= 20
        ) {
            return '최적'
        }

        if (
            city.temp > 20 &&
            city.temp <= 25
        ) {
            return '쾌적'
        }

        if (city.temp > 30) {
            return '더위 주의'
        }

        if (city.temp < 5) {
            return '추위 주의'
        }

        return '보통'
    })

// ============================================================
// 10. 습도 평가
// ============================================================

const humidityEvaluation =
    computed(() => {
        const humidity =
            selectedCity.value?.humidity

        if (
            humidity === undefined
        ) {
            return '-'
        }

        if (
            humidity >= 40 &&
            humidity <= 60
        ) {
            return '쾌적'
        }

        if (humidity <= 70) {
            return '보통'
        }

        if (humidity <= 80) {
            return '높음'
        }

        return '매우 높음'
    })

// ============================================================
// 11. 풍속 평가
// ============================================================

const windEvaluation =
    computed(() => {
        const wind =
            selectedCity.value?.wind

        if (
            wind === undefined
        ) {
            return '-'
        }

        if (
            wind >= 1 &&
            wind <= 4
        ) {
            return '적당'
        }

        if (wind <= 7) {
            return '약간 강함'
        }

        if (wind <= 10) {
            return '강함'
        }

        return '매우 강함'
    })

// ============================================================
// 12. 날씨 평가
// ============================================================

const statusEvaluation =
    computed(() => {
        const status =
            selectedCity.value?.status

        if (status === '맑음') {
            return '좋음'
        }

        if (status === '구름') {
            return '좋음'
        }

        if (status === '비') {
            return '주의'
        }

        if (status === '눈') {
            return '비추천'
        }

        return '보통'
    })

// ============================================================
// 13. 러닝 강도
// ============================================================

const recommendedIntensity =
    computed(() => {
        const score =
            runningScore.value

        if (score >= 85) {
            return '중강도 러닝'
        }

        if (score >= 65) {
            return '가벼운 러닝'
        }

        if (score >= 40) {
            return '저강도 조깅'
        }

        return '실내 운동 권장'
    })

// ============================================================
// 14. 러닝 시간
// ============================================================

const recommendedDuration =
    computed(() => {
        const score =
            runningScore.value

        if (score >= 85) {
            return '40~60분'
        }

        if (score >= 65) {
            return '30~45분'
        }

        if (score >= 40) {
            return '20~30분'
        }

        return '야외 러닝 비추천'
    })

// ============================================================
// 15. 수분 가이드
// ============================================================

const hydrationGuide =
    computed(() => {
        const city =
            selectedCity.value

        if (!city) {
            return '-'
        }

        if (
            city.temp >= 28 ||
            city.humidity >= 75
        ) {
            return '충분한 수분 준비'
        }

        if (city.temp >= 23) {
            return '수분 보충 권장'
        }

        return '일반적인 수분 보충'
    })

// ============================================================
// 16. 복장 가이드
// ============================================================

const clothingGuide =
    computed(() => {
        const temp =
            selectedCity.value?.temp

        if (
            temp === undefined
        ) {
            return '-'
        }

        if (temp >= 28) {
            return '통풍 좋은 반팔·반바지'
        }

        if (temp >= 20) {
            return '반팔·반바지'
        }

        if (temp >= 12) {
            return '긴팔 또는 얇은 러닝복'
        }

        if (temp >= 5) {
            return '얇은 러닝 재킷'
        }

        return '방풍 러닝복·장갑'
    })

// ============================================================
// 17. 전국 러닝 순위
// ============================================================

const runningRanking = computed(() => {
    return [
        ...weatherList.value,
    ]
        .map((city) => ({
            ...city,

            runningScore:
                calculateRunningScore(
                    city,
                ),
        }))
        .sort(
            (a, b) =>
                b.runningScore -
                a.runningScore,
        )
})

// TOP 3
const topRunningCities =
    computed(() => {
        return runningRanking.value.slice(
            0,
            3,
        )
    })

// ============================================================
// 18. 날씨 아이콘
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

    if (status === '눈') {
        return '🌨️'
    }

    return '🌤️'
}

// ============================================================
// 19. 지역 선택
// ============================================================

const selectCity = (city) => {
    selectedCityId.value =
        city.id
}

// ============================================================
// 20. 초기 실행
//
// 화면은 weatherData로 먼저 그려지고
// API는 백그라운드에서 호출됨
// ============================================================

onMounted(() => {
    loadWeather()
})
</script>

<template>
    <div class="running-page">
        <main class="running-dashboard">

            <!-- =====================================================
            HEADER
            ====================================================== -->
            <section class="running-header">
                <div>
                    <p class="eyebrow">
                        RUNNING WEATHER
                    </p>

                    <h1>
                        오늘,
                        <br />
                        달리기 좋은 날인가요?
                        <span>🏃</span>
                    </h1>

                    <p class="header-description">
                        전국 실시간 날씨를 분석해
                        러닝하기 좋은 환경인지
                        확인해 보세요.
                    </p>
                </div>

                <div class="header-info">
                    <span>
                        분석 지역
                    </span>

                    <strong>
                        {{ weatherList.length }}
                    </strong>

                    <small>
                        개 시·도
                    </small>
                </div>
            </section>

            <!-- =====================================================
            ERROR
            ====================================================== -->
            <div v-if="loadError" class="error-message">
                ⚠️ {{ loadError }}
            </div>

            <!-- =====================================================
            핵심 수정:
            로딩 화면 없이 즉시 본문 표시
            ====================================================== -->
            <template v-if="selectedCity">

                <!-- =================================================
                지역 선택
                ================================================== -->
                <section class="region-section panel">
                    <div class="section-header">
                        <div class="section-number">
                            01
                        </div>

                        <div>
                            <h2>
                                러닝 지역 선택
                            </h2>

                            <p>
                                확인하고 싶은 지역을 선택하세요.
                            </p>
                        </div>
                    </div>

                    <div class="region-selector">
                        <button v-for="city in weatherList" :key="city.id" class="region-button" :class="{
                            active:
                                selectedCityId ===
                                city.id,
                        }" @click="
                            selectCity(city)
                            ">
                            <span>
                                {{
                                    getWeatherIcon(
                                        city.status,
                                    )
                                }}
                            </span>

                            {{ city.name }}
                        </button>
                    </div>
                </section>

                <!-- =================================================
                러닝 적합도
                ================================================== -->
                <section class="analysis-grid">

                    <!-- SCORE -->
                    <article class="score-panel panel" :class="runningGrade.className
                        ">
                        <div class="score-location">
                            📍
                            {{ selectedCity.name }}
                        </div>

                        <p>
                            오늘의 러닝 적합도
                        </p>

                        <div class="score-circle">
                            <strong>
                                {{ runningScore }}
                            </strong>

                            <span>
                                / 100
                            </span>
                        </div>

                        <div class="grade">
                            <span>
                                {{
                                    runningGrade.icon
                                }}
                            </span>

                            <strong>
                                {{
                                    runningGrade.label
                                }}
                            </strong>
                        </div>

                        <p class="grade-message">
                            {{
                                runningGrade.message
                            }}
                        </p>
                    </article>

                    <!-- WEATHER -->
                    <article class="weather-panel panel">
                        <div class="section-header">
                            <div class="section-number">
                                02
                            </div>

                            <div>
                                <h2>
                                    현재 러닝 환경
                                </h2>

                                <p>
                                    현재 날씨 요소를 각각 분석합니다.
                                </p>
                            </div>
                        </div>

                        <div class="condition-grid">

                            <!-- TEMP -->
                            <div class="condition-card">
                                <span class="condition-icon">
                                    🌡️
                                </span>

                                <div>
                                    <p>
                                        기온
                                    </p>

                                    <strong>
                                        {{
                                            convertTemperature(
                                                selectedCity.temp,
                                            )
                                        }}
                                        {{
                                            temperatureSymbol
                                        }}
                                    </strong>

                                    <small>
                                        {{
                                            temperatureEvaluation
                                        }}
                                    </small>
                                </div>
                            </div>

                            <!-- HUMIDITY -->
                            <div class="condition-card">
                                <span class="condition-icon">
                                    💧
                                </span>

                                <div>
                                    <p>
                                        습도
                                    </p>

                                    <strong>
                                        {{
                                            selectedCity.humidity
                                        }}%
                                    </strong>

                                    <small>
                                        {{
                                            humidityEvaluation
                                        }}
                                    </small>
                                </div>
                            </div>

                            <!-- WIND -->
                            <div class="condition-card">
                                <span class="condition-icon">
                                    💨
                                </span>

                                <div>
                                    <p>
                                        풍속
                                    </p>

                                    <strong>
                                        {{
                                            selectedCity.wind
                                        }}
                                        m/s
                                    </strong>

                                    <small>
                                        {{
                                            windEvaluation
                                        }}
                                    </small>
                                </div>
                            </div>

                            <!-- STATUS -->
                            <div class="condition-card">
                                <span class="condition-icon">
                                    {{
                                        getWeatherIcon(
                                            selectedCity.status,
                                        )
                                    }}
                                </span>

                                <div>
                                    <p>
                                        날씨
                                    </p>

                                    <strong>
                                        {{
                                            selectedCity.status
                                        }}
                                    </strong>

                                    <small>
                                        {{
                                            statusEvaluation
                                        }}
                                    </small>
                                </div>
                            </div>

                        </div>
                    </article>
                </section>

                <!-- =================================================
                RUNNING GUIDE
                ================================================== -->
                <section class="guide-section panel">
                    <div class="section-header">
                        <div class="section-number">
                            03
                        </div>

                        <div>
                            <h2>
                                오늘의 러닝 가이드
                            </h2>

                            <p>
                                현재 날씨에 맞는 러닝 방법을 확인하세요.
                            </p>
                        </div>
                    </div>

                    <div class="guide-grid">

                        <div class="guide-card">
                            <span>
                                🏃
                            </span>

                            <p>
                                추천 강도
                            </p>

                            <strong>
                                {{
                                    recommendedIntensity
                                }}
                            </strong>
                        </div>

                        <div class="guide-card">
                            <span>
                                ⏱️
                            </span>

                            <p>
                                추천 시간
                            </p>

                            <strong>
                                {{
                                    recommendedDuration
                                }}
                            </strong>
                        </div>

                        <div class="guide-card">
                            <span>
                                💧
                            </span>

                            <p>
                                수분
                            </p>

                            <strong>
                                {{
                                    hydrationGuide
                                }}
                            </strong>
                        </div>

                        <div class="guide-card">
                            <span>
                                👕
                            </span>

                            <p>
                                추천 복장
                            </p>

                            <strong>
                                {{
                                    clothingGuide
                                }}
                            </strong>
                        </div>

                    </div>
                </section>

                <!-- =================================================
                RANKING
                ================================================== -->
                <section class="ranking-section panel">
                    <div class="section-header">
                        <div class="section-number">
                            04
                        </div>

                        <div>
                            <h2>
                                오늘 러닝하기 좋은 지역
                            </h2>

                            <p>
                                전국 실시간 날씨를 기준으로
                                러닝 적합도가 높은 지역입니다.
                            </p>
                        </div>
                    </div>

                    <div class="ranking-grid">
                        <button v-for="(
city,
    index
                            ) in topRunningCities" :key="city.id" class="ranking-card" @click="
                                selectCity(city)
                                ">
                            <div class="ranking-number">
                                {{
                                    index === 0
                                        ? '🥇'
                                        : index === 1
                                            ? '🥈'
                                            : '🥉'
                                }}
                            </div>

                            <div class="ranking-city">
                                <strong>
                                    {{ city.name }}
                                </strong>

                                <span>
                                    {{
                                        getWeatherIcon(
                                            city.status,
                                        )
                                    }}

                                    {{
                                        convertTemperature(
                                            city.temp,
                                        )
                                    }}
                                    {{
                                        temperatureSymbol
                                    }}
                                </span>
                            </div>

                            <div class="ranking-score">
                                <strong>
                                    {{
                                        city.runningScore
                                    }}
                                </strong>

                                <span>
                                    점
                                </span>
                            </div>
                        </button>
                    </div>
                </section>
            </template>
        </main>
    </div>
</template>

<style scoped>
/* ============================================================
PAGE
============================================================ */

.running-page {
    width: 100%;
    min-height: calc(100vh - 90px);

    padding: 55px 42px 70px;

    background:
        radial-gradient(circle at 0% 0%,
            rgba(91, 120, 228, 0.13),
            transparent 32%),
        radial-gradient(circle at 100% 0%,
            rgba(78, 201, 176, 0.09),
            transparent 32%),
        #f4f7fb;

    color: #202b3d;
}

/* ============================================================
CENTER
============================================================ */

.running-dashboard {
    width: min(1680px,
            calc(100vw - 84px));

    margin: 0 auto;
}

/* ============================================================
HEADER
============================================================ */

.running-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;

    gap: 30px;

    margin-bottom: 32px;
}

.eyebrow {
    margin: 0 0 10px;

    color: #5574e5;

    font-size: 12px;
    font-weight: 850;
    letter-spacing: 3px;
}

.running-header h1 {
    margin: 0;

    color: #18243b;

    font-size: 43px;
    font-weight: 850;
    letter-spacing: -1.8px;
    line-height: 1.25;
}

.running-header h1 span {
    font-size: 32px;
}

.header-description {
    margin: 12px 0 0;

    color: #8e99aa;

    font-size: 14px;
    line-height: 1.7;
}

.header-info {
    display: flex;
    align-items: baseline;

    gap: 7px;

    padding: 17px 22px;

    background: white;

    border: 1px solid #e0e6ee;
    border-radius: 16px;

    box-shadow:
        0 10px 30px rgba(43, 58, 82, 0.06);
}

.header-info span,
.header-info small {
    color: #939dad;

    font-size: 11px;
}

.header-info strong {
    color: #5271df;

    font-size: 26px;
}

/* ============================================================
PANEL
============================================================ */

.panel {
    background:
        rgba(255, 255, 255, 0.96);

    border: 1px solid #e0e6ee;
    border-radius: 22px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}

/* ============================================================
SECTION HEADER
============================================================ */

.section-header {
    display: flex;
    align-items: flex-start;

    gap: 13px;
}

.section-number {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 38px;
    height: 38px;

    flex-shrink: 0;

    background: #edf2ff;

    color: #5271df;

    border-radius: 10px;

    font-size: 11px;
    font-weight: 850;
}

.section-header h2 {
    margin: 0;

    color: #28344a;

    font-size: 19px;
}

.section-header p {
    margin: 5px 0 0;

    color: #98a2b2;

    font-size: 11px;
}

/* ============================================================
REGION
============================================================ */

.region-section {
    margin-bottom: 20px;

    padding: 26px;
}

.region-selector {
    display: flex;
    flex-wrap: wrap;

    gap: 8px;

    margin-top: 22px;
}

.region-button {
    padding: 9px 13px;

    background: #f7f9fc;

    color: #69778b;

    border: 1px solid #dfe5ec;
    border-radius: 10px;

    cursor: pointer;

    font-size: 11px;
    font-weight: 700;

    transition: 0.2s;
}

.region-button:hover {
    background: #eef2ff;

    color: #5271df;
}

.region-button.active {
    background: #5271df;

    color: white;

    border-color: #5271df;
}

/* ============================================================
ANALYSIS
============================================================ */

.analysis-grid {
    display: grid;

    grid-template-columns:
        minmax(300px, 0.75fr) minmax(0, 2fr);

    gap: 20px;

    margin-bottom: 20px;
}

/* ============================================================
SCORE
============================================================ */

.score-panel {
    display: flex;
    flex-direction: column;
    align-items: center;

    padding: 30px;

    text-align: center;
}

.score-location {
    align-self: flex-start;

    padding: 7px 11px;

    background: #f3f5f9;

    color: #67758a;

    border-radius: 8px;

    font-size: 10px;
    font-weight: 750;
}

.score-panel>p {
    margin: 25px 0 6px;

    color: #8f9aaa;

    font-size: 12px;
}

.score-circle {
    display: flex;
    align-items: baseline;
    justify-content: center;

    width: 150px;
    height: 150px;

    margin: 15px 0;

    background:
        linear-gradient(145deg,
            #f6f9ff,
            #eef3ff);

    border: 9px solid #dae3ff;
    border-radius: 50%;
}

.score-circle strong {
    align-self: center;

    color: #5271df;

    font-size: 51px;
}

.score-circle span {
    align-self: center;

    margin: 21px 0 0 4px;

    color: #98a2b2;

    font-size: 11px;
}

.grade {
    display: flex;
    align-items: center;

    gap: 7px;
}

.grade strong {
    color: #28344a;

    font-size: 18px;
}

.grade-message {
    margin-top: 10px !important;

    color: #8d99aa !important;

    line-height: 1.6;
}

/* ============================================================
WEATHER ANALYSIS
============================================================ */

.weather-panel {
    padding: 28px;
}

.condition-grid {
    display: grid;

    grid-template-columns:
        repeat(2, minmax(0, 1fr));

    gap: 12px;

    margin-top: 25px;
}

.condition-card {
    display: flex;
    align-items: center;

    gap: 15px;

    padding: 20px;

    background: #f8fafe;

    border: 1px solid #e8edf3;
    border-radius: 15px;
}

.condition-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 50px;
    height: 50px;

    flex-shrink: 0;

    background: #eef3ff;

    border-radius: 13px;

    font-size: 22px;
}

.condition-card p {
    margin: 0 0 4px;

    color: #9aa4b3;

    font-size: 10px;
}

.condition-card strong {
    display: block;

    color: #263249;

    font-size: 18px;
}

.condition-card small {
    display: inline-block;

    margin-top: 5px;

    color: #5271df;

    font-size: 9px;
    font-weight: 750;
}

/* ============================================================
GUIDE
============================================================ */

.guide-section {
    margin-bottom: 20px;

    padding: 27px;
}

.guide-grid {
    display: grid;

    grid-template-columns:
        repeat(4, minmax(0, 1fr));

    gap: 12px;

    margin-top: 24px;
}

.guide-card {
    min-width: 0;

    padding: 22px;

    background:
        linear-gradient(145deg,
            #fbfcff,
            #f7f9fd);

    border: 1px solid #e8edf3;
    border-radius: 15px;
}

.guide-card>span {
    font-size: 25px;
}

.guide-card p {
    margin: 13px 0 6px;

    color: #969fad;

    font-size: 10px;
}

.guide-card strong {
    color: #2c384d;

    font-size: 14px;
}

/* ============================================================
RANKING
============================================================ */

.ranking-section {
    padding: 27px;
}

.ranking-grid {
    display: grid;

    grid-template-columns:
        repeat(3, minmax(0, 1fr));

    gap: 12px;

    margin-top: 24px;
}

.ranking-card {
    display: flex;
    align-items: center;

    gap: 14px;

    min-width: 0;

    padding: 20px;

    background: #f9fbfe;

    color: inherit;

    border: 1px solid #e4eaf1;
    border-radius: 15px;

    cursor: pointer;

    text-align: left;

    transition: 0.2s;
}

.ranking-card:hover {
    transform: translateY(-3px);

    background: #f2f6ff;

    border-color: #bbc8f5;

    box-shadow:
        0 10px 20px rgba(40, 55, 80, 0.07);
}

.ranking-number {
    font-size: 29px;
}

.ranking-city {
    flex: 1;

    min-width: 0;
}

.ranking-city strong {
    display: block;

    margin-bottom: 5px;

    color: #28344a;

    font-size: 15px;
}

.ranking-city span {
    color: #8b97a9;

    font-size: 10px;
}

.ranking-score {
    display: flex;
    align-items: baseline;

    gap: 2px;
}

.ranking-score strong {
    color: #5271df;

    font-size: 25px;
}

.ranking-score span {
    color: #939dad;

    font-size: 9px;
}

/* ============================================================
ERROR
============================================================ */

.error-message {
    margin-bottom: 18px;

    padding: 15px 18px;

    background: #fff8e8;

    color: #98742c;

    border: 1px solid #f1db9d;
    border-radius: 12px;

    font-size: 12px;
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1100px) {
    .analysis-grid {
        grid-template-columns: 1fr;
    }

    .guide-grid {
        grid-template-columns:
            repeat(2, 1fr);
    }

    .ranking-grid {
        grid-template-columns: 1fr;
    }
}

@media (max-width: 680px) {
    .running-page {
        padding: 30px 12px 50px;
    }

    .running-dashboard {
        width: 100%;
    }

    .running-header {
        flex-direction: column;

        align-items: flex-start;
    }

    .running-header h1 {
        font-size: 32px;
    }

    .condition-grid {
        grid-template-columns: 1fr;
    }

    .guide-grid {
        grid-template-columns: 1fr;
    }

    .region-section,
    .weather-panel,
    .guide-section,
    .ranking-section,
    .score-panel {
        padding: 20px;
    }
}
</style>