import axios from 'axios'

// ============================================================
// OpenWeatherMap API 설정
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
      'OpenWeatherMap API Key가 없습니다. .env 파일의 VITE_OPENWEATHER_API_KEY를 확인해 주세요.',
    )
  }
}

// ============================================================
// OpenWeatherMap 날씨 상태 → 한글 상태 변환
// ============================================================

const convertWeatherStatus = (weatherMain) => {
  switch (weatherMain) {
    case 'Clear':
      return '맑음'

    case 'Clouds':
      return '구름'

    case 'Rain':
    case 'Drizzle':
    case 'Thunderstorm':
      return '비'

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
// 도시 하나의 날씨 조회
// ============================================================

export const getWeather = async (city) => {
  checkApiKey()

  const response = await WeatherApi.get('/weather', {
    params: {
      lat: city.lat,
      lon: city.lon,

      appid: API_KEY,

      units: 'metric',

      lang: 'kr',
    },
  })

  const data = response.data

  const status = convertWeatherStatus(data.weather?.[0]?.main)

  const temp = Math.round(data.main.temp)

  return {
    ...city,

    temp,

    status,

    humidity: data.main.humidity,

    wind: Number(data.wind.speed.toFixed(1)),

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
// 전국 날씨 조회
// ============================================================

export const getWeatherList = async (cityList) => {
  checkApiKey()

  const requests = cityList.map(async (city) => {
    try {
      return await getWeather(city)
    } catch (error) {
      console.error(`[날씨 API 오류] ${city.name}`, error)

      // 해당 지역만 API 실패한 경우
      // 기존 Mock 데이터를 사용
      return {
        ...city,
        isLive: false,
      }
    }
  })

  return Promise.all(requests)
}
