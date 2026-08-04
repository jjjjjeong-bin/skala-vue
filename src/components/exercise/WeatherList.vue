<script setup>
import WeatherCard from './WeatherCard.vue'

defineProps({
    weatherList: Array,
    selectedCityId: [String, null],
    favoriteIds: Array,
    temperatureSymbol: String,
    showFavoritesOnly: Boolean,
    searchQuery: String,
    convertTemperature: Function,
    getWeatherIcon: Function,
    getWeatherDescription: Function,
})

const emit = defineEmits([
    'select-card',
    'toggle-favorite',
    'click-detail',
    'reset',
    'toggle-favorites',
])
</script>

<template>
    <div class="weather-wrapper">
        <div class="weather-heading">
            <div>
                <div class="title-row">
                    <span>03</span>

                    <div>
                        <h2>
                            지역별 날씨 현황
                        </h2>

                        <p>
                            카드를 클릭하면 선택한 도시의 상태를 확인할 수 있습니다.
                        </p>
                    </div>
                </div>
            </div>

            <div class="heading-actions">
                <span v-if="showFavoritesOnly" class="favorite-badge">
                    ★ 즐겨찾기만 표시 중
                </span>

                <div class="city-result">
                    <strong>
                        {{ weatherList.length }}
                    </strong>
                    개 도시 표시 중
                </div>
            </div>
        </div>

        <div class="weather-grid">
            <WeatherCard v-for="item in weatherList" :key="item.id" :item="item" :selected="selectedCityId === item.id
                " :favorite="favoriteIds.includes(
                    item.id
                )
                    " :temperature-symbol="temperatureSymbol
                        " :converted-temp="convertTemperature(
                        item.temp
                    )
                        " :weather-icon="getWeatherIcon(
                        item.status
                    )
                        " :description="getWeatherDescription(
                        item
                    )
                        " @select-card="
                        emit(
                            'select-card',
                            $event
                        )
                        " @toggle-favorite="
                        emit(
                            'toggle-favorite',
                            $event
                        )
                        " @click-detail="
                        emit(
                            'click-detail',
                            $event
                        )
                        " />
        </div>

        <div v-if="weatherList.length === 0" class="empty-state">
            <div>
                {{
                    showFavoritesOnly
                        ? '☆'
                        : '🔎'
                }}
            </div>

            <h3>
                {{
                    showFavoritesOnly
                        ? '즐겨찾기한 도시가 없습니다.'
                        : '검색 결과와 일치하는 도시가 없습니다.'
                }}
            </h3>

            <p v-if="
                !showFavoritesOnly &&
                searchQuery.trim()
            ">
                '{{ searchQuery }}'에 해당하는 도시를 찾을 수 없습니다.
            </p>

            <button v-if="showFavoritesOnly" @click="
                emit('toggle-favorites')
                ">
                전체 도시 보기
            </button>

            <button v-else @click="emit('reset')">
                전체 도시 보기
            </button>
        </div>
    </div>
</template>

<style scoped>
.weather-wrapper {
    padding: 26px;
}

.weather-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;

    margin-bottom: 20px;
}

.title-row {
    display: flex;

    gap: 12px;
}

.title-row>span {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 34px;
    height: 34px;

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
}

.title-row p {
    margin: 5px 0 0;

    color: #96a0b1;

    font-size: 12px;
}

.heading-actions {
    display: flex;

    gap: 8px;
}

.favorite-badge {
    padding: 8px 12px;

    background: #fff4d9;
    color: #d58a00;

    border-radius: 8px;

    font-size: 10px;
}

.city-result {
    padding: 8px 12px;

    background: #f1f4f9;
    color: #8993a4;

    border-radius: 8px;

    font-size: 10px;
}

.city-result strong {
    color: #4b67ce;

    font-size: 14px;
}

.weather-grid {
    display: grid;

    grid-template-columns:
        repeat(5,
            minmax(190px, 1fr));

    gap: 14px;
}

.empty-state {
    padding: 55px 20px;

    text-align: center;
}

.empty-state>div {
    font-size: 34px;
}

.empty-state h3 {
    color: #344158;
}

.empty-state p {
    color: #929cac;

    font-size: 11px;
}

.empty-state button {
    margin-top: 14px;

    padding: 9px 14px;

    background: #5271df;
    color: white;

    border: 0;
    border-radius: 8px;

    cursor: pointer;
}

@media (max-width: 1350px) {
    .weather-grid {
        grid-template-columns:
            repeat(3, 1fr);
    }
}

@media (max-width: 1050px) {
    .weather-grid {
        grid-template-columns:
            repeat(2, 1fr);
    }
}

@media (max-width: 680px) {
    .weather-grid {
        grid-template-columns: 1fr;
    }

    .weather-heading {
        flex-direction: column;
        align-items: flex-start;

        gap: 15px;
    }
}
</style>