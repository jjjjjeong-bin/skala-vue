<script setup>
defineProps({
    searchQuery: {
        type: String,
        required: true,
    },

    selectedStatus: {
        type: String,
        required: true,
    },

    sortOption: {
        type: String,
        required: true,
    },

    showFavoritesOnly: {
        type: Boolean,
        required: true,
    },

    resultCount: {
        type: Number,
        required: true,
    },
})

const emit = defineEmits([
    'update:searchQuery',
    'update:selectedStatus',
    'update:sortOption',
    'search',
    'reset',
    'toggle-favorites',
])
</script>

<template>
    <div class="search-content">
        <div class="section-title">
            <span class="section-number">
                01
            </span>

            <div>
                <h2>도시 검색 & 필터</h2>

                <p>
                    도시 이름, 날씨 상태, 온도 기준으로 원하는 지역을 찾아보세요.
                </p>
            </div>
        </div>

        <div class="search-row">
            <div class="search-input">
                <span>🔍</span>

                <input type="text" :value="searchQuery" placeholder="도시 이름을 입력하세요. 예) 서울, 제주도" @input="
                    emit(
                        'update:searchQuery',
                        $event.target.value
                    )
                    " @keyup.enter="
                        emit('search')
                        " />
            </div>

            <button class="search-button" @click="emit('search')">
                검색
            </button>

            <button class="reset-button" @click="emit('reset')">
                ↻ 초기화
            </button>
        </div>

        <div class="current-search">
            <div>
                <span>현재 검색</span>

                <strong>
                    {{
                        searchQuery ||
                        '전체 도시'
                    }}
                </strong>
            </div>

            <span class="result-count">
                {{ resultCount }}개 결과
            </span>
        </div>

        <div class="filter-row">
            <div>
                <span class="filter-label">
                    날씨 상태
                </span>

                <div class="filter-buttons">
                    <button v-for="status in [
                        '전체',
                        '맑음',
                        '비',
                        '구름',
                    ]" :key="status" class="filter-button" :class="{
                        active:
                            selectedStatus ===
                            status,
                    }" @click="
                            emit(
                                'update:selectedStatus',
                                status
                            )
                            ">
                        <span v-if="status === '전체'">
                            🌏
                        </span>

                        <span v-else-if="status === '맑음'">
                            ☀️
                        </span>

                        <span v-else-if="status === '비'">
                            🌧️
                        </span>

                        <span v-else>
                            ☁️
                        </span>

                        {{ status }}
                    </button>
                </div>
            </div>

            <div class="right-filters">
                <div>
                    <span class="filter-label">
                        즐겨찾기
                    </span>

                    <button class="favorite-filter-button" :class="{
                        active:
                            showFavoritesOnly,
                    }" @click="
                        emit(
                            'toggle-favorites'
                        )
                        ">
                        {{
                            showFavoritesOnly
                                ? '★'
                                : '☆'
                        }}
                        즐겨찾기만
                    </button>
                </div>

                <div class="sort-filter">
                    <label>
                        정렬 기준
                    </label>

                    <select :value="sortOption" @change="
                        emit(
                            'update:sortOption',
                            $event.target.value
                        )
                        ">
                        <option value="default">
                            기본 순서
                        </option>

                        <option value="high">
                            기온 높은 순
                        </option>

                        <option value="low">
                            기온 낮은 순
                        </option>

                        <option value="name">
                            도시 이름순
                        </option>
                    </select>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.search-content {
    display: flex;
    flex-direction: column;

    height: 100%;

    padding: 26px;
}

.section-title {
    display: flex;
    align-items: flex-start;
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

.section-title h2 {
    margin: 0;

    color: #263249;

    font-size: 19px;
    font-weight: 800;
}

.section-title p {
    margin: 5px 0 0;

    color: #96a0b1;

    font-size: 12px;
}

.search-row {
    display: grid;

    grid-template-columns:
        minmax(0, 1fr) 78px 96px;

    gap: 9px;

    margin-top: 24px;
}

.search-input {
    position: relative;
}

.search-input span {
    position: absolute;

    top: 50%;
    left: 15px;

    transform: translateY(-50%);
}

.search-input input {
    width: 100%;
    height: 46px;

    padding: 0 15px 0 44px;

    background: #f8fafc;

    border: 1px solid #dce3eb;
    border-radius: 11px;

    outline: none;

    box-sizing: border-box;
}

.search-button,
.reset-button {
    height: 46px;

    border-radius: 11px;

    cursor: pointer;
}

.search-button {
    background: #5271df;
    color: white;

    border: 1px solid #5271df;
}

.reset-button {
    background: white;
    color: #697589;

    border: 1px solid #dce3eb;
}

.current-search {
    display: flex;
    align-items: center;
    justify-content: space-between;

    margin-top: 10px;

    color: #929cac;

    font-size: 10px;
}

.current-search div {
    display: flex;
    align-items: center;

    gap: 8px;
}

.current-search strong {
    padding: 4px 9px;

    background: #f0f3f8;
    color: #5e6b80;

    border-radius: 6px;
}

.filter-row {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;

    gap: 20px;

    margin-top: auto;
    padding-top: 20px;

    border-top: 1px solid #edf0f4;
}

.filter-label,
.sort-filter label {
    display: block;

    margin-bottom: 8px;

    color: #828d9e;

    font-size: 10px;
    font-weight: 750;
}

.filter-buttons {
    display: flex;
    flex-wrap: wrap;

    gap: 7px;
}

.filter-button,
.favorite-filter-button {
    height: 37px;

    padding: 0 11px;

    background: #f7f9fc;
    color: #68758a;

    border: 1px solid #dfe5ec;
    border-radius: 9px;

    cursor: pointer;
}

.filter-button.active {
    background: #edf2ff;
    color: #4564d6;

    border-color: #b9c6f5;
}

.favorite-filter-button.active {
    background: #fff4d9;
    color: #d58a00;

    border-color: #edc76b;
}

.right-filters {
    display: flex;
    align-items: flex-end;

    gap: 9px;
}

.sort-filter select {
    width: 145px;
    height: 37px;

    padding: 0 10px;

    border: 1px solid #dce3eb;
    border-radius: 9px;
}

@media (max-width: 680px) {
    .search-row {
        grid-template-columns: 1fr 1fr;
    }

    .search-input {
        grid-column: 1 / -1;
    }

    .filter-row {
        flex-direction: column;
        align-items: stretch;
    }

    .right-filters {
        flex-direction: column;
        align-items: stretch;
    }

    .sort-filter select,
    .favorite-filter-button {
        width: 100%;
    }
}
</style>