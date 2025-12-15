import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './styles/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)

// Mount app
const appInstance = app.mount('#app')

// Initialize stores after mounting
import { useThemeStore, useGameStore, useTutorialStore } from './store'

// Initialize theme first (affects UI immediately)
const themeStore = useThemeStore()
themeStore.initialize()

// Initialize game store
const gameStore = useGameStore()
gameStore.initialize()

// Initialize tutorial store
const tutorialStore = useTutorialStore()
tutorialStore.initialize()

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  gameStore.cleanup()
})