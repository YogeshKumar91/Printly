const STORAGE_KEYS = {
  orders: 'printly-orders',
  notifications: 'printly-notifications',
  profile: 'printly-profile'
};

export function readStoredValue(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredValue(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // The app remains usable when a browser blocks local storage.
  }
}

export function removeStoredValue(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // No action is needed when storage is unavailable.
  }
}

export { STORAGE_KEYS };
