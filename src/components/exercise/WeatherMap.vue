<script setup>
import {
    computed,
    nextTick,
    onBeforeUnmount,
    onMounted,
    watch,
} from 'vue'

import L from 'leaflet'

import {
    useConfigStore,
} from '../../stores/configStore'

const props = defineProps({
    weatherList: {
        type: Array,
        default: () => [],
    },

    selectedCityId: {
        type: String,
        default: null,
    },
})

const emit = defineEmits([
    'select-city',
])

// ============================================================
// Pinia
// ============================================================

const configStore =
    useConfigStore()

// ============================================================
// 지도 기본 설정
// ============================================================

// 대한민국 전체가 보이는 최초 배율
const INITIAL_ZOOM = 7

// 최초 지도 중심
const INITIAL_CENTER = [
    36.2,
    127.8,
]

// 확대 가능한 최대 배율
const MAX_ZOOM = 18

// ============================================================
// 지도
// ============================================================

let map = null

let markerLayer = null

const displayTemperature = (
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
        return '❄️'
    }

    if (status === '흐림') {
        return '🌫️'
    }

    return '🌤️'
}

// ============================================================
// 지도 생성
//
// 핵심:
// minZoom을 INITIAL_ZOOM과 동일하게 설정
//
// 최초:
// zoom 7
//
// 확대:
// 8, 9, 10 ... 가능
//
// 다시 축소:
// 7까지만 가능
//
// 7보다 작게는 축소 불가
// ============================================================

const createMap = async () => {
    await nextTick()

    if (map) {
        return
    }

    map = L.map(
        'weather-map',
        {
            zoomControl: true,

            scrollWheelZoom: true,

            // ==================================================
            // 최초 지도보다 더 축소하지 못하도록 제한
            // ==================================================
            minZoom:
                INITIAL_ZOOM,

            maxZoom:
                MAX_ZOOM,
        },
    ).setView(
        INITIAL_CENTER,
        INITIAL_ZOOM,
    )

    L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
            // 타일 레이어도 동일하게 최소/최대 줌 설정
            minZoom:
                INITIAL_ZOOM,

            maxZoom:
                MAX_ZOOM,

            attribution:
                '&copy; OpenStreetMap contributors',
        },
    ).addTo(map)

    markerLayer =
        L.layerGroup().addTo(map)

    renderMarkers()

    setTimeout(() => {
        map.invalidateSize()
    }, 100)
}

// ============================================================
// 마커 생성
// ============================================================

const renderMarkers = () => {
    if (
        !map ||
        !markerLayer
    ) {
        return
    }

    markerLayer.clearLayers()

    props.weatherList.forEach(
        (city) => {
            const isSelected =
                city.id ===
                props.selectedCityId

            const icon =
                L.divIcon({
                    className:
                        'weather-map-marker-wrapper',

                    html: `
                        <div
                            class="
                                weather-map-marker
                                ${isSelected
                            ? 'selected'
                            : ''
                        }
                            "
                        >
                            <div class="marker-icon">
                                ${getWeatherIcon(
                            city.status,
                        )}
                            </div>

                            <div class="marker-info">
                                <strong>
                                    ${city.name}
                                </strong>

                                <span>
                                    ${displayTemperature(
                            city.temp,
                        )}${configStore.unitSymbol}
                                </span>
                            </div>
                        </div>
                    `,

                    iconSize: [
                        105,
                        48,
                    ],

                    iconAnchor: [
                        52,
                        24,
                    ],
                })

            const marker =
                L.marker(
                    [
                        city.lat,
                        city.lon,
                    ],
                    {
                        icon,
                    },
                )

            marker.on(
                'click',
                () => {
                    emit(
                        'select-city',
                        city,
                    )
                },
            )

            marker.bindPopup(`
                <div class="weather-popup">
                    <strong>
                        ${city.name}
                    </strong>

                    <p>
                        ${getWeatherIcon(
                city.status,
            )}
                        ${city.status}
                    </p>

                    <p>
                        기온:
                        ${displayTemperature(
                city.temp,
            )}
                        ${configStore.unitSymbol}
                    </p>

                    <p>
                        습도:
                        ${city.humidity}%
                    </p>

                    <p>
                        풍속:
                        ${city.wind} m/s
                    </p>
                </div>
            `)

            marker.addTo(
                markerLayer,
            )
        },
    )
}

