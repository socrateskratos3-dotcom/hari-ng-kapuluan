/** Reports when the page is hidden/closed and when it is shown again. */
export function watchVisibility(on: { hide: () => void; show: () => void }): void {
  document.addEventListener('visibilitychange', () => (document.hidden ? on.hide() : on.show()));
  window.addEventListener('pagehide', on.hide);
}
/** Asks the browser not to evict the save under storage pressure; the answer does not change how the game runs. */
export function requestPersistentStorage(): void {
  void navigator.storage?.persist?.().catch(() => false);
}
