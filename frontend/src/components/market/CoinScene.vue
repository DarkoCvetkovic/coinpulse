<script setup>
import BrandAvatar from './BrandAvatar.vue'
defineProps({ motion: Boolean })
</script>
<template>
  <div class="coin-scene" :class="{ moving: motion }" aria-hidden="true">
    <div class="orbit-ring"></div>
    <BrandAvatar :animated="motion" />
    <span class="floating-coin bitcoin">₿</span>
    <span class="floating-coin ethereum">Ξ</span>
    <span class="floating-coin dollar">$</span>
    <span class="scene-caption">A clearer view of crypto</span>
  </div>
</template>
<style scoped>
.coin-scene { position: relative; width: min(100%, 320px); height: 220px; margin: auto; display: grid; place-items: center; perspective: 700px; }
.coin-scene :deep(.brand-avatar) { width: 100px; height: 100px; filter: drop-shadow(0 12px 28px #0008); }
.orbit-ring { position: absolute; width: 240px; height: 110px; border: 1px solid #a9e7cf40; border-radius: 50%; transform: rotate(-24deg); }
.floating-coin { position: absolute; width: 56px; height: 56px; display: grid; place-items: center; border-radius: 50%; border: 3px double currentColor; font-size: 30px; box-shadow: 0 8px 24px #0005; }
.bitcoin { left: 12%; top: 20px; color: #ffd184; background: #49351d; }
.ethereum { right: 5%; top: 65px; color: #cbb6ff; background: #302445; }
.dollar { bottom: 28px; left: 25%; width: 40px; height: 40px; color: #a9e7cf; background: #17382c; font-size: 23px; }
.scene-caption { position: absolute; bottom: 0; color: #a7bdb5; font-size: 12px; letter-spacing: .08em; }
.moving .floating-coin { animation: float-coin 9s ease-in-out infinite; }
.moving .ethereum { animation-delay: -3s; }
.moving .dollar { animation-delay: -6s; }
@keyframes float-coin { 0%,100% { transform: translateY(0) rotateY(-15deg); } 50% { transform: translateY(-12px) rotateY(25deg); } }
@media (prefers-reduced-motion: reduce) { .moving .floating-coin { animation: none; } }
</style>
