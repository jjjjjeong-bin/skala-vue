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
    RegionData,
} from '../data/RegionData'

import {
    getWeatherList,
    getWeatherByRegion,
} from '../api/WeatherApi'

import {
    useConfigStore,
} from '../stores/configStore'

// ============================================================
// 1. STORE
// ============================================================

const configStore =
    useConfigStore()

// ============================================================
// 2. 기본 상태
// ============================================================

const weatherList = ref(
    weatherData.map(
        (item) => ({
            ...item,
            isLive: false,
        }),
    ),
)

const selectedCityId = ref(
    weatherData[0]?.id ?? '',
)

const loadError = ref('')

// ============================================================
// 3. 상세 러닝 지역 선택
// 시·도 → 시·군 → 구
// ============================================================

const selectedRegionId = ref(
    RegionData[0]?.id ?? '',
)

const selectedCityName = ref(
    RegionData[0]
        ?.cities?.[0]
        ?.name ?? '',
)

const selectedDistrictName =
    ref(
        RegionData[0]
            ?.cities?.[0]
            ?.districts?.[0] ??
        '',
    )

const detailedWeather =
    ref(null)

const detailedRegionLoading =
    ref(false)

const detailedRegionError =
    ref('')

// ============================================================
// 4. 시·도 객체
// ============================================================

const selectedRegion =
    computed(() => {
        return RegionData.find(
            (region) =>
                region.id ===
                selectedRegionId.value,
        )
    })

// ============================================================
// 5. 현재 시·도의 시·군 목록
// ============================================================

const availableCities =
    computed(() => {
        return (
            selectedRegion.value
                ?.cities ?? []
        )
    })

// ============================================================
// 6. 현재 선택된 시·군
// ============================================================

const selectedCityConfig =
    computed(() => {
        return availableCities.value.find(
            (city) =>
                city.name ===
                selectedCityName.value,
        )
    })

// ============================================================
// 7. 현재 시·군의 구 목록
// ============================================================

const availableDistricts =
    computed(() => {
        return (
            selectedCityConfig.value
                ?.districts ?? []
        )
    })

// ============================================================
// 8. 현재 선택 위치 문자열
// ============================================================

const selectedLocationLabel =
    computed(() => {
        return [
            selectedRegion.value
                ?.name,

            selectedCityName.value &&
                selectedCityName.value !==
                selectedRegion.value
                    ?.name
                ? selectedCityName.value
                : '',

            selectedDistrictName.value,
        ]
            .filter(Boolean)
            .join(' > ')
    })

// ============================================================
// 9. 기온 단위
// ============================================================

const temperatureSymbol =
    computed(() => {
        return (
            configStore.unit ===
                'fahrenheit'
                ? '°F'
                : '°C'
        )
    })

const convertTemperature = (
    temp,
) => {
    if (
        configStore.unit ===
        'fahrenheit'
    ) {
        return Math.round(
            (temp * 9) / 5 +
            32,
        )
    }

    return Math.round(temp)
}

// ============================================================
// 10. 전국 날씨 API
// ============================================================

const loadWeather =
    async () => {
        loadError.value = ''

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
                loadError.value =
                    `${result.length -
                    liveCount
                    }개 지역은 실시간 날씨를 불러오지 못해 기본 데이터를 사용하고 있습니다.`
            }
        } catch (error) {
            console.error(
                '러닝 날씨 조회 실패:',
                error,
            )

            loadError.value =
                '실시간 날씨를 불러오지 못해 기본 데이터로 러닝 점수를 계산하고 있습니다.'
        }
    }

// ============================================================
// 11. 현재 러닝 분석 대상
//
// 상세 지역을 조회했으면 상세 지역 우선
// 아니면 기존 전국 시·도 선택
// ============================================================

const selectedCity =
    computed(() => {
        if (
            detailedWeather.value
        ) {
            return (
                detailedWeather.value
            )
        }

        return weatherList.value.find(
            (item) =>
                item.id ===
                selectedCityId.value,
        )
    })

// ============================================================
// 12. 시·도 변경
// ============================================================

const changeRegion = () => {
    const firstCity =
        availableCities.value[0]

    selectedCityName.value =
        firstCity?.name ?? ''

    selectedDistrictName.value =
        firstCity
            ?.districts?.[0] ??
        ''
}

// ============================================================
// 13. 시·군 변경
// ============================================================

const changeCity = () => {
    selectedDistrictName.value =
        availableDistricts
            .value[0] ?? ''
}

// ============================================================
// 14. 상세 러닝 지역 조회
// ============================================================

