<script setup>
import { computed } from 'vue'

import { useConfigStore } from '../../stores/configStore'

const props = defineProps({
    item: {
        type: Object,
        required: true,
    },

    selected: {
        type: Boolean,
        default: false,
    },

    favorite: {
        type: Boolean,
        default: false,
    },

    weatherIcon: {
        type: String,
        required: true,
    },

    description: {
        type: String,
        required: true,
    },
})

const emit = defineEmits([
    'select-card',
    'toggle-favorite',
    'click-detail',
])

// ============================================================
// Pinia Store
// ============================================================

const configStore = useConfigStore()

// ============================================================
// 표시 기온
//
// 원본 데이터는 항상 섭씨로 유지
// Store가 fahrenheit이면 화면에 표시할 때만 화씨 변환
// ============================================================

const displayTemp = computed(() => {
    const rawTemp = props.item.temp

    if (
        configStore.unit ===
        'fahrenheit'
    ) {
        return Math.round(
            (rawTemp * 9) / 5 + 32,
        )
    }

    return rawTemp
})
</script>

<template>
    <article class="weather-card" :class="{ selected }" @click="
        emit(
            'select-card',
            item
        )
        ">
        <span v-if="selected" class="selected-badge">
            ✓ 선택됨
        </span>

        <div class="card-top">
            <div class="city-info">
                <div class="weather-icon">
                    {{ weatherIcon }}
                </div>

                <div>
                    <h3>
                        {{ item.name }}
                    </h3>

                    <p>
                        {{ item.status }}
                    </p>
                </div>
            </div>

            <button class="favorite-button" :class="{
                active: favorite,
            }" @click.stop="
                emit(
                    'toggle-favorite',
                    item.id
                )
                ">
                {{
                    favorite
                        ? '★'
                        : '☆'
                }}
            </button>
        </div>

        <!-- ==================================================
        Pinia 단위 적용
        =================================================== -->
        <div class="temperature">
            <strong>
                {{ displayTemp }}
            </strong>

            <span>
                {{ configStore.unitSymbol }}
            </span>
        </div>

        <p class="description">
            {{ description }}
        </p>

        <div class="temperature-status">
            <span v-if="item.temp >= 25" class="temp-badge hot">
                🔥 더움

                <small>
                    25°C 이상
                </small>
            </span>

            <span v-else class="temp-badge cool">
                ❄️ 선선함

                <small>
                    25°C 미만
                </small>
            </span>
        </div>

        <div class="details">
            <div>
                <span>
                    💧 습도
                </span>

                <strong>
                    {{ item.humidity }}%
                </strong>
            </div>

            <div>
                <span>
                    💨 풍속
                </span>

                <strong>
                    {{ item.wind }} m/s
                </strong>
            </div>
        </div>

        <button class="detail-button" @click.stop="
            emit(
                'click-detail',
                item.id
            )
            ">
            상세 날씨 보기

            <span>→</span>
        </button>
    </article>
</template>

<style scoped>
.weather-card {
    position: relative;

    min-width: 0;

    padding: 18px;

    background:
        linear-gradient(145deg,
            #ffffff,
            #fafcff);

    border:
        1px solid #e0e6ed;

    border-radius: 16px;

    overflow: hidden;

    cursor: pointer;

    transition: 0.22s;
}

.weather-card:hover {
    transform:
        translateY(-4px);

    box-shadow:
        0 14px 30px rgba(43, 60, 84, 0.1);
}

.weather-card.selected {
    border:
        2px solid #5b78e1;
}

.selected-badge {
    position: absolute;

    top: 0;
    right: 0;

    padding: 5px 9px;

    background: #5271df;
    color: white;

    border-radius:
        0 14px 0 9px;

    font-size: 8px;
}

.card-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.city-info {
    display: flex;
    align-items: center;

    gap: 9px;
}

.weather-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 40px;
    height: 40px;

    background: #f4f7fb;

    border-radius: 11px;

    font-size: 19px;
}

.city-info h3 {
    margin: 0 0 3px;

    color: #263249;

    font-size: 14px;
}

.city-info p {
    margin: 0;

    color: #929cac;

    font-size: 9px;
}

.favorite-button {
    width: 30px;
    height: 30px;

    background: #f5f7fa;
    color: #abb4c1;

    border: 0;
    border-radius: 8px;

    cursor: pointer;

    font-size: 17px;
}

.favorite-button.active {
    background: #fff4d9;
    color: #f3a51d;
}

.temperature {
    display: flex;

    margin-top: 17px;
}

.temperature strong {
    color: #192339;

    font-size: 39px;

    line-height: 1;
}

.temperature span {
    margin: 4px 0 0 3px;

    color: #8490a2;
}

.description {
    min-height: 28px;

    margin: 8px 0 12px;

    color: #8e99aa;

    font-size: 9px;
}

.temperature-status {
    min-height: 29px;

    margin-bottom: 12px;
}

.temp-badge {
    display: inline-flex;

    gap: 5px;

    padding: 6px 8px;

    border-radius: 7px;

    font-size: 9px;
    font-weight: 800;
}

.temp-badge.hot {
    background: #fff0f0;
    color: #ef4141;
}

.temp-badge.cool {
    background: #e8f5ff;
    color: #2877bd;
}

.temp-badge small {
    opacity: 0.68;

    font-size: 7px;
}

.details {
    display: grid;

    grid-template-columns:
        repeat(2, 1fr);

    gap: 6px;

    margin-bottom: 11px;
}

.details div {
    padding: 8px;

    background: #f6f8fb;

    border-radius: 8px;
}

.details span {
    display: block;

    color: #98a2b1;

    font-size: 7px;
}

.details strong {
    color: #59667a;

    font-size: 9px;
}

.detail-button {
    display: flex;
    align-items: center;
    justify-content: space-between;

    width: 100%;

    padding: 9px 10px;

    background: #f1f4f8;
    color: #59677c;

    border: 0;
    border-radius: 8px;

    cursor: pointer;

    font-size: 9px;
    font-weight: 750;
}

.detail-button:hover {
    background: #5271df;
    color: white;
}
</style>