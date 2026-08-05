import axios from 'axios'

// ============================================================
// OpenWeatherMap 설정
// ============================================================

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY?.trim()

const WeatherApi = axios.create({
  baseURL: 'https://api.openweathermap.org/data/2.5',

  timeout: 10000,
})

// ============================================================
// API Key 확인
// ============================================================

const checkApiKey = () => {
  if (!API_KEY) {
    throw new Error(
      'OpenWeatherMap API Key가 없습니다. 프로젝트 루트의 .env 파일에 VITE_OPENWEATHER_API_KEY를 설정하고 개발 서버를 재시작해 주세요.',
    )
  }
}

// ============================================================
// Axios 오류 → 사용자에게 이해하기 쉬운 오류로 변환
// ============================================================

const handleApiError = (error) => {
  // 서버가 응답한 경우
  if (error.response) {
    const status = error.response.status

    const message = error.response.data?.message

    if (status === 401) {
      throw new Error(
        'OpenWeatherMap 인증에 실패했습니다. API Key가 잘못되었거나 아직 활성화되지 않았습니다.',
      )
    }

    if (status === 404) {
      throw new Error('요청한 지역의 날씨 정보를 찾을 수 없습니다.')
    }

    if (status === 429) {
      throw new Error('OpenWeatherMap API 호출 한도를 초과했습니다.')
    }

    throw new Error(`OpenWeatherMap API 오류 (${status}): ${message || '알 수 없는 오류'}`)
  }

  // 요청했지만 응답을 받지 못한 경우
  if (error.request) {
    throw new Error('OpenWeatherMap 서버에서 응답을 받지 못했습니다. 인터넷 연결을 확인해 주세요.')
  }

  // 그 외
  throw new Error(error.message || '날씨 데이터를 불러오는 중 오류가 발생했습니다.')
}

// ============================================================
// OpenWeatherMap 상태 → 화면 상태
// ============================================================

const convertWeatherStatus = (weatherId) => {
  // Clear
  if (weatherId === 800) {
    return '맑음'
  }

  // Clouds
  if (weatherId >= 801 && weatherId <= 804) {
    return '구름'
  }

  // Thunderstorm
  if (weatherId >= 200 && weatherId < 300) {
    return '비'
  }

  // Drizzle
  if (weatherId >= 300 && weatherId < 400) {
    return '비'
  }

  // Rain
  if (weatherId >= 500 && weatherId < 600) {
    return '비'
  }

  // Snow
  if (weatherId >= 600 && weatherId < 700) {
    return '구름'
  }

  return '구름'
}

// ============================================================
// OpenWeatherMap 데이터 → 기존 프로젝트 데이터
// ============================================================

const normalizeWeatherData = (city, apiData) => {
  const weather = apiData.weather?.[0]

  return {
    ...city,

    temp: Math.round(apiData.main.temp),

    status: convertWeatherStatus(weather?.id),

    humidity: apiData.main.humidity,

    wind: Number(apiData.wind.speed.toFixed(1)),

    feelsLike: Math.round(apiData.main.feels_like),

    pressure: apiData.main.pressure,

    visibility: Number(((apiData.visibility ?? 0) / 1000).toFixed(1)),

    rainfall: Number((apiData.rain?.['1h'] ?? apiData.snow?.['1h'] ?? 0).toFixed(1)),

    description: weather?.description ?? city.description,

    apiIcon: weather?.icon ?? null,

    updatedAt: apiData.dt,

    isLive: true,
  }
}

// ============================================================
// 도시 1개 현재 날씨 조회
// ============================================================

export const getCurrentWeather = async (city) => {
  checkApiKey()

  try {
    console.log(`[OpenWeatherMap 요청] ${city.name}`)

    const response = await WeatherApi.get('/weather', {
      params: {
        lat: city.lat,
        lon: city.lon,

        appid: API_KEY,

        units: 'metric',

        lang: 'kr',
      },
    })

    console.log(`[OpenWeatherMap 성공] ${city.name}`, response.data)

    return normalizeWeatherData(city, response.data)
  } catch (error) {
    console.error(`[OpenWeatherMap 실패] ${city.name}`, {
      status: error.response?.status,

      data: error.response?.data,

      message: error.message,
    })

    handleApiError(error)
  }
}

// ============================================================
// 여러 도시 현재 날씨 조회
// ============================================================

export const getWeatherList = async (cityList) => {
  checkApiKey()

  const results = await Promise.allSettled(cityList.map((city) => getCurrentWeather(city)))

  const successCount = results.filter((result) => result.status === 'fulfilled').length

  // 전부 실패했다면 실제 오류를 상위 컴포넌트로 전달
  if (successCount === 0) {
    const firstError = results.find((result) => result.status === 'rejected')

    throw firstError?.reason ?? new Error('실시간 날씨 데이터를 불러오지 못했습니다.')
  }

  // 일부 성공 / 일부 실패
  return results.map((result, index) => {
    if (result.status === 'fulfilled') {
      return result.value
    }

    console.error(`${cityList[index].name} 날씨 API 호출 실패`, result.reason)

    return {
      ...cityList[index],

      isLive: false,
    }
  })
}