const searchDetailedRunningWeather =
    async () => {
        if (
            !selectedRegion.value ||
            !selectedCityName.value
        ) {
            detailedRegionError.value =
                '조회할 지역을 선택해 주세요.'

            return
        }

        detailedRegionLoading.value =
            true

        detailedRegionError.value =
            ''

        try {
            const result =
                await getWeatherByRegion(
                    {
                        regionName:
                            selectedRegion
                                .value
                                .name,

                        cityName:
                            selectedCityName
                                .value,

                        districtName:
                            selectedDistrictName
                                .value,
                    },
                )

            detailedWeather.value = {
                ...result,

                name:
                    selectedDistrictName
                        .value ||
                    selectedCityName
                        .value,

                fullName:
                    selectedLocationLabel
                        .value,
            }

            // 기존 시·도 선택 해제
            selectedCityId.value =
                ''
        } catch (error) {
            console.error(
                '상세 러닝 지역 날씨 조회 실패:',
                error,
            )

            detailedRegionError.value =
                error.message ||
                '선택한 지역의 날씨를 불러오지 못했습니다.'
        } finally {
            detailedRegionLoading.value =
                false
        }
    }

// ============================================================
// 15. 러닝 점수 계산
// ============================================================

const calculateRunningScore = (
    city,
) => {
    if (!city) {
        return 0
    }

    let score = 100

    // 기온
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

    // 습도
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

    // 풍속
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

    // 날씨
    if (
        city.status === '비'
    ) {
        score -= 25
    }

    if (
        city.status === '눈'
    ) {
        score -= 35
    }

    if (
        city.status ===
        '천둥번개'
    ) {
        score -= 60
    }

    return Math.max(
        0,
        Math.min(
            100,
            score,
        ),
    )
}

// ============================================================
// 16. 현재 러닝 점수
// ============================================================

const runningScore =
    computed(() => {
        return calculateRunningScore(
            selectedCity.value,
        )
    })

// ============================================================
// 17. 러닝 등급
// ============================================================

const getRunningGrade = (
    score,
) => {
    if (score >= 90) {
        return {
            label: '매우 좋음',
            icon: '🟢',
            className:
                'excellent',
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
            className:
                'warning',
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

const runningGrade =
    computed(() => {
        return getRunningGrade(
            runningScore.value,
        )
    })

// ============================================================
// 18. 기온 평가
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

        if (
            city.temp > 30
        ) {
            return '더위 주의'
        }

        if (
            city.temp < 5
        ) {
            return '추위 주의'
        }

        return '보통'
    })

// ============================================================
// 19. 습도 평가
// ============================================================

const humidityEvaluation =
    computed(() => {
        const humidity =
            selectedCity.value
                ?.humidity

        if (
            humidity ===
            undefined
        ) {
            return '-'
        }

        if (
            humidity >= 40 &&
            humidity <= 60
        ) {
            return '쾌적'
        }

        if (
            humidity <= 70
        ) {
            return '보통'
        }

        if (
            humidity <= 80
        ) {
            return '높음'
        }

        return '매우 높음'
    })

// ============================================================
// 20. 풍속 평가
// ============================================================

const windEvaluation =
    computed(() => {
        const wind =
            selectedCity.value
                ?.wind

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

        if (
            wind <= 7
        ) {
            return '약간 강함'
        }

        if (
            wind <= 10
        ) {
            return '강함'
        }

        return '매우 강함'
    })

// ============================================================
// 21. 날씨 평가
// ============================================================

const statusEvaluation =
    computed(() => {
        const status =
            selectedCity.value
                ?.status

        if (
            status === '맑음'
        ) {
            return '좋음'
        }

        if (
            status === '구름'
        ) {
            return '좋음'
        }

        if (
            status === '비'
        ) {
            return '주의'
        }

        if (
            status === '눈'
        ) {
            return '비추천'
        }

        return '보통'
    })

// ============================================================
// 22. 추천 강도
// ============================================================

const recommendedIntensity =
    computed(() => {
        const score =
            runningScore.value

        if (
            score >= 85
        ) {
            return '중강도 러닝'
        }

        if (
            score >= 65
        ) {
            return '가벼운 러닝'
        }

        if (
            score >= 40
        ) {
            return '저강도 조깅'
        }

        return '실내 운동 권장'
    })

// ============================================================
// 23. 추천 시간
// ============================================================

const recommendedDuration =
    computed(() => {
        const score =
            runningScore.value

        if (
            score >= 85
        ) {
            return '40~60분'
        }

        if (
            score >= 65
        ) {
            return '30~45분'
        }

        if (
            score >= 40
        ) {
            return '20~30분'
        }

        return '야외 러닝 비추천'
    })

// ============================================================
// 24. 수분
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

        if (
            city.temp >= 23
        ) {
            return '수분 보충 권장'
        }

        return '일반적인 수분 보충'
    })

