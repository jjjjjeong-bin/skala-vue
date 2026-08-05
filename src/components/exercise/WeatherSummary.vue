<script setup>
import { computed } from 'vue'

import { useConfigStore } from '../../stores/configStore'

const props = defineProps({
    cityCount: Number,

    averageTemp: Number,

    averageHumidity: Number,

    averageWind: String,

    hottestCity: Object,

    coolestCity: Object,

    weatherStatistics: Object,
})

const configStore = useConfigStore()

// ============================================================
// 온도 변환
// ============================================================

const convertTemperature = (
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

// ============================================================
// 평균 기온 표시
// ============================================================

const displayAverageTemp =
    computed(() => {
        if (
            configStore.unit ===
            'fahrenheit'
        ) {
            return (
                (props.averageTemp *
                    9) /
                5 +
                32
            ).toFixed(1)
        }

        return Number(
            props.averageTemp,
        ).toFixed(1)
    })
</script>

<template>
    <div class="summary-wrapper">
        <div class="section-title">
            <span class="section-number">
                02
            </span>

            <div>
                <h2>
                    오늘의 날씨 요약
                </h2>

                <p>
                    등록된
                    {{ cityCount }}개 도시의 데이터를 기준으로 계산합니다.
                </p>
            </div>
        </div>

        <div class="summary-grid">
            <!-- 평균 기온 -->
            <div class="summary-card">
                <span class="summary-icon">
                    🌡️
                </span>

                <div>
                    <p>
                        평균 기온
                    </p>

                    <strong>
                        {{ displayAverageTemp }}

                        <small>
                            {{
                                configStore.unitSymbol
                            }}
                        </small>
                    </strong>
                </div>
            </div>

            <!-- 가장 더운 지역 -->
            <div class="summary-card">
                <span class="summary-icon">
                    🔥
                </span>

                <div>
                    <p>
                        가장 더운 지역
                    </p>

                    <strong>
                        {{ hottestCity.name }}
                    </strong>

                    <small>
                        {{
                            convertTemperature(
                                hottestCity.temp
                            )
                        }}
                        {{
                            configStore.unitSymbol
                        }}
                    </small>
                </div>
            </div>

            <!-- 가장 선선한 지역 -->
            <div class="summary-card">
                <span class="summary-icon">
                    ❄️
                </span>

                <div>
                    <p>
                        가장 선선한 지역
                    </p>

                    <strong>
                        {{ coolestCity.name }}
                    </strong>

                    <small>
                        {{
                            convertTemperature(
                                coolestCity.temp
                            )
                        }}
                        {{
                            configStore.unitSymbol
                        }}
                    </small>
                </div>
            </div>

            <!-- 평균 습도 -->
            <div class="summary-card">
                <span class="summary-icon">
                    💧
                </span>

                <div>
                    <p>평균 습도</p>

                    <strong>
                        {{ averageHumidity }}%
                    </strong>
                </div>
            </div>

            <!-- 평균 풍속 -->
            <div class="summary-card">
                <span class="summary-icon">
                    💨
                </span>

                <div>
                    <p>
                        평균 풍속
                    </p>

                    <strong>
                        {{ averageWind }}

                        <small>
                            m/s
                        </small>
                    </strong>
                </div>
            </div>

            <!-- 날씨 분포 -->
            <div class="summary-card">
                <span class="summary-icon">
                    📊
                </span>

                <div>
                    <p>
                        날씨 분포
                    </p>

                    <div class="statistics">
                        <span>
                            ☀️ 맑음

                            <b>
                                {{
                                    weatherStatistics.sunny
                                }}
                            </b>
                        </span>

                        <span>
                            🌧️ 비

                            <b>
                                {{
                                    weatherStatistics.rainy
                                }}
                            </b>
                        </span>

                        <span>
                            ☁️ 구름

                            <b>
                                {{
                                    weatherStatistics.cloudy
                                }}
                            </b>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.summary-wrapper {
    height: 100%;

    padding: 26px;

    box-sizing: border-box;
}

.section-title {
    display: flex;

    gap: 12px;
}

.section-number {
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

.section-title h2 {
    margin: 0;

    color: #263249;

    font-size: 19px;
}

.section-title p {
    margin: 5px 0 0;

    color: #96a0b1;

    font-size: 12px;
}

.summary-grid {
    display: grid;

    grid-template-columns:
        repeat(3,
            minmax(0, 1fr));

    gap: 11px;

    margin-top: 24px;
}

.summary-card {
    display: flex;
    align-items: center;

    gap: 12px;

    padding: 16px;

    background: #f8fafd;

    border:
        1px solid #e8edf3;

    border-radius: 13px;
}

.summary-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 41px;
    height: 41px;

    flex-shrink: 0;

    background: #edf3ff;

    border-radius: 11px;
}

.summary-card p {
    margin: 0 0 4px;

    color: #929cab;

    font-size: 9px;
}

.summary-card strong {
    display: block;

    color: #28344a;

    font-size: 16px;
}

.summary-card small {
    color: #7d899b;

    font-size: 9px;
}

.statistics {
    display: flex;
    flex-wrap: wrap;

    gap: 4px;

    font-size: 8px;
}

.statistics span {
    padding: 4px;

    background: #f0f3f7;

    border-radius: 5px;
}

@media (max-width: 1350px) {
    .summary-grid {
        grid-template-columns:
            repeat(2, 1fr);
    }
}

@media (max-width: 680px) {
    .summary-grid {
        grid-template-columns:
            1fr;
    }
}
</style>