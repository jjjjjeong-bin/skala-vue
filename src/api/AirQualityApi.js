import axios from 'axios'

// ============================================================
// Open-Meteo Air Quality API
// API Key 필요 없음
// ============================================================

const AirQualityApi = axios.create({
  baseURL: 'https://air-quality-api.open-meteo.com/v1',

  timeout: 10000,
})

// ============================================================
// 캐시
// 동일한 좌표의 대기질을 반복 호출하지 않도록 함
// ============================================================

const airQualityCache = new Map()

const CACHE_TIME = 10 * 60 * 1000

// ============================================================
// 캐시 Key
// ============================================================

const createCacheKey = (lat, lon) => {
  return `${Number(lat).toFixed(3)}-${Number(lon).toFixed(3)}`
}

// ============================================================
// 캐시 조회
// ============================================================

const getCachedValue = (lat, lon) => {
  const key = createCacheKey(lat, lon)

  const cached = airQualityCache.get(key)

  if (!cached) {
    return null
  }

  if (Date.now() - cached.timestamp >= CACHE_TIME) {
    airQualityCache.delete(key)

    return null
  }

  return cached.data
}

// ============================================================
// 캐시 저장
// ============================================================

const saveCache = (lat, lon, data) => {
  const key = createCacheKey(lat, lon)

  airQualityCache.set(key, {
    data,

    timestamp: Date.now(),
  })
}

// ============================================================
// Open-Meteo 응답 정규화
// ============================================================

const normalizeAirQuality = (data) => {
  const current = data?.current ?? {}

  return {
    // 미세먼지
    pm10: current.pm10 !== undefined ? Number(current.pm10.toFixed(1)) : null,

    // 초미세먼지
    pm2_5: current.pm2_5 !== undefined ? Number(current.pm2_5.toFixed(1)) : null,

    // European AQI
    europeanAqi: current.european_aqi !== undefined ? Math.round(current.european_aqi) : null,

    measuredAt: current.time ?? null,

    isLive: Boolean(current.time),
  }
}

// ============================================================
// 좌표 1개 대기질 조회
//
// 상세 지역 조회에서 사용
// ============================================================

export const getAirQuality = async (lat, lon) => {
  if (lat === undefined || lon === undefined || lat === null || lon === null) {
    throw new Error('대기질 조회에 필요한 좌표가 없습니다.')
  }

  // 캐시 확인
  const cached = getCachedValue(lat, lon)

  if (cached) {
    return cached
  }

  try {
    const response = await AirQualityApi.get('/air-quality', {
      params: {
        latitude: lat,

        longitude: lon,

        current: 'pm10,pm2_5,european_aqi',

        timezone: 'auto',
      },
    })

    const result = normalizeAirQuality(response.data)

    saveCache(lat, lon, result)

    return result
  } catch (error) {
    console.error('[Open-Meteo 대기질 API 오류]', error)

    throw new Error('대기질 정보를 불러오지 못했습니다.', {
      cause: error,
    })
  }
}

// ============================================================
// 전국 여러 지역 대기질 조회
//
// 반환:
// {
//     city_01: {
//         pm10,
//         pm2_5,
//         europeanAqi
//     }
// }
// ============================================================

export const getAirQualityList = async (cityList) => {
  const validCities = cityList.filter(
    (city) =>
      city.lat !== undefined && city.lon !== undefined && city.lat !== null && city.lon !== null,
  )

  if (validCities.length === 0) {
    return {}
  }

  const resultMap = {}

  const uncachedCities = []

  // ====================================================
  // 먼저 캐시 확인
  // ====================================================

  validCities.forEach((city) => {
    const cached = getCachedValue(city.lat, city.lon)

    if (cached) {
      resultMap[city.id] = cached
    } else {
      uncachedCities.push(city)
    }
  })

  if (uncachedCities.length === 0) {
    return resultMap
  }

  try {
    // =================================================
    // 여러 좌표를 한 번에 요청
    // =================================================

    const response = await AirQualityApi.get('/air-quality', {
      params: {
        latitude: uncachedCities.map((city) => city.lat).join(','),

        longitude: uncachedCities.map((city) => city.lon).join(','),

        current: 'pm10,pm2_5,european_aqi',

        timezone: 'auto',
      },
    })

    // 여러 좌표면 배열,
    // 하나면 객체가 올 수 있으므로 통일
    const responseList = Array.isArray(response.data) ? response.data : [response.data]

    uncachedCities.forEach((city, index) => {
      const rawData = responseList[index]

      if (!rawData) {
        return
      }

      const airQuality = normalizeAirQuality(rawData)

      resultMap[city.id] = airQuality

      saveCache(city.lat, city.lon, airQuality)
    })

    return resultMap
  } catch (error) {
    console.error('[전국 대기질 API 오류]', error)

    // 대기질 API 실패 때문에
    // 러닝 점수 페이지 전체가 깨지지 않도록
    // 기존 데이터만 반환
    return resultMap
  }
}
