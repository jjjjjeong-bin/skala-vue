import axios from 'axios'

// ============================================================
// OpenWeatherMap API 설정
// ============================================================

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim()

const WeatherApi = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',

  timeout: 10000,
})

const GeoApi = axios.create({
  baseURL: 'https://api.openweathermap.org/geo/1.0',

  timeout: 10000,
})

// ============================================================
// API KEY 확인
// ============================================================

const checkApiKey = () => {
  if (!API_KEY) {
    throw new Error(
      'OpenWeatherMap API Key가 없습니다. .env 파일의 VITE_OPENWEATHER_API_KEY를 확인해 주세요.',
    )
  }
}

// ============================================================
// Axios 에러 메시지 변환
// ============================================================

const getApiErrorMessage = (error) => {
  const status = error.response?.status

  if (status === 401) {
    return 'OpenWeatherMap 인증에 실패했습니다. ' + 'API Key를 확인해 주세요.'
  }

  if (status === 404) {
    return '선택한 지역의 위치 또는 날씨 정보를 찾을 수 없습니다.'
  }

  if (status === 429) {
    return 'OpenWeatherMap API 호출 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.'
  }

  return error.response?.data?.message || error.message || '날씨 정보를 불러오지 못했습니다.'
}

// ============================================================
// 날씨 상태 한글 변환
// ============================================================

const convertWeatherStatus = (weatherMain) => {
  switch (weatherMain) {
    case 'Clear':
      return '맑음'

    case 'Clouds':
      return '구름'

    case 'Rain':
    case 'Drizzle':
      return '비'

    case 'Thunderstorm':
      return '천둥번개'

    case 'Snow':
      return '눈'

    case 'Mist':
    case 'Fog':
    case 'Haze':
    case 'Smoke':
    case 'Dust':
    case 'Sand':
    case 'Ash':
    case 'Squall':
    case 'Tornado':
      return '흐림'

    default:
      return '구름'
  }
}

// ============================================================
// 설명 생성
// ============================================================

const createDescription = (status, temp) => {
  if (status === '천둥번개') {
    return '천둥번개가 발생하고 있으니 외출 시 주의하세요.'
  }

  if (status === '비') {
    return '비가 내리고 있으니 우산을 준비하는 것이 좋습니다.'
  }

  if (status === '눈') {
    return '눈이 내리고 있으니 이동 시 주의하세요.'
  }

  if (status === '흐림') {
    return '시야가 다소 흐릴 수 있으니 이동 시 주의하세요.'
  }

  if (status === '구름') {
    return '구름이 많지만 활동하기 좋은 날씨입니다.'
  }

  if (temp >= 30) {
    return '기온이 높으니 야외 활동 시 더위에 주의하세요.'
  }

  if (temp < 10) {
    return '기온이 낮으니 따뜻하게 입는 것이 좋습니다.'
  }

  return '대체로 맑고 활동하기 좋은 날씨입니다.'
}

// ============================================================
// API 데이터 변환
// ============================================================

const normalizeWeatherData = (data, city) => {
  const status = convertWeatherStatus(data.weather?.[0]?.main)

  const temp = Math.round(data.main.temp)

  return {
    ...city,

    temp,

    status,

    humidity: data.main.humidity,

    wind: Number((data.wind?.speed ?? 0).toFixed(1)),

    feelsLike: Math.round(data.main.feels_like),

    pressure: data.main.pressure,

    visibility: data.visibility ? Number((data.visibility / 1000).toFixed(1)) : 0,

    precipitation: data.rain?.['1h'] ? Math.min(Math.round(data.rain['1h'] * 20), 100) : 0,

    description: createDescription(status, temp),

    apiDescription: data.weather?.[0]?.description ?? '',

    isLive: true,
  }
}

// ============================================================
// 좌표 기반 날씨 조회
// ============================================================

export const getWeather = async (city) => {
  checkApiKey()

  try {
    const response = await WeatherApi.get('/weather', {
      params: {
        lat: city.lat,
        lon: city.lon,
        appid: API_KEY,
        units: 'metric',
        lang: 'kr',
      },
    })

    return normalizeWeatherData(response.data, city)
  } catch (error) {
    console.error('[현재 날씨 API 오류]', error)

    throw new Error(getApiErrorMessage(error), {
      cause: error,
    })
  }
}

// ============================================================
// 지오코딩 캐시
//
// 같은 지역 좌표를 계속 OpenWeatherMap에 물어보지 않도록 함
// ============================================================

const coordinateCache = new Map()

// ============================================================
// 지오코딩 1회 요청
// ============================================================

const searchCoordinates = async (query) => {
  // 이미 찾았던 좌표가 있으면 즉시 반환
  if (coordinateCache.has(query)) {
    return coordinateCache.get(query)
  }

  try {
    const response = await GeoApi.get('/direct', {
      params: {
        q: query,

        limit: 5,

        appid: API_KEY,
      },
    })

    if (Array.isArray(response.data) && response.data.length > 0) {
      const location = response.data[0]

      coordinateCache.set(query, location)

      return location
    }

    return null
  } catch (error) {
    console.error(`[지오코딩 실패] ${query}`, error.response?.status, error.response?.data)

    return null
  }
}

// ============================================================
// 한국 행정구역 검색 이름 보정
// ============================================================

const getSearchNames = (name) => {
  if (!name) {
    return []
  }

  const names = [name]

  const simplified = name
    .replace('특별자치도', '')
    .replace('특별자치시', '')
    .replace('특별시', '')
    .replace('광역시', '')
    .replace('경기도', '경기')
    .replace('충청북도', '충북')
    .replace('충청남도', '충남')
    .replace('전라북도', '전북')
    .replace('전라남도', '전남')
    .replace('경상북도', '경북')
    .replace('경상남도', '경남')

  if (simplified && simplified !== name) {
    names.push(simplified)
  }

  return [...new Set(names)]
}

