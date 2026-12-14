export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'swimcontrol_theme_v1';

export function normalizeThemeMode(value: unknown): ThemeMode {
  return value === 'light' ? 'light' : 'dark';
}

export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function loadStoredThemeMode(): ThemeMode {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return normalizeThemeMode(window.localStorage.getItem(THEME_STORAGE_KEY));
    }
  } catch {
    // Ignore storage access errors in restricted frames
  }
  return 'dark';
}

export function saveThemeMode(theme: ThemeMode): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;
}
