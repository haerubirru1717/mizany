import type { SkyPhase } from './skyTheme'

export type AppearanceMode = 'sky' | 'system' | 'light' | 'dark'

export const APPEARANCE_STORAGE_KEY = 'mizany_appearance_v1'

export const DARK_SKY_PHASES: ReadonlySet<SkyPhase> = new Set(['subuh', 'maghrib', 'malam'])

export const APPEARANCE_OPTIONS: { value: AppearanceMode; label: string; desc: string }[] = [
  { value: 'sky', label: 'Langit', desc: 'Gelap otomatis saat Maghrib, Malam & Subuh' },
  { value: 'system', label: 'Sistem', desc: 'Mengikuti pengaturan perangkat' },
  { value: 'light', label: 'Terang', desc: 'Selalu gunakan tampilan terang' },
  { value: 'dark', label: 'Gelap', desc: 'Selalu gunakan tampilan gelap yang tenang' },
]

export function loadAppearanceMode(): AppearanceMode {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY)
    if (raw === 'sky' || raw === 'system' || raw === 'light' || raw === 'dark') {
      return raw
    }
  } catch {}
  return 'sky'
}

export function saveAppearanceMode(mode: AppearanceMode): void {
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, mode)
  } catch {}
}

export function resolveIsDarkMode(
  mode: AppearanceMode,
  activeSkyId: SkyPhase | 'classic',
  systemPrefersDark: boolean
): boolean {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  if (mode === 'system') return systemPrefersDark
  // mode === 'sky': follow night/dawn sky phases; fall back to system when Biru Klasik is active
  if (activeSkyId === 'classic') return systemPrefersDark
  return DARK_SKY_PHASES.has(activeSkyId)
}

export function getAppearanceSubtitle(mode: AppearanceMode, isDark: boolean): string {
  const activeLabel = isDark ? 'Gelap aktif' : 'Terang aktif'
  if (mode === 'sky') return `Ikuti langit · ${activeLabel}`
  if (mode === 'system') return `Ikuti perangkat · ${activeLabel}`
  if (mode === 'dark') return 'Selalu gelap'
  return 'Selalu terang'
}