// ============================================================
// 25. 복장
// ============================================================

const clothingGuide =
    computed(() => {
        const temp =
            selectedCity.value
                ?.temp

        if (
            temp === undefined
        ) {
            return '-'
        }

        if (
            temp >= 28
        ) {
            return '통풍 좋은 반팔·반바지'
        }

        if (
            temp >= 20
        ) {
            return '반팔·반바지'
        }

        if (
            temp >= 12
        ) {
            return '긴팔 또는 얇은 러닝복'
        }

        if (
            temp >= 5
        ) {
            return '얇은 러닝 재킷'
        }

        return '방풍 러닝복·장갑'
    })

// ============================================================
// 26. 전국 러닝 순위
// ============================================================

const runningRanking =
    computed(() => {
        return [
            ...weatherList.value,
        ]
            .map(
                (city) => ({
                    ...city,

                    runningScore:
                        calculateRunningScore(
                            city,
                        ),
                }),
            )
            .sort(
                (a, b) =>
                    b.runningScore -
                    a.runningScore,
            )
    })

const topRunningCities =
    computed(() => {
        return runningRanking.value.slice(
            0,
            3,
        )
    })

// ============================================================
// 27. 날씨 아이콘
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
        return '🌨️'
    }

    return '🌤️'
}

// ============================================================
// 28. 빠른 시·도 선택
// 빠른 선택 버튼과 상세 지역 선택 동기화
// ============================================================

const selectCity = (city) => {
    detailedWeather.value = null
    detailedRegionError.value = ''

    selectedCityId.value = city.id

    // weatherData의 ID와 RegionData의 ID가 같은 경우
    let matchedRegion =
        RegionData.find(
            (region) =>
                region.id === city.id,
        )

    // ID가 다르면 이름으로 한 번 더 검색
    if (!matchedRegion) {
        matchedRegion =
            RegionData.find(
                (region) =>
                    region.name.includes(
                        city.name,
                    ) ||
                    city.name.includes(
                        region.name.replace(
                            '특별자치도',
                            '',
                        )
                            .replace(
                                '특별자치시',
                                '',
                            )
                            .replace(
                                '특별시',
                                '',
                            )
                            .replace(
                                '광역시',
                                '',
                            )
                            .replace(
                                '경기도',
                                '경기',
                            ),
                    ),
            )
    }

    if (!matchedRegion) {
        console.warn(
            'RegionData에서 지역을 찾을 수 없습니다.',
            city,
        )

        return
    }

    // 시·도 select 변경
    selectedRegionId.value =
        matchedRegion.id

    // 해당 시·도의 첫 번째 시·군
    const firstCity =
        matchedRegion.cities?.[0]

    selectedCityName.value =
        firstCity?.name ?? ''

    // 해당 시·군의 첫 번째 구
    selectedDistrictName.value =
        firstCity
            ?.districts?.[0] ??
        ''
}

// ============================================================
// 29. 초기 실행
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
            <el-alert v-if="loadError" class="error-message" :title="loadError" type="warning" show-icon
                :closable="false" />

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
                                시·도, 시·군, 구까지 선택해
                                더 자세한 러닝 날씨를 확인하세요.
                            </p>
                        </div>
                    </div>

                    <div class="detailed-region-selector">

                        <!-- 시·도 -->
                        <div class="select-group">
                            <label for="running-region">
                                시·도
                            </label>

                            <el-select id="running-region" v-model="selectedRegionId" class="region-select" size="large"
                                placeholder="시·도를 선택하세요" @change="changeRegion">
                                <el-option v-for="region in RegionData" :key="region.id" :label="region.name"
                                    :value="region.id" />
                            </el-select>
                        </div>

                        <!-- 시·군 -->
                        <div class="select-group">
                            <label for="running-city">
                                시·군
                            </label>

                            <el-select id="running-city" v-model="selectedCityName" class="region-select" size="large"
                                placeholder="시·군을 선택하세요" @change="changeCity">
                                <el-option v-for="city in availableCities" :key="city.name" :label="city.name"
                                    :value="city.name" />
                            </el-select>
                        </div>

                        <!-- 구 -->
                        <div class="select-group">
                            <label for="running-district">
                                구
                            </label>

                            <el-select id="running-district" v-model="selectedDistrictName" class="region-select"
                                size="large" :disabled="availableDistricts.length === 0" :placeholder="availableDistricts.length === 0
                                    ? '구 선택 없음'
                                    : '구를 선택하세요'
                                    ">
                                <el-option v-for="district in availableDistricts" :key="district" :label="district"
                                    :value="district" />
                            </el-select>
                        </div>

                        <!-- 조회 -->
                        <el-button class="region-search-button" type="primary" size="large" round
                            :loading="detailedRegionLoading" @click="searchDetailedRunningWeather">
                            🏃 러닝 점수 조회
                        </el-button>
                    </div>

                    <div class="selected-region-path">
                        <span>
                            현재 선택
                        </span>

                        <el-tag class="selected-region-tag" type="primary" effect="light" round>
                            {{ selectedLocationLabel }}
                        </el-tag>
                    </div>

                    <el-alert v-if="detailedRegionError" class="region-error" :title="detailedRegionError" type="error"
                        show-icon :closable="false" />

                    <!-- 기존 17개 시·도 빠른 선택 유지 -->
                    <div class="quick-region-area">
                        <span class="quick-region-label">
                            빠른 시·도 선택
                        </span>

                        <div class="region-selector">
                            <el-button v-for="city in weatherList" :key="city.id" class="region-button" :type="!detailedWeather &&
                                selectedCityId === city.id
                                ? 'primary'
                                : 'default'
                                " :plain="!(
                                    !detailedWeather &&
                                    selectedCityId === city.id
                                )
                                    " round @click="selectCity(city)">
                                <span>
                                    {{
                                        getWeatherIcon(
                                            city.status,
                                        )
                                    }}
                                </span>

                                {{ city.name }}
                            </el-button>
                        </div>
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
                            {{
                                selectedCity.fullName ||
                                selectedCity.name
                            }}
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
    margin: 0 !important;

    min-height: 36px;

    padding: 0 14px;

    font-size: 11px;
    font-weight: 700;
}

