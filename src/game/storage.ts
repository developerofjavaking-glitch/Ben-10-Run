const memoryStorage = new Map<string, string>();
const memoryOverrideKeys = new Set<string>();
const warningListeners = new Set<(message: string) => void>();
let warningEmitted = false;

const STORAGE_FALLBACK_MESSAGE =
  'Browser storage is restricted — progress will be kept for this session only.';

function notifyStorageFallback(): void {
  if (warningEmitted) return;
  warningEmitted = true;
  warningListeners.forEach((listener) => {
    try {
      listener(STORAGE_FALLBACK_MESSAGE);
    } catch {
      // ignore listener errors
    }
  });
}

export function onStorageFallback(listener: (message: string) => void): () => void {
  warningListeners.add(listener);
  if (warningEmitted) {
    listener(STORAGE_FALLBACK_MESSAGE);
  }
  return () => {
    warningListeners.delete(listener);
  };
}

export function hasStorageWarning(): boolean {
  return warningEmitted;
}

export function safeGetItem(key: string): string | null {
  if (memoryOverrideKeys.has(key)) {
    return memoryStorage.get(key) ?? null;
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const value = window.localStorage.getItem(key);
      if (value === null) {
        memoryStorage.delete(key);
      } else {
        memoryStorage.set(key, value);
      }
      return value;
    }
  } catch {
    notifyStorageFallback();
  }
  return memoryStorage.get(key) ?? null;
}

export function safeSetItem(key: string, value: string): boolean {
  memoryStorage.set(key, value);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      memoryOverrideKeys.delete(key);
      return true;
    }
  } catch {
    notifyStorageFallback();
  }
  memoryOverrideKeys.add(key);
  return false;
}

export function safeRemoveItem(key: string): boolean {
  memoryStorage.delete(key);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(key);
      memoryOverrideKeys.delete(key);
      return true;
    }
  } catch {
    notifyStorageFallback();
  }
  memoryOverrideKeys.add(key);
  return false;
}

export function syncExternalStorageEvent(
  key: string | null,
  newValue?: string | null
): void {
  if (key === null) {
    memoryStorage.clear();
    memoryOverrideKeys.clear();
    return;
  }
  memoryOverrideKeys.delete(key);
  if (newValue == null) {
    memoryStorage.delete(key);
  } else {
    memoryStorage.set(key, newValue);
  }
}

export function resetStorageFallbackForTests(): void {
  memoryStorage.clear();
  memoryOverrideKeys.clear();
  warningEmitted = false;
}
