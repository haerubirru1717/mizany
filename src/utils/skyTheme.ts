import { getClockInTimezone, toSeconds, type PrayerTimingsRaw } from '../services/prayerService'

export type SkyPhase = 'subuh' | 'pagi' | 'siang' | 'sore' | 'maghrib' | 'malam'
export type SkyThemeMode = 'auto' | 'classic'
export type BirdAtmosphere = 'none' | 'dawn' | 'morning' | 'afternoon' | 'dusk'
export type StarAtmosphere = 'none' | 'fading' | 'night'

export interface SkyThemePreference {
  mode: SkyThemeMode
  previewPhase: SkyPhase | null
}

export interface SkyThemeSpec {
  id: SkyPhase | 'classic'
  label: string
  shortLabel: string
  description: string
  gradient: string
  swatchGradient: string
  horizonGlow: string
  shadow: string
  mosqueWindowFill: string
  mosqueOpacityClass: string
  secondaryTextColor: string
  accentTextColor: string
  birds: BirdAtmosphere
  stars: StarAtmosphere
  crescent: boolean
  clouds: boolean
}

export const SKY_THEME_STORAGE_KEY = 'mizany_sky_theme_v1'

export const DEFAULT_SKY_THEME_PREF: SkyThemePreference = {
  mode: 'auto',
  previewPhase: null,
}

export const SKY_PHASE_ORDER: readonly SkyPhase[] = [
  'subuh',
  'pagi',
  'siang',
  'sore',
  'maghrib',
  'malam',
]

export const SKY_THEMES: Record<SkyPhase | 'classic', SkyThemeSpec> = {
  classic: {
    id: 'classic',
    label: 'Biru Klasik',
    shortLabel: 'Klasik',
    description: 'Biru khas Mizany sepanjang hari',
    gradient: 'linear-gradient(180deg, #1557B0 0%, #1A73E8 100%)',
    swatchGradient: 'linear-gradient(135deg, #1557B0, #4285F4)',
    horizonGlow: 'none',
    shadow: '0 8px 24px rgba(26, 115, 232, 0.20)',
    mosqueWindowFill: '#1557B0',
    mosqueOpacityClass: 'opacity-30',
    secondaryTextColor: '#E8F0FE',
    accentTextColor: '#81C995',
    birds: 'none',
    stars: 'none',
    crescent: false,
    clouds: false,
  },
  subuh: {
    id: 'subuh',
    label: 'Fajar · Subuh',
    shortLabel: 'Subuh',
    description: 'Langit fajar lembut dengan burung pagi pertama',
    gradient: 'linear-gradient(180deg, #102057 0%, #1B398E 60%, #31489A 100%)',
    swatchGradient: 'linear-gradient(135deg, #102057, #3B4FA8, #8B6DA8)',
    horizonGlow:
      'radial-gradient(ellipse 88% 54% at 50% 100%, rgba(216, 160, 224, 0.30), rgba(251, 191, 160, 0.14) 48%, transparent 76%)',
    shadow: '0 10px 28px rgba(16, 32, 87, 0.28)',
    mosqueWindowFill: '#15286B',
    mosqueOpacityClass: 'opacity-30',
    secondaryTextColor: '#DBEAFE',
    accentTextColor: '#5EEAD4',
    birds: 'dawn',
    stars: 'fading',
    crescent: false,
    clouds: false,
  },
  pagi: {
    id: 'pagi',
    label: 'Pagi · Dhuha',
    shortLabel: 'Pagi',
    description: 'Biru pagi cerah dengan kawanan burung melintas',
    gradient: 'linear-gradient(180deg, #173CB2 0%, #1350C0 60%, #155CC9 100%)',
    swatchGradient: 'linear-gradient(135deg, #173CB2, #1D6AD6)',
    horizonGlow:
      'radial-gradient(ellipse 75% 48% at 76% 96%, rgba(254, 240, 180, 0.20), transparent 70%)',
    shadow: '0 10px 28px rgba(21, 92, 201, 0.24)',
    mosqueWindowFill: '#143A9E',
    mosqueOpacityClass: 'opacity-30',
    secondaryTextColor: '#DBEAFE',
    accentTextColor: '#5EEAD4',
    birds: 'morning',
    stars: 'none',
    crescent: false,
    clouds: true,
  },
  siang: {
    id: 'siang',
    label: 'Siang · Dzuhur',
    shortLabel: 'Siang',
    description: 'Biru langit jernih dan tenang',
    gradient: 'linear-gradient(180deg, #1941B5 0%, #0F50BD 100%)',
    swatchGradient: 'linear-gradient(135deg, #1941B5, #0F50BD)',
    horizonGlow:
      'radial-gradient(ellipse 80% 44% at 50% 100%, rgba(147, 197, 253, 0.16), transparent 72%)',
    shadow: '0 10px 28px rgba(25, 65, 181, 0.22)',
    mosqueWindowFill: '#1941B5',
    mosqueOpacityClass: 'opacity-30',
    secondaryTextColor: '#DBEAFE',
    accentTextColor: '#5EEAD4',
    birds: 'none',
    stars: 'none',
    crescent: false,
    clouds: true,
  },
  sore: {
    id: 'sore',
    label: 'Sore · Ashar',
    shortLabel: 'Sore',
    description: 'Semburat emas sore dengan burung pulang ke sarang',
    gradient: 'linear-gradient(180deg, #17338C 0%, #26489A 55%, #4A528B 100%)',
    swatchGradient: 'linear-gradient(135deg, #17338C, #4A528B, #E09145)',
    horizonGlow:
      'radial-gradient(ellipse 92% 58% at 50% 100%, rgba(251, 176, 82, 0.42), rgba(245, 158, 11, 0.18) 52%, transparent 80%)',
    shadow: '0 10px 28px rgba(23, 51, 140, 0.26)',
    mosqueWindowFill: '#1F3478',
    mosqueOpacityClass: 'opacity-32',
    secondaryTextColor: '#E0ECFF',
    accentTextColor: '#FDE68A',
    birds: 'afternoon',
    stars: 'none',
    crescent: false,
    clouds: true,
  },
  maghrib: {
    id: 'maghrib',
    label: 'Senja · Maghrib',
    shortLabel: 'Maghrib',
    description: 'Langit senja hangat dengan bintang pertama',
    gradient: 'linear-gradient(180deg, #1B1E59 0%, #3E2868 58%, #6D3759 100%)',
    swatchGradient: 'linear-gradient(135deg, #1B1E59, #542E63, #B85A56)',
    horizonGlow:
      'radial-gradient(ellipse 90% 54% at 50% 100%, rgba(249, 139, 96, 0.32), rgba(217, 102, 82, 0.15) 48%, transparent 78%)',
    shadow: '0 10px 28px rgba(45, 29, 79, 0.30)',
    mosqueWindowFill: '#2D1D4F',
    mosqueOpacityClass: 'opacity-32',
    secondaryTextColor: '#FDE8D7',
    accentTextColor: '#FDE68A',
    birds: 'dusk',
    stars: 'fading',
    crescent: true,
    clouds: false,
  },
  malam: {
    id: 'malam',
    label: 'Malam · Isya',
    shortLabel: 'Malam',
    description: 'Langit malam khusyuk bertabur bintang & bulan sabit',
    gradient: 'linear-gradient(180deg, #091334 0%, #12245C 58%, #1A337D 100%)',
    swatchGradient: 'linear-gradient(135deg, #091334, #1A337D)',
    horizonGlow:
      'radial-gradient(ellipse 76% 46% at 50% 100%, rgba(94, 234, 212, 0.12), transparent 72%)',
    shadow: '0 10px 28px rgba(9, 19, 52, 0.34)',
    mosqueWindowFill: '#0B173D',
    mosqueOpacityClass: 'opacity-28',
    secondaryTextColor: '#DBEAFE',
    accentTextColor: '#5EEAD4',
    birds: 'none',
    stars: 'night',
    crescent: true,
    clouds: false,
  },
}

