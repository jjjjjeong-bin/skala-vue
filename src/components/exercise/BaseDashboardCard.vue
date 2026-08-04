<template>
    <article class="panel">
        <slot />
    </article>
</template>

<style scoped>
.panel {
    background: rgba(255, 255, 255, 0.94);

    border: 1px solid #e0e6ee;
    border-radius: 20px;

    box-shadow:
        0 14px 40px rgba(40, 55, 80, 0.055);
}
</style>