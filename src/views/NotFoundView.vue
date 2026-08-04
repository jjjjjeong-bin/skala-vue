<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = () => {
    router.push('/weather')
}
</script>

<template>
    <div class="not-found">
        <div class="content">
            <strong>404</strong>

            <h1>
                페이지를 찾을 수 없습니다.
            </h1>

            <p>
                요청하신 주소가 존재하지 않거나
                이동된 페이지입니다.
            </p>

            <button @click="goHome">
                날씨 대시보드로 돌아가기
            </button>
        </div>
    </div>
</template>

<style scoped>
.not-found {
    display: flex;
    align-items: center;
    justify-content: center;

    min-height: calc(100vh - 64px);

    background: #f4f7fb;

    text-align: center;
}

.content>strong {
    color: #5271df;

    font-size: 90px;
    font-weight: 900;
}

h1 {
    margin: 5px 0 10px;

    color: #263249;
}

p {
    color: #929cab;
}

button {
    margin-top: 15px;

    padding: 12px 18px;

    background: #5271df;
    color: white;

    border: 0;
    border-radius: 10px;

    cursor: pointer;
}
</style>