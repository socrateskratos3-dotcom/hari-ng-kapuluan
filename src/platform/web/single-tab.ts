/**
 * Resolves true once this tab is the only one running the game, false if another tab holds it.
 * The lock is held until the tab closes. Browsers without Web Locks are allowed through.
 */
export function claimSingleTab(name = 'hari-ng-kapuluan'): Promise<boolean> {
  if (!('locks' in navigator)) return Promise.resolve(true);
  return new Promise((resolve) => {
    void navigator.locks.request(name, { ifAvailable: true }, (lock) => {
      resolve(lock !== null);
      return lock ? new Promise<never>(() => undefined) : undefined;
    }).catch(() => resolve(true));
  });
}