.region-button span {
    margin-right: 3px;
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

.detailed-region-selector {
    display: grid;

    grid-template-columns:
        repeat(3,
            minmax(0, 1fr)) auto;

    gap: 12px;

    align-items: end;

    margin-top: 24px;
}

.select-group {
    min-width: 0;
}

.select-group label {
    display: block;

    margin-bottom: 8px;

    color: #7f8b9e;

    font-size: 10px;
    font-weight: 800;
}

.region-select {
    width: 100%;
}

.select-group :deep(.el-select__wrapper) {
    min-height: 46px;

    padding: 0 14px;

    background: #ffffff;

    border-radius: 11px;

    box-shadow:
        0 0 0 1px #dfe5ec inset;

    transition:
        box-shadow 0.2s,
        background 0.2s;
}

.select-group :deep(.el-select__wrapper:hover) {
    box-shadow:
        0 0 0 1px #9eb0ef inset;
}

.select-group :deep(.el-select__wrapper.is-focused) {
    box-shadow:
        0 0 0 1px #5271df inset,
        0 0 0 3px rgba(82, 113, 223, 0.1);
}

.select-group :deep(.el-select__selected-item) {
    color: #344158;

    font-size: 12px;
    font-weight: 650;
}

.select-group :deep(.el-select.is-disabled .el-select__wrapper) {
    background: #f1f3f6;

    box-shadow:
        0 0 0 1px #e4e8ee inset;
}

.region-search-button {
    min-width: 150px;
    height: 46px;

    margin: 0 !important;

    padding: 0 20px;

    font-size: 11px;
    font-weight: 800;

    white-space: nowrap;

    box-shadow:
        0 7px 18px rgba(82, 113, 223, 0.18);
}

.selected-region-path {
    display: flex;
    align-items: center;

    gap: 10px;

    margin-top: 12px;

    padding: 11px 13px;

    background: #f5f7fb;

    border-radius: 10px;
}

.selected-region-path span {
    color: #9aa4b3;

    font-size: 9px;
}

.selected-region-tag {
    font-weight: 700;
}

.selected-region-path :deep(.el-tag) {
    height: 27px;

    padding: 0 11px;

    border-radius: 999px;

    font-size: 10px;
}

.region-error {
    margin-top: 12px;
}

.region-error :deep(.el-alert__title) {
    font-size: 10px;
    font-weight: 700;
}

.quick-region-area {
    margin-top: 18px;

    padding-top: 18px;

    border-top:
        1px solid #edf0f4;
}

.quick-region-label {
    display: block;

    color: #8c97a8;

    font-size: 10px;
    font-weight: 800;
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

    border-radius: 12px;
}

.error-message :deep(.el-alert__title) {
    font-size: 12px;
    font-weight: 700;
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

    .detailed-region-selector {
        grid-template-columns:
            repeat(2,
                minmax(0, 1fr));
    }

    .region-search-button {
        width: 100%;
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

    .detailed-region-selector {
        grid-template-columns: 1fr;
    }
}
</style>