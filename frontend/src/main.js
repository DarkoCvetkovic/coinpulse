import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/styles/main.css'

import { migrateStorage } from './utils/migrateStorage'

try {
  migrateStorage(localStorage, ['.auth', '-costs', '-last-visit', '-motion', '-observations', '-provider-quotes-v1', '-stars', '-units'])
  migrateStorage(sessionStorage, ['.auth'])
} catch {
  // Storage may be disabled or full. Leave unmigrated values for the next visit.
}

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')
