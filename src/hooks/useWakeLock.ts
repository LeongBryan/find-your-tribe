import { useEffect } from 'react'

// Minimal typing for the Screen Wake Lock API, which is not in every lib.dom.
interface WakeLockSentinelLike {
  released: boolean
  release: () => Promise<void>
}
interface WakeLockLike {
  request: (type: 'screen') => Promise<WakeLockSentinelLike>
}

/**
 * Attempt to keep the screen awake while `active` is true.
 * Fails silently on browsers without the Screen Wake Lock API and re-acquires
 * the lock when the tab becomes visible again (locks drop on tab switch).
 */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active) return

    const nav = navigator as Navigator & { wakeLock?: WakeLockLike }
    if (!nav.wakeLock) return

    let sentinel: WakeLockSentinelLike | null = null
    let cancelled = false

    const acquire = async () => {
      try {
        const lock = await nav.wakeLock!.request('screen')
        if (cancelled) {
          void lock.release()
          return
        }
        sentinel = lock
      } catch {
        // Denied or unsupported — degrade gracefully, no user-facing error.
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && (!sentinel || sentinel.released)) {
        void acquire()
      }
    }

    void acquire()
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', handleVisibility)
      if (sentinel && !sentinel.released) void sentinel.release()
    }
  }, [active])
}
