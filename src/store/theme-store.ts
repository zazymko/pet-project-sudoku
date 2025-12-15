import { defineStore } from 'pinia'
import { ref, computed, readonly, watch } from 'vue'
import type { ThemeState, UserPreferences } from '@/core/types'
import { getStorageItem, setStorageItem } from '@/utils/localStorage'
import { STORAGE_KEYS, THEMES } from '@/utils/constants'

export const useThemeStore = defineStore('theme', () => {
  // State
  const isDark = ref<boolean>(true) // Default to dark theme
  const primaryColor = ref<string>('#6366f1') // brand.DEFAULT
  const accentColor = ref<string>('#4338ca') // brand.dark

  // Computed
  const currentTheme = computed(() => isDark.value ? THEMES.DARK : THEMES.LIGHT)
  
  const themeState = computed<ThemeState>(() => ({
    isDark: isDark.value,
    primaryColor: primaryColor.value,
    accentColor: accentColor.value
  }))

  // Actions
  function toggleTheme() {
    isDark.value = !isDark.value
    applyTheme()
    savePreferences()
  }

  function setTheme(theme: 'light' | 'dark') {
    isDark.value = theme === 'dark'
    applyTheme()
    savePreferences()
  }

  function setPrimaryColor(color: string) {
    primaryColor.value = color
    applyTheme()
    savePreferences()
  }

  function setAccentColor(color: string) {
    accentColor.value = color
    applyTheme()
    savePreferences()
  }

  function applyTheme() {
    const html = document.documentElement
    
    if (isDark.value) {
      html.classList.add('dark')
    } else {
      html.classList.remove('dark')
    }
    
    // Apply custom colors as CSS variables
    html.style.setProperty('--color-primary', primaryColor.value)
    html.style.setProperty('--color-accent', accentColor.value)
  }

  function detectSystemTheme(): 'light' | 'dark' {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return 'dark' // Default fallback
  }

  function useSystemTheme() {
    const systemTheme = detectSystemTheme()
    setTheme(systemTheme)
    
    // Listen for system theme changes
    if (typeof window !== 'undefined' && window.matchMedia) {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      
      const handleChange = (e: MediaQueryListEvent) => {
        setTheme(e.matches ? 'dark' : 'light')
      }
      
      mediaQuery.addEventListener('change', handleChange)
      
      // Return cleanup function
      return () => {
        mediaQuery.removeEventListener('change', handleChange)
      }
    }
    
    return () => {} // No-op cleanup
  }

  function savePreferences() {
    const preferences = getStorageItem<UserPreferences>(STORAGE_KEYS.USER_PREFERENCES) || {
      theme: themeState.value,
      tutorial: {
        isActive: false,
        currentStep: 0,
        completedSteps: new Set(),
        version: '1.0.0',
        hasSeenWelcome: false
      },
      gameSettings: {
        showTimer: true,
        enableSounds: false,
        autoSave: true,
        enable3D: true
      }
    }
    
    preferences.theme = themeState.value
    setStorageItem(STORAGE_KEYS.USER_PREFERENCES, preferences)
  }

  function loadPreferences(): boolean {
    try {
      const preferences = getStorageItem<UserPreferences>(STORAGE_KEYS.USER_PREFERENCES)
      
      if (preferences?.theme) {
        isDark.value = preferences.theme.isDark
        primaryColor.value = preferences.theme.primaryColor
        accentColor.value = preferences.theme.accentColor
        applyTheme()
        return true
      }
      
      return false
    } catch (error) {
      console.warn('Failed to load theme preferences:', error)
      return false
    }
  }

  function resetToDefaults() {
    isDark.value = true
    primaryColor.value = '#6366f1'
    accentColor.value = '#4338ca'
    applyTheme()
    savePreferences()
  }

  // Theme presets
  const themePresets = {
    indigo: {
      primary: '#6366f1',
      accent: '#4338ca'
    },
    green: {
      primary: '#22c55e', // success.DEFAULT
      accent: '#16a34a'   // success.dark
    },
    teal: {
      primary: '#2dd4bf',
      accent: '#14b8a6'
    },
    rose: {
      primary: '#f43f5e',
      accent: '#e11d48'
    },
    orange: {
      primary: '#f97316',
      accent: '#ea580c'
    }
  }

  function applyPreset(presetName: keyof typeof themePresets) {
    const preset = themePresets[presetName]
    if (preset) {
      primaryColor.value = preset.primary
      accentColor.value = preset.accent
      applyTheme()
      savePreferences()
    }
  }

  // Initialize theme
  function initialize() {
    // Try to load saved preferences first
    if (!loadPreferences()) {
      // No saved preferences, detect system theme
      const systemTheme = detectSystemTheme()
      setTheme(systemTheme)
    }
  }

  // Watch for changes and apply theme
  watch([isDark, primaryColor, accentColor], () => {
    applyTheme()
  }, { immediate: true })

  return {
    // State
    isDark: readonly(isDark),
    primaryColor: readonly(primaryColor),
    accentColor: readonly(accentColor),
    
    // Computed
    currentTheme,
    themeState,
    
    // Actions
    toggleTheme,
    setTheme,
    setPrimaryColor,
    setAccentColor,
    applyTheme,
    detectSystemTheme,
    useSystemTheme,
    savePreferences,
    loadPreferences,
    resetToDefaults,
    applyPreset,
    initialize,
    
    // Constants
    themePresets: readonly(themePresets)
  }
})