/**
 * Safely gets an item from localStorage
 * @param key - The storage key
 * @returns The parsed value or null if not found/invalid
 */
export function getStorageItem<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(key)
    if (item === null) return null
    return JSON.parse(item) as T
  } catch (error) {
    console.warn(`Failed to get item from localStorage: ${key}`, error)
    return null
  }
}

/**
 * Safely sets an item in localStorage
 * @param key - The storage key
 * @param value - The value to store
 * @returns true if successful, false otherwise
 */
export function setStorageItem<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (error) {
    console.warn(`Failed to set item in localStorage: ${key}`, error)
    return false
  }
}

/**
 * Safely removes an item from localStorage
 * @param key - The storage key
 * @returns true if successful, false otherwise
 */
export function removeStorageItem(key: string): boolean {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.warn(`Failed to remove item from localStorage: ${key}`, error)
    return false
  }
}

/**
 * Safely clears all items from localStorage
 * @returns true if successful, false otherwise
 */
export function clearStorage(): boolean {
  try {
    localStorage.clear()
    return true
  } catch (error) {
    console.warn('Failed to clear localStorage', error)
    return false
  }
}

/**
 * Checks if localStorage is available
 * @returns true if localStorage is available
 */
export function isStorageAvailable(): boolean {
  try {
    const test = '__storage_test__'
    localStorage.setItem(test, test)
    localStorage.removeItem(test)
    return true
  } catch {
    return false
  }
}

/**
 * Gets the size of localStorage in bytes (approximate)
 * @returns Size in bytes
 */
export function getStorageSize(): number {
  let total = 0
  
  try {
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        const value = localStorage.getItem(key)
        if (value) {
          total += key.length + value.length
        }
      }
    }
  } catch (error) {
    console.warn('Failed to calculate localStorage size', error)
  }
  
  return total
}

/**
 * Migrates data from old storage format to new format
 * @param migrations - Object mapping old keys to new keys
 */
export function migrateStorage(migrations: Record<string, string>): void {
  try {
    for (const [oldKey, newKey] of Object.entries(migrations)) {
      const oldValue = localStorage.getItem(oldKey)
      if (oldValue !== null) {
        localStorage.setItem(newKey, oldValue)
        localStorage.removeItem(oldKey)
      }
    }
  } catch (error) {
    console.warn('Failed to migrate localStorage', error)
  }
}