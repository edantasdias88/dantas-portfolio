type ReadyListener = () => void

let initialContentReady = false
const listeners = new Set<ReadyListener>()

export function markInitialContentReady() {
  if (initialContentReady) return
  initialContentReady = true
  listeners.forEach((listener) => listener())
  listeners.clear()
}

export function subscribeToInitialContentReady(listener: ReadyListener) {
  if (initialContentReady) {
    listener()
    return () => {}
  }

  listeners.add(listener)
  return () => listeners.delete(listener)
}

let initialLoaderExited = false
const exitListeners = new Set<ReadyListener>()

export function markInitialLoaderExited() {
  if (initialLoaderExited) return
  initialLoaderExited = true
  exitListeners.forEach((listener) => listener())
  exitListeners.clear()
}

export function subscribeToInitialLoaderExit(listener: ReadyListener) {
  if (initialLoaderExited) {
    listener()
    return () => {}
  }

  exitListeners.add(listener)
  return () => exitListeners.delete(listener)
}
