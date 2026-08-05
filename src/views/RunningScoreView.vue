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
    getAirQuality,
    getAirQualityList,
} from '../api/AirQualityApi'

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

            airQuality:
                null,
        }),
    ),
)

const selectedCityId = ref(
    weatherData[0]?.id ?? '',
)

const loadError =
    ref('')

// ============================================================
// 3. 상세 러닝 지역 선택
// ============================================================

const selectedRegionId = ref(
    RegionData[0]?.id ??
    '',
)

const selectedCityName = ref(
    RegionData[0]
        ?.cities?.[0]
        ?.name ??
    '',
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
// 4. 현재 시·도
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
// 5. 시·군 목록
// ============================================================

const availableCities =
    computed(() => {
        return (
            selectedRegion.value
                ?.cities ??
            []
        )
    })

// ============================================================
// 6. 현재 시·군
// ============================================================

const selectedCityConfig =
    computed(() => {
        return availableCities
            .value
            .find(
                (city) =>
                    city.name ===
                    selectedCityName.value,
            )
    })

// ============================================================
// 7. 구 목록
// ============================================================

const availableDistricts =
    computed(() => {
        return (
            selectedCityConfig
                .value
                ?.districts ??
            []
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
            .filter(
                Boolean,
            )
            .join(
                ' > ',
            )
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
            (temp * 9) /
            5 +
            32,
        )
    }

    return Math.round(
        temp,
    )
}

// ============================================================
// 10. 전국 날씨 + 대기질 조회
// ============================================================

const loadWeather =
    async () => {
        loadError.value =
            ''

        try {
            // OpenWeather
            const result =
                await getWeatherList(
                    weatherData,
                )

            // Open-Meteo Air Quality
            const airQualityMap =
                await getAirQualityList(
                    result,
                )

            // 두 API 결과 결합
            weatherList.value =
                result.map(
                    (item) => ({
                        ...item,

                        airQuality:
                            airQualityMap[
                            item.id
                            ] ??
                            null,
                    }),
                )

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

        return weatherList
            .value
            .find(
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
        availableCities
            .value[0]

    selectedCityName.value =
        firstCity?.name ??
        ''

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
            .value[0] ??
        ''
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
            // =================================================
            // OpenWeather 지역 날씨
            // =================================================

            const result =
                await getWeatherByRegion({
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
                })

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

                airQuality:
                    null,
            }

            // 기존 시·도 카드 선택 해제
            selectedCityId.value =
                ''

            // =================================================
            // Open-Meteo 대기질
            //
            // 날씨부터 즉시 표시하고
            // 대기질은 뒤에서 추가
            // =================================================

            getAirQuality(
                result.lat,
                result.lon,
            )
                .then(
                    (
                        airQuality,
                    ) => {
                        if (
                            !detailedWeather.value
                        ) {
                            return
                        }

                        detailedWeather.value = {
                            ...detailedWeather.value,

                            airQuality,
                        }
                    },
                )
                .catch(
                    (
                        airError,
                    ) => {
                        console.warn(
                            '상세 지역 대기질 조회 실패:',
                            airError,
                        )
                    },
                )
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

    // ========================================================
    // 기온
    // ========================================================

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

    // ========================================================
    // 습도
    // ========================================================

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

    // ========================================================
    // 풍속
    // ========================================================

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

    // ========================================================
    // 날씨
    // ========================================================

    if (
        city.status ===
        '비'
    ) {
        score -= 25
    }

    if (
        city.status ===
        '눈'
    ) {
        score -= 35
    }

    if (
        city.status ===
        '천둥번개'
    ) {
        score -= 60
    }

    // ========================================================
    // 대기질
    //
    // PM10 / PM2.5를 개별 감점하지 않고
    // 종합 European AQI만 사용
    //
    // 중복 감점 방지
    // ========================================================

    const airQualityIndex =
        city.airQuality
            ?.europeanAqi

    if (
        airQualityIndex !==
        undefined &&
        airQualityIndex !==
        null
    ) {
        if (
            airQualityIndex <=
            20
        ) {
            score -= 0
        } else if (
            airQualityIndex <=
            40
        ) {
            score -= 3
        } else if (
            airQualityIndex <=
            60
        ) {
            score -= 8
        } else if (
            airQualityIndex <=
            80
        ) {
            score -= 15
        } else if (
            airQualityIndex <=
            100
        ) {
            score -= 25
        } else {
            score -= 40
        }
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
    if (
        score >= 90
    ) {
        return {
            label:
                '매우 좋음',

            icon:
                '🟢',

            className:
                'excellent',

            message:
                '러닝하기 아주 좋은 날씨입니다.',
        }
    }

    if (
        score >= 70
    ) {
        return {
            label:
                '좋음',

            icon:
                '🔵',

            className:
                'good',

            message:
                '야외 러닝을 즐기기 좋은 날씨입니다.',
        }
    }

    if (
        score >= 50
    ) {
        return {
            label:
                '보통',

            icon:
                '🟡',

            className:
                'normal',

            message:
                '가볍게 달리기에는 괜찮은 날씨입니다.',
        }
    }

    if (
        score >= 30
    ) {
        return {
            label:
                '주의',

            icon:
                '🟠',

            className:
                'warning',

            message:
                '강도를 낮추고 몸 상태를 확인하면서 달려주세요.',
        }
    }

    return {
        label:
            '비추천',

        icon:
            '🔴',

        className:
            'danger',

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
            status === '맑음' ||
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

        if (
            status ===
            '천둥번개'
        ) {
            return '비추천'
        }

        return '보통'
    })

// ============================================================
// 22. PM10 / PM2.5 평가
// ============================================================

const getParticleEvaluation = (
    value,
    type,
) => {
    if (
        value === undefined ||
        value === null
    ) {
        return '정보 없음'
    }

    // PM2.5
    if (
        type === 'pm25'
    ) {
        if (value <= 10) {
            return '좋음'
        }

        if (value <= 20) {
            return '양호'
        }

        if (value <= 25) {
            return '보통'
        }

        if (value <= 50) {
            return '나쁨'
        }

        if (value <= 75) {
            return '매우 나쁨'
        }

        return '극도로 나쁨'
    }

    // PM10
    if (value <= 20) {
        return '좋음'
    }

    if (value <= 40) {
        return '양호'
    }

    if (value <= 50) {
        return '보통'
    }

    if (value <= 100) {
        return '나쁨'
    }

    if (value <= 150) {
        return '매우 나쁨'
    }

    return '극도로 나쁨'
}

const pm10Evaluation =
    computed(() => {
        return getParticleEvaluation(
            selectedCity.value
                ?.airQuality
                ?.pm10,

            'pm10',
        )
    })

const pm25Evaluation =
    computed(() => {
        return getParticleEvaluation(
            selectedCity.value
                ?.airQuality
                ?.pm2_5,

            'pm25',
        )
    })

// ============================================================
// AQI 평가
// ============================================================

const airQualityEvaluation =
    computed(() => {
        const aqi =
            selectedCity.value
                ?.airQuality
                ?.europeanAqi

        if (
            aqi === undefined ||
            aqi === null
        ) {
            return '정보 없음'
        }

        if (aqi <= 20) {
            return '좋음'
        }

        if (aqi <= 40) {
            return '양호'
        }

        if (aqi <= 60) {
            return '보통'
        }

        if (aqi <= 80) {
            return '나쁨'
        }

        if (aqi <= 100) {
            return '매우 나쁨'
        }

        return '극도로 나쁨'
    })

// ============================================================
// 23. 추천 강도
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
// 24. 추천 시간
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
// 25. 수분 가이드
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
// 26. 복장 가이드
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
// 27. 전국 러닝 순위
// ============================================================

const runningRanking =
    computed(() => {
        return [
            ...weatherList.value,
        ]
            .map(
                (
                    city,
                ) => ({
                    ...city,

                    runningScore:
                        calculateRunningScore(
                            city,
                        ),
                }),
            )
            .sort(
                (
                    a,
                    b,
                ) =>
                    b.runningScore -
                    a.runningScore,
            )
    })

const topRunningCities =
    computed(() => {
        return runningRanking
            .value
            .slice(
                0,
                3,
            )
    })

// ============================================================
// 28. 날씨 아이콘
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

    if (
        status ===
        '천둥번개'
    ) {
        return '⛈️'
    }

    return '🌤️'
}

// ============================================================
// 29. 빠른 시·도 선택
// ============================================================

const selectCity = (
    city,
) => {
    detailedWeather.value =
        null

    detailedRegionError.value =
        ''

    selectedCityId.value =
        city.id

    // ID 우선 매칭
    let matchedRegion =
        RegionData.find(
            (region) =>
                region.id ===
                city.id,
        )

    // 이름으로 한 번 더 매칭
    if (!matchedRegion) {
        matchedRegion =
            RegionData.find(
                (region) =>
                    region.name.includes(
                        city.name,
                    ) ||
                    city.name.includes(
                        region.name
                            .replace(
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

    selectedRegionId.value =
        matchedRegion.id

    const firstCity =
        matchedRegion
            .cities?.[0]

    selectedCityName.value =
        firstCity?.name ??
        ''

    selectedDistrictName.value =
        firstCity
            ?.districts?.[0] ??
        ''
}

// ============================================================
// 30. 초기 실행
// ============================================================

onMounted(() => {
    loadWeather()
})
</script>

<template>
    <div class="running-page">
        <main class="running-dashboard">

            <!-- ==================================================
            HEADER
            =================================================== -->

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
                        전국 실시간 날씨와 대기질을 분석해
                        러닝하기 좋은 환경인지 확인해 보세요.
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

            <!-- ==================================================
            API 오류
            =================================================== -->

            <el-alert v-if="loadError" class="error-message" :title="loadError" type="warning" show-icon
                :closable="false" />

            <template v-if="selectedCity">

                <!-- ==================================================
                01. 러닝 지역 선택
                =================================================== -->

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
                            <label>
                                시·도
                            </label>

                            <el-select v-model="selectedRegionId" class="region-select" size="large"
                                placeholder="시·도 선택" @change="changeRegion">
                                <el-option v-for="region in RegionData" :key="region.id" :label="region.name"
                                    :value="region.id" />
                            </el-select>
                        </div>

                        <!-- 시·군 -->

                        <div class="select-group">
                            <label>
                                시·군
                            </label>

                            <el-select v-model="selectedCityName" class="region-select" size="large"
                                placeholder="시·군 선택" @change="changeCity">
                                <el-option v-for="city in availableCities" :key="city.name" :label="city.name"
                                    :value="city.name" />
                            </el-select>
                        </div>

                        <!-- 구 -->

                        <div class="select-group">
                            <label>
                                구
                            </label>

                            <el-select v-model="selectedDistrictName" class="region-select" size="large"
                                :disabled="availableDistricts.length === 0" :placeholder="availableDistricts.length === 0
                                    ? '구 선택 없음'
                                    : '구 선택'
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

                    <!-- 현재 선택 -->

                    <div class="selected-region-path">
                        <span>
                            현재 선택
                        </span>

                        <el-tag type="primary" effect="light" round>
                            {{ selectedLocationLabel }}
                        </el-tag>
                    </div>

                    <!-- 상세 조회 오류 -->

                    <el-alert v-if="detailedRegionError" class="region-error" :title="detailedRegionError" type="error"
                        show-icon :closable="false" />

                    <!-- 빠른 선택 -->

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
                                {{
                                    getWeatherIcon(
                                        city.status,
                                    )
                                }}

                                {{ city.name }}
                            </el-button>
                        </div>
                    </div>
                </section>

                <!-- ==================================================
                러닝 점수 + 현재 환경
                =================================================== -->

                <section class="analysis-grid">

                    <!-- 러닝 점수 -->

                    <article class="score-panel panel" :class="runningGrade.className">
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
                                {{ runningGrade.icon }}
                            </span>

                            <strong>
                                {{ runningGrade.label }}
                            </strong>
                        </div>

                        <p class="grade-message">
                            {{ runningGrade.message }}
                        </p>
                    </article>

                    <!-- ==================================================
                    02. 현재 러닝 환경
                    =================================================== -->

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
                                    날씨와 대기질 요소를 함께 분석합니다.
                                </p>
                            </div>
                        </div>

                        <div class="condition-grid">

                            <!-- 기온 -->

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
                                        {{ temperatureSymbol }}
                                    </strong>

                                    <small>
                                        {{ temperatureEvaluation }}
                                    </small>
                                </div>
                            </div>

                            <!-- 습도 -->

                            <div class="condition-card">
                                <span class="condition-icon">
                                    💧
                                </span>

                                <div>
                                    <p>
                                        습도
                                    </p>

                                    <strong>
                                        {{ selectedCity.humidity }}%
                                    </strong>

                                    <small>
                                        {{ humidityEvaluation }}
                                    </small>
                                </div>
                            </div>

                            <!-- 풍속 -->

                            <div class="condition-card">
                                <span class="condition-icon">
                                    💨
                                </span>

                                <div>
                                    <p>
                                        풍속
                                    </p>

                                    <strong>
                                        {{ selectedCity.wind }}
                                        m/s
                                    </strong>

                                    <small>
                                        {{ windEvaluation }}
                                    </small>
                                </div>
                            </div>

                            <!-- 날씨 -->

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
                                        {{ selectedCity.status }}
                                    </strong>

                                    <small>
                                        {{ statusEvaluation }}
                                    </small>
                                </div>
                            </div>

                            <!-- PM10 -->

                            <div class="condition-card air-quality-card">
                                <span class="condition-icon air-icon">
                                    😷
                                </span>

                                <div>
                                    <p>
                                        미세먼지 PM10
                                    </p>

                                    <strong>
                                        {{
                                            selectedCity
                                                .airQuality
                                                ?.pm10 ??
                                            '-'
                                        }}

                                        <span class="condition-unit">
                                            μg/m³
                                        </span>
                                    </strong>

                                    <small>
                                        {{ pm10Evaluation }}
                                    </small>
                                </div>
                            </div>

                            <!-- PM2.5 -->

                            <div class="condition-card air-quality-card">
                                <span class="condition-icon air-icon">
                                    🫁
                                </span>

                                <div>
                                    <p>
                                        초미세먼지 PM2.5
                                    </p>

                                    <strong>
                                        {{
                                            selectedCity
                                                .airQuality
                                                ?.pm2_5 ??
                                            '-'
                                        }}

                                        <span class="condition-unit">
                                            μg/m³
                                        </span>
                                    </strong>

                                    <small>
                                        {{ pm25Evaluation }}
                                    </small>
                                </div>
                            </div>
                        </div>

                        <!-- AQI -->

                        <div class="air-quality-summary">
                            <span>
                                🌿 대기질 지수
                            </span>

                            <strong>
                                {{
                                    selectedCity
                                        .airQuality
                                        ?.europeanAqi ??
                                    '-'
                                }}
                            </strong>

                            <el-tag size="small" effect="light" round>
                                {{ airQualityEvaluation }}
                            </el-tag>

                            <small>
                                Open-Meteo Air Quality · European AQI
                            </small>
                        </div>
                    </article>
                </section>

                <!-- ==================================================
                03. 러닝 가이드
                =================================================== -->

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
                                {{ recommendedIntensity }}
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
                                {{ recommendedDuration }}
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
                                {{ hydrationGuide }}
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
                                {{ clothingGuide }}
                            </strong>
                        </div>
                    </div>
                </section>

                <!-- ==================================================
                04. 러닝 순위
                =================================================== -->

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
                                전국 실시간 날씨와 대기질을 기준으로
                                러닝 적합도가 높은 지역입니다.
                            </p>
                        </div>
                    </div>

                    <div class="ranking-grid">
                        <button v-for="(
city,
    index
                            ) in topRunningCities" :key="city.id" class="ranking-card" @click="selectCity(city)">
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

                                    {{ temperatureSymbol }}
                                </span>
                            </div>

                            <div class="ranking-score">
                                <strong>
                                    {{ city.runningScore }}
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

.select-group:deep(.el-select__wrapper) {
    min-height: 46px;

    padding: 0 14px;

    background: white;

    border-radius: 11px;

    box-shadow:
        0 0 0 1px #dfe5ec inset;
}

.select-group:deep(.el-select__wrapper:hover) {
    box-shadow:
        0 0 0 1px #9eb0ef inset;
}

.select-group:deep(.el-select__wrapper.is-focused) {
    box-shadow:
        0 0 0 1px #5271df inset,
        0 0 0 3px rgba(82, 113, 223, 0.1);
}

.region-search-button {
    min-width: 155px;
    height: 46px;

    margin: 0 !important;

    font-size: 11px;
    font-weight: 800;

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

.selected-region-path>span {
    color: #9aa4b3;

    font-size: 9px;
}

.region-error {
    margin-top: 12px;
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

.region-selector {
    display: flex;
    flex-wrap: wrap;

    gap: 8px;

    margin-top: 12px;
}

.region-button {
    margin: 0 !important;

    min-height: 36px;

    font-size: 11px;
    font-weight: 700;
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

    border:
        9px solid #dae3ff;

    border-radius: 50%;
}

.score-circle strong {
    align-self: center;

    color: #5271df;

    font-size: 51px;
}

.score-circle span {
    align-self: center;

    margin:
        21px 0 0 4px;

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
    margin-top:
        10px !important;

    color:
        #8d99aa !important;

    line-height: 1.6;
}

/* ============================================================
WEATHER
============================================================ */

.weather-panel {
    padding: 28px;
}

.condition-grid {
    display: grid;

    grid-template-columns:
        repeat(3,
            minmax(0, 1fr));

    gap: 12px;

    margin-top: 25px;
}

.condition-card {
    display: flex;
    align-items: center;

    gap: 15px;

    padding: 20px;

    background: #f8fafe;

    border:
        1px solid #e8edf3;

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
AIR QUALITY
============================================================ */

.air-quality-card {
    background:
        linear-gradient(145deg,
            #f8fcfa,
            #f5faf7);
}

.air-icon {
    background: #edf8f2;
}

.condition-unit {
    margin-left: 3px;

    color: #929cab;

    font-size: 9px;
    font-weight: 600;
}

.air-quality-summary {
    display: flex;
    align-items: center;

    gap: 9px;

    margin-top: 14px;

    padding: 12px 14px;

    background: #f5faf7;

    border:
        1px solid #e0eee6;

    border-radius: 11px;
}

.air-quality-summary>span {
    color: #6c7c72;

    font-size: 10px;
    font-weight: 750;
}

.air-quality-summary>strong {
    color: #3f7657;

    font-size: 16px;
}

.air-quality-summary>small {
    margin-left: auto;

    color: #98a5a0;

    font-size: 8px;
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
        repeat(4,
            minmax(0, 1fr));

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

    border:
        1px solid #e8edf3;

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
        repeat(3,
            minmax(0, 1fr));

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

    border:
        1px solid #e4eaf1;

    border-radius: 15px;

    cursor: pointer;

    text-align: left;

    transition: 0.2s;
}

.ranking-card:hover {
    transform:
        translateY(-3px);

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
}

/* ============================================================
RESPONSIVE
============================================================ */

@media (max-width: 1100px) {
    .analysis-grid {
        grid-template-columns:
            1fr;
    }

    .condition-grid {
        grid-template-columns:
            repeat(2,
                minmax(0, 1fr));
    }

    .guide-grid {
        grid-template-columns:
            repeat(2,
                1fr);
    }

    .ranking-grid {
        grid-template-columns:
            1fr;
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
        padding:
            30px 12px 50px;
    }

    .running-dashboard {
        width: 100%;
    }

    .running-header {
        flex-direction:
            column;

        align-items:
            flex-start;
    }

    .running-header h1 {
        font-size: 32px;
    }

    .condition-grid {
        grid-template-columns:
            1fr;
    }

    .air-quality-summary {
        flex-wrap: wrap;
    }

    .air-quality-summary>small {
        width: 100%;

        margin-left: 0;
    }

    .guide-grid {
        grid-template-columns:
            1fr;
    }

    .region-section,
    .weather-panel,
    .guide-section,
    .ranking-section,
    .score-panel {
        padding: 20px;
    }

    .detailed-region-selector {
        grid-template-columns:
            1fr;
    }
}
</style>