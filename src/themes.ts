// Two themes plus Auto, in the spirit of Grok CLI's GrokNight and GrokDay.
// The colors live in styles.css under [data-theme="dark"] and [data-theme="light"].

export const themes = [
  { id: 'dark', name: 'Dark', note: 'default', swatch: ['#000000', '#f5f5f5', '#8a8a8a'] },
  { id: 'light', name: 'Light', note: 'bright', swatch: ['#ffffff', '#0a0a0a', '#8a8a8a'] },
  { id: 'auto', name: 'Auto', note: 'follows your system', swatch: ['#000000', '#ffffff', '#8a8a8a'] },
] as const

export type ThemeId = (typeof themes)[number]['id']

// Renamed from 'jc-theme' so a light or auto choice saved on the old site no longer
// overrides the dark default. index.html and chat/index.html read the same key.
export const THEME_KEY = 'jc-theme-v2'
export const DEFAULT_THEME: ThemeId = 'dark'

export function readSavedTheme(): ThemeId {
  try {
    const v = localStorage.getItem(THEME_KEY)
    if (v && themes.some((t) => t.id === v)) return v as ThemeId
  } catch {
    /* storage blocked: use the default */
  }
  return DEFAULT_THEME
}

export function resolveTheme(id: ThemeId): Exclude<ThemeId, 'auto'> {
  if (id !== 'auto') return id
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function applyTheme(id: ThemeId) {
  document.documentElement.dataset.theme = resolveTheme(id)
  try {
    localStorage.setItem(THEME_KEY, id)
  } catch {
    /* storage blocked: the choice lasts until reload */
  }
}