// ============================================================
// 변경 감지
// ============================================================

watch(
    () => [
        props.weatherList,
        props.selectedCityId,
        configStore.unit,
    ],

    () => {
        renderMarkers()
    },

    {
        deep: true,
    },
)

// ============================================================
// API 데이터 개수
// ============================================================

const liveCount = computed(
    () =>
        props.weatherList.filter(
            (item) =>
                item.isLive,
        ).length,
)

// ============================================================
// Lifecycle
// ============================================================

onMounted(() => {
    createMap()
})

onBeforeUnmount(() => {
    if (map) {
        map.remove()

        map = null
    }
})
</script>

<template>
    <section class="map-panel">
        <div class="map-heading">
            <div class="title-row">
                <span class="section-number">
                    03
                </span>

                <div>
                    <h2>
                        대한민국 실시간 날씨 지도
                    </h2>

                    <p>
                        지도에서 지역을 선택하면 해당 지역의 날씨 정보를 확인할 수 있습니다.
                    </p>
                </div>
            </div>

            <div class="map-stats">
                <span>
                    📍
                    {{ weatherList.length }}
                    개 지역
                </span>

                <span class="live-badge">
                    ●
                    실시간
                    {{ liveCount }}
                </span>
            </div>
        </div>

        <div id="weather-map" class="weather-map"></div>
    </section>
</template>

<style scoped>
.map-panel {
    padding: 26px;

    background:
        rgba(255,
            255,
            255,
            0.94);

    border:
        1px solid #e0e6ee;

    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40,
            55,
            80,
            0.055);
}

.map-heading {
    display: flex;

    align-items: center;

    justify-content:
        space-between;

    gap: 20px;

    margin-bottom: 20px;
}

.title-row {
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

.title-row h2 {
    margin: 0;

    color: #263249;

    font-size: 19px;

    font-weight: 800;
}

.title-row p {
    margin:
        5px 0 0;

    color: #96a0b1;

    font-size: 12px;
}

.map-stats {
    display: flex;

    align-items: center;

    gap: 8px;

    flex-shrink: 0;
}

.map-stats span {
    padding:
        8px 12px;

    background: #f1f4f9;

    color: #7f8b9e;

    border-radius: 8px;

    font-size: 10px;

    white-space:
        nowrap;
}

.map-stats .live-badge {
    background: #eaf9ef;

    color: #28a455;

    font-weight: 750;
}

.weather-map {
    width: 100%;

    height: 520px;

    overflow: hidden;

    border:
        1px solid #e1e7ef;

    border-radius: 16px;

    z-index: 1;
}

/* ============================================================
Leaflet 마커
============================================================ */

:deep(.weather-map-marker-wrapper) {
    background:
        transparent;

    border: 0;
}

:deep(.weather-map-marker) {
    display: flex;

    align-items: center;

    gap: 7px;

    min-width: 100px;

    padding:
        7px 9px;

    background:
        rgba(255,
            255,
            255,
            0.96);

    border:
        1px solid #dce3eb;

    border-radius: 12px;

    box-shadow:
        0 6px 16px rgba(43,
            58,
            82,
            0.15);

    transition:
        0.2s;
}

:deep(.weather-map-marker.selected) {
    border:
        2px solid #5271df;

    box-shadow:
        0 8px 22px rgba(82,
            113,
            223,
            0.28);
}

:deep(.marker-icon) {
    font-size: 20px;
}

:deep(.marker-info) {
    display: flex;

    flex-direction:
        column;
}

:deep(.marker-info strong) {
    color: #263249;

    font-size: 10px;

    white-space:
        nowrap;
}

:deep(.marker-info span) {
    margin-top: 2px;

    color: #59677c;

    font-size: 10px;

    font-weight: 700;
}

:deep(.weather-popup) {
    min-width: 120px;

    color: #344158;

    font-family:
        Pretendard,
        sans-serif;
}

:deep(.weather-popup strong) {
    font-size: 14px;
}

:deep(.weather-popup p) {
    margin:
        5px 0;

    font-size: 11px;
}

@media (max-width: 680px) {
    .map-heading {
        flex-direction:
            column;

        align-items:
            flex-start;
    }

    .map-stats {
        flex-wrap:
            wrap;
    }

    .weather-map {
        height: 430px;
    }
}
</style>