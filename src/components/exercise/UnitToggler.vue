<script setup>
import { useConfigStore } from '../../stores/configStore'

const configStore = useConfigStore()
</script>

<template>
    <div class="unit-toggler">
        <span class="unit-text">
            날씨단위:
            <strong>
                {{ configStore.unitName }}
                ({{ configStore.unitSymbol }})
            </strong>
        </span>

        <button class="unit-button" @click="configStore.toggleUnit">
            단위변경
        </button>
    </div>
</template>

<style scoped>
.unit-toggler {
    display: flex;
    align-items: center;
    gap: 10px;

    margin-left: 18px;
}

.unit-text {
    color: #7f8a9d;

    font-size: 12px;

    white-space: nowrap;
}

.unit-text strong {
    color: #59677c;

    font-weight: 750;
}

.unit-button {
    min-height: 38px;

    padding: 0 13px;

    background: #5271df;
    color: white;

    border: 0;
    border-radius: 10px;

    cursor: pointer;

    font-size: 11px;
    font-weight: 750;

    white-space: nowrap;

    transition: 0.2s;
}

.unit-button:hover {
    background: #405dcc;

    transform: translateY(-1px);
}

@media (max-width: 680px) {
    .unit-toggler {
        width: 100%;

        margin: 8px 0 0;

        justify-content: flex-end;
    }

    .unit-text {
        font-size: 10px;
    }
}
</style>