const VALID_PHASES = new Set<string>(SKY_PHASE_ORDER)

export function loadSkyThemePreference(): SkyThemePreference {
  try {
    const raw = localStorage.getItem(SKY_THEME_STORAGE_KEY)
    if (!raw) return DEFAULT_SKY_THEME_PREF
    const parsed = JSON.parse(raw)
    const mode: SkyThemeMode = parsed?.mode === 'classic' ? 'classic' : 'auto'
    const previewPhase =
      typeof parsed?.previewPhase === 'string' && VALID_PHASES.has(parsed.previewPhase)
        ? (parsed.previewPhase as SkyPhase)
        : null
    return { mode, previewPhase }
  } catch {
    return DEFAULT_SKY_THEME_PREF
  }
}

export function saveSkyThemePreference(pref: SkyThemePreference): void {
  try {
    localStorage.setItem(SKY_THEME_STORAGE_KEY, JSON.stringify(pref))
  } catch {}
}

/**
 * Resolve current solar/prayer sky phase from Kemenag timings & city timezone,
 * with sensible fallback thresholds while schedule is still loading or offline.
 */
export function resolveSkyPhase(
  timings?: Pick<PrayerTimingsRaw, 'subuh' | 'terbit' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya'>,
  timeZone = 'Asia/Jakarta',
  now: Date = new Date()
): SkyPhase {
  const clock = getClockInTimezone(now, timeZone)
  const sec = clock.totalSeconds

  const hasTimings = Boolean(
    timings?.subuh &&
      timings?.terbit &&
      timings?.dzuhur &&
      timings?.ashar &&
      timings?.maghrib &&
      timings?.isya
  )

  const subuh = hasTimings ? toSeconds(timings!.subuh) : 4 * 3600 + 15 * 60
  const terbit = hasTimings ? toSeconds(timings!.terbit) : 5 * 3600 + 45 * 60
  const dzuhur = hasTimings ? toSeconds(timings!.dzuhur) : 11 * 3600 + 45 * 60
  const ashar = hasTimings ? toSeconds(timings!.ashar) : 15 * 3600
  const maghrib = hasTimings ? toSeconds(timings!.maghrib) : 17 * 3600 + 50 * 60
  const isya = hasTimings ? toSeconds(timings!.isya) : 19 * 3600 + 5 * 60

  if (sec >= subuh && sec < terbit) return 'subuh'
  if (sec >= terbit && sec < dzuhur) return 'pagi'
  if (sec >= dzuhur && sec < ashar) return 'siang'
  if (sec >= ashar && sec < maghrib) return 'sore'
  if (sec >= maghrib && sec < isya) return 'maghrib'
  return 'malam'
}

export function getActiveSkyTheme(
  pref: SkyThemePreference,
  livePhase: SkyPhase
): SkyThemeSpec {
  if (pref.mode === 'classic') return SKY_THEMES.classic
  if (pref.previewPhase) return SKY_THEMES[pref.previewPhase]
  return SKY_THEMES[livePhase]
}
