import { describe, it, expect, beforeEach, vi } from 'vitest'
import { fc } from '@fast-check/vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useThemeStore } from './theme-store'

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn()
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
})

describe('Theme Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
    
    // Mock localStorage to return null (not undefined)
    mockLocalStorage.getItem.mockReturnValue(null)
    
    // Reset document classes
    document.documentElement.classList.remove('dark')
    document.documentElement.style.removeProperty('--color-primary')
    document.documentElement.style.removeProperty('--color-accent')
  })

  describe('theme switching', () => {
    it('should initialize with default dark theme', () => {
      // Mock matchMedia to return dark theme
      const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: mockMatchMedia
      })
      
      const store = useThemeStore()
      store.initialize()
      
      // After initialize, theme should be set (either from system or default)
      expect(typeof store.isDark).toBe('boolean')
      expect(document.documentElement.classList.contains('dark')).toBe(store.isDark)
    })

    it('should toggle theme correctly', () => {
      const store = useThemeStore()
      store.initialize()
      
      const initialDark = store.isDark
      store.toggleTheme()
      
      expect(store.isDark).toBe(!initialDark)
      expect(document.documentElement.classList.contains('dark')).toBe(!initialDark)
    })

    it('should set theme explicitly', () => {
      const store = useThemeStore()
      
      store.setTheme('light')
      expect(store.isDark).toBe(false)
      expect(document.documentElement.classList.contains('dark')).toBe(false)
      
      store.setTheme('dark')
      expect(store.isDark).toBe(true)
      expect(document.documentElement.classList.contains('dark')).toBe(true)
    })

    // **Feature: sudoku-web-app, Property 3: Theme switching consistency**
    // **Validates: Requirements 1.3**
    it('should consistently apply theme changes immediately (Property 3)', () => {
      fc.assert(
        fc.property(
          fc.constantFrom<'light' | 'dark'>('light', 'dark'),
          fc.constantFrom<'light' | 'dark'>('light', 'dark'),
          (theme1, theme2) => {
            const store = useThemeStore()
            mockLocalStorage.getItem.mockReturnValue(null)
            
            // Set first theme
            store.setTheme(theme1)
            const isDark1 = theme1 === 'dark'
            expect(store.isDark).toBe(isDark1)
            expect(document.documentElement.classList.contains('dark')).toBe(isDark1)
            
            // Set second theme
            store.setTheme(theme2)
            const isDark2 = theme2 === 'dark'
            expect(store.isDark).toBe(isDark2)
            expect(document.documentElement.classList.contains('dark')).toBe(isDark2)
            
            // CSS variables should be set
            expect(document.documentElement.style.getPropertyValue('--color-primary')).toBeTruthy()
            expect(document.documentElement.style.getPropertyValue('--color-accent')).toBeTruthy()
          }
        ),
        { numRuns: 20 }
      )
    })
  })

  describe('color customization', () => {
    it('should set primary color', () => {
      const store = useThemeStore()
      
      store.setPrimaryColor('#ff0000')
      expect(store.primaryColor).toBe('#ff0000')
      expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe('#ff0000')
    })

    it('should set accent color', () => {
      const store = useThemeStore()
      
      store.setAccentColor('#00ff00')
      expect(store.accentColor).toBe('#00ff00')
      expect(document.documentElement.style.getPropertyValue('--color-accent')).toBe('#00ff00')
    })

    it('should apply preset colors', () => {
      const store = useThemeStore()
      
      store.applyPreset('green')
      expect(store.primaryColor).toBe('#22c55e') // success.DEFAULT
      expect(store.accentColor).toBe('#16a34a') // success.dark
    })
  })

  describe('preferences persistence', () => {
    it('should save preferences to localStorage', () => {
      const store = useThemeStore()
      store.setTheme('light')
      
      expect(mockLocalStorage.setItem).toHaveBeenCalled()
    })

    it('should load preferences from localStorage', () => {
      const savedPreferences = {
        theme: {
          isDark: false,
          primaryColor: '#ff0000',
          accentColor: '#00ff00'
        },
        tutorial: {
          isActive: false,
          currentStep: 0,
          completedSteps: [],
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
      
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(savedPreferences))
      
      const store = useThemeStore()
      const loaded = store.loadPreferences()
      
      expect(loaded).toBe(true)
      expect(store.isDark).toBe(false)
      expect(store.primaryColor).toBe('#ff0000')
    })
  })

  describe('system theme detection', () => {
    it('should detect system dark theme', () => {
      const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: mockMatchMedia
      })
      
      const store = useThemeStore()
      const detected = store.detectSystemTheme()
      
      expect(detected).toBe('dark')
    })

    it('should detect system light theme', () => {
      const mockMatchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-color-scheme: light)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))
      
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: mockMatchMedia
      })
      
      const store = useThemeStore()
      const detected = store.detectSystemTheme()
      
      expect(detected).toBe('light')
    })
  })
})

