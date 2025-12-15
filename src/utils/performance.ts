/**
 * Debounces a function call
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

/**
 * Throttles a function call
 * @param func - Function to throttle
 * @param limit - Time limit in milliseconds
 * @returns Throttled function
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * Measures execution time of a function
 * @param func - Function to measure
 * @param label - Label for the measurement
 * @returns Result of the function
 */
export function measureTime<T>(func: () => T, label: string): T {
  const start = performance.now()
  const result = func()
  const end = performance.now()
  
  console.log(`${label}: ${end - start}ms`)
  return result
}

/**
 * Creates a simple performance monitor
 * @param name - Name of the monitor
 * @returns Monitor object with start/end methods
 */
export function createPerformanceMonitor(name: string) {
  let startTime: number
  
  return {
    start() {
      startTime = performance.now()
    },
    
    end() {
      const endTime = performance.now()
      const duration = endTime - startTime
      console.log(`${name}: ${duration.toFixed(2)}ms`)
      return duration
    }
  }
}

/**
 * Checks if the device has good performance capabilities
 * @returns Performance level: 'high', 'medium', or 'low'
 */
export function detectPerformanceLevel(): 'high' | 'medium' | 'low' {
  // Check hardware concurrency (CPU cores)
  const cores = navigator.hardwareConcurrency || 1
  
  // Check memory (if available)
  const memory = (navigator as any).deviceMemory || 4
  
  // Check if WebGL is available
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
  const hasWebGL = !!gl
  
  // Simple performance test
  const start = performance.now()
  let sum = 0
  for (let i = 0; i < 100000; i++) {
    sum += Math.random()
  }
  const computeTime = performance.now() - start
  
  // Determine performance level
  if (cores >= 4 && memory >= 4 && hasWebGL && computeTime < 10) {
    return 'high'
  } else if (cores >= 2 && memory >= 2 && computeTime < 20) {
    return 'medium'
  } else {
    return 'low'
  }
}

/**
 * Checks if the device is mobile
 * @returns true if mobile device
 */
export function isMobileDevice(): boolean {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  )
}

/**
 * Gets viewport dimensions
 * @returns Object with width and height
 */
export function getViewportSize(): { width: number; height: number } {
  return {
    width: window.innerWidth,
    height: window.innerHeight
  }
}

/**
 * Checks if the device supports touch
 * @returns true if touch is supported
 */
export function isTouchDevice(): boolean {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0
}

/**
 * Requests animation frame with fallback
 * @param callback - Function to call on next frame
 * @returns Request ID
 */
export function requestAnimationFrame(callback: FrameRequestCallback): number {
  return window.requestAnimationFrame || 
         window.webkitRequestAnimationFrame ||
         ((cb: FrameRequestCallback) => setTimeout(cb, 16))
}

/**
 * Cancels animation frame with fallback
 * @param id - Request ID to cancel
 */
export function cancelAnimationFrame(id: number): void {
  const cancel = window.cancelAnimationFrame || 
                window.webkitCancelAnimationFrame ||
                clearTimeout
  
  cancel(id)
}