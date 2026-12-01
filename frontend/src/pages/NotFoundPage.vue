<script setup>
import { useAuthStore } from '../stores/auth'
const auth = useAuthStore()
</script>
<template>
  <div class="container not-found" data-testid="not-found-page">
    <h1>404</h1>
    <p class="text-muted">This page does not exist.</p>
    <RouterLink :to="auth.isAuthenticated ? '/dashboard' : '/'" data-testid="not-found-home-link">
      {{auth.isAuthenticated ? 'Back to dashboard' : 'Back to public markets'}}
    </RouterLink>
  </div>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 80px 0;
}

.not-found h1 {
  font-size: 56px;
}
</style>
