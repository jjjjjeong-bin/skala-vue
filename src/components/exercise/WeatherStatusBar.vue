<script setup>
defineProps({
    selectedCityInfo: String,
    cityCount: Number,
    favoriteCount: Number,
    temperatureSymbol: String,
})
</script>

<template>
    <footer class="status-bar">
        <div>
            <span class="status-dot"></span>

            {{ selectedCityInfo }}
        </div>

        <div class="status-stats">
            <span>
                📍 {{ cityCount }}개 지역
            </span>

            <span>
                ★ {{ favoriteCount }}개 즐겨찾기
            </span>

            <span>
                🌡️ {{ temperatureSymbol }}
            </span>
        </div>
    </footer>
</template>

<style scoped>
.status-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;

    gap: 20px;

    margin-top: 20px;

    min-height: 70px;

    padding: 18px 24px;

    background: white;
    color: #59677c;

    border: 1px solid #dce3eb;
    border-radius: 16px;

    font-size: 14px;
    font-weight: 600;

    box-shadow:
        0 10px 30px rgba(43, 58, 82, 0.06);
}

.status-bar>div {
    display: flex;
    align-items: center;

    gap: 14px;
}

.status-dot {
    width: 10px;
    height: 10px;

    background: #40c567;

    border-radius: 50%;

    box-shadow:
        0 0 0 4px rgba(64, 197, 103, 0.12);
}

@media (max-width: 680px) {
    .status-stats {
        display: none !important;
    }
}
</style>