// ============================================================
// 행정 지역 → 좌표 검색
// ============================================================

export const getRegionCoordinates = async ({ regionName, cityName, districtName }) => {
  checkApiKey()

  const queries = []

  const regionNames = getSearchNames(regionName)

  const cityNames = getSearchNames(cityName)

  const districtNames = getSearchNames(districtName)

  // ========================================================
  // 구까지 선택
  // ========================================================

  if (districtName) {
    districtNames.forEach((district) => {
      cityNames.forEach((city) => {
        queries.push(`${district}, ${city}, KR`)

        regionNames.forEach((region) => {
          queries.push(`${district}, ${city}, ${region}, KR`)
        })
      })

      queries.push(`${district}, KR`)
    })
  }

  // ========================================================
  // 시·군
  // ========================================================

  cityNames.forEach((city) => {
    queries.push(`${city}, KR`)

    regionNames.forEach((region) => {
      queries.push(`${city}, ${region}, KR`)
    })
  })

  // ========================================================
  // 시·도 fallback
  // ========================================================

  regionNames.forEach((region) => {
    queries.push(`${region}, KR`)
  })

  const uniqueQueries = [...new Set(queries)]

  for (const query of uniqueQueries) {
    const location = await searchCoordinates(query)

    if (location) {
      return {
        lat: location.lat,

        lon: location.lon,

        geoName: location.local_names?.ko ?? location.name ?? districtName ?? cityName,
      }
    }
  }

  throw new Error(
    `${regionName} ${cityName}${districtName ? ` ${districtName}` : ''}의 좌표를 찾을 수 없습니다.`,
  )
}

// ============================================================
// 상세 지역 날씨 캐시
// ============================================================

const regionWeatherCache = new Map()

const CACHE_TIME = 5 * 60 * 1000

// ============================================================
// 현재 진행 중인 API 요청 저장
//
// 같은 지역을 동시에 여러 번 요청하는 것을 방지
// ============================================================

const pendingRegionRequests = new Map()

// ============================================================
// 캐시 KEY
// ============================================================

const createRegionCacheKey = ({ regionName, cityName, districtName = '' }) => {
  return [regionName, cityName, districtName].join('-')
}

// ============================================================
// 캐시된 지역 날씨 가져오기
// ============================================================

export const getCachedRegionWeather = ({ regionName, cityName, districtName = '' }) => {
  const cacheKey = createRegionCacheKey({
    regionName,
    cityName,
    districtName,
  })

  const cached = regionWeatherCache.get(cacheKey)

  if (!cached) {
    return null
  }

  if (Date.now() - cached.timestamp >= CACHE_TIME) {
    regionWeatherCache.delete(cacheKey)

    return null
  }

  return cached.data
}

// ============================================================
// 상세 행정구역 날씨 조회
// ============================================================

export const getWeatherByRegion = async ({ regionName, cityName, districtName = '' }) => {
  const cacheKey = createRegionCacheKey({
    regionName,
    cityName,
    districtName,
  })

  // ========================================================
  // 1. 캐시
  // ========================================================

  const cached = getCachedRegionWeather({
    regionName,
    cityName,
    districtName,
  })

  if (cached) {
    return cached
  }

  // ========================================================
  // 2. 이미 동일한 API 요청 진행 중
  //
  // 새 요청을 만들지 않고 기존 Promise 사용
  // ========================================================

  if (pendingRegionRequests.has(cacheKey)) {
    return pendingRegionRequests.get(cacheKey)
  }

  // ========================================================
  // 3. 새로운 요청
  // ========================================================

  const request = (async () => {
    try {
      const coordinates = await getRegionCoordinates({
        regionName,
        cityName,
        districtName,
      })

      const fullName = [regionName, cityName !== regionName ? cityName : '', districtName]
        .filter(Boolean)
        .join(' ')

      const location = {
        id: `detail-${regionName}-${cityName}-${districtName}`,

        name: districtName || cityName,

        regionName,

        cityName,

        districtName,

        fullName,

        lat: coordinates.lat,

        lon: coordinates.lon,
      }

      const weather = await getWeather(location)

      regionWeatherCache.set(cacheKey, {
        data: weather,

        timestamp: Date.now(),
      })

      return weather
    } catch (error) {
      console.error('[지역 날씨 조회 오류]', error)

      throw error
    } finally {
      pendingRegionRequests.delete(cacheKey)
    }
  })()

  pendingRegionRequests.set(cacheKey, request)

  return request
}

// ============================================================
// 지역 날씨 미리 불러오기
//
// 화면에는 영향을 주지 않음.
// 사용자가 선택하는 동안 API를 백그라운드에서 호출.
// ============================================================

export const prefetchWeatherByRegion = async ({ regionName, cityName, districtName = '' }) => {
  if (!regionName || !cityName) {
    return null
  }

  const cached = getCachedRegionWeather({
    regionName,
    cityName,
    districtName,
  })

  if (cached) {
    return cached
  }

  try {
    return await getWeatherByRegion({
      regionName,
      cityName,
      districtName,
    })
  } catch (error) {
    console.warn('[지역 날씨 미리 조회 실패]', error)

    return null
  }
}

// ============================================================
// 전국 날씨
// ============================================================

export const getWeatherList = async (cityList) => {
  checkApiKey()

  const requests = cityList.map(async (city) => {
    try {
      return await getWeather(city)
    } catch (error) {
      console.error(`[날씨 API 오류] ${city.name}`, error)

      return {
        ...city,

        isLive: false,
      }
    }
  })

  return Promise.all(requests)
}
