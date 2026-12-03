export const storage = {
  get(key: string): string | null {
    try {
      return globalThis.localStorage?.getItem(key) ?? null;
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      globalThis.localStorage?.setItem(key, value);
    } catch {
      // Storage can be unavailable in private mode. The app still works in-memory.
    }
  },
  remove(key: string) {
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
      // Ignore storage failures.
    }
  },
};

export const ACTIVE_WALLET_KEY = 'uangku.activeWallet';
export const HIDE_BALANCE_KEY = 'uangku.hideBalance';
