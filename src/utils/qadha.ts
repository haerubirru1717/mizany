import type {
  MandatoryPrayerKey,
  QadhaFastingReason,
  QadhaHistoryEntry,
  QadhaState,
} from '../types'
import type { HijriHeroData } from '../services/hijriService'
import { shiftIsoDate } from './recapStats'

export const QADHA_STORAGE_KEY = 'mizany_qadha_v1'
const MAX_COUNT = 50000
const MAX_HISTORY_ENTRIES = 60

export const QADHA_PRAYER_LIST: { key: MandatoryPrayerKey; label: string; rakaat: number }[] = [
  { key: 'subuh', label: 'Subuh', rakaat: 2 },
  { key: 'dzuhur', label: 'Dzuhur', rakaat: 4 },
  { key: 'ashar', label: 'Ashar', rakaat: 4 },
  { key: 'maghrib', label: 'Maghrib', rakaat: 3 },
  { key: 'isya', label: 'Isya', rakaat: 4 },
]

export const QADHA_FASTING_REASONS: { key: QadhaFastingReason; label: string; shortLabel: string }[] = [
  { key: 'haid', label: 'Haid / Nifas', shortLabel: 'Haid/Nifas' },
  { key: 'sakit', label: 'Sakit', shortLabel: 'Sakit' },
  { key: 'safar', label: 'Safar (Perjalanan)', shortLabel: 'Safar' },
  { key: 'lainnya', label: 'Udzur Lainnya', shortLabel: 'Lainnya' },
]

export const QADHA_PRAYER_PACE_PRESETS = [1, 2, 5] as const

const WEEKDAY_NAMES_ID = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

function clampCount(val: number): number {
  if (!Number.isFinite(val)) return 0
  return Math.max(0, Math.min(MAX_COUNT, Math.floor(val)))
}

function makeEmptyPrayerCounts(): Record<MandatoryPrayerKey, number> {
  return {
    subuh: 0,
    dzuhur: 0,
    ashar: 0,
    maghrib: 0,
    isya: 0,
  }
}

export function createDefaultQadhaState(): QadhaState {
  return {
    fasting: {
      remainingDays: 0,
      completedDays: 0,
      fidyahRemainingDays: 0,
      fidyahCompletedDays: 0,
    },
    prayers: {
      remaining: makeEmptyPrayerCounts(),
      completed: makeEmptyPrayerCounts(),
    },
    dailyPrayerPace: 2,
    loggedRamadanExcuseDates: [],
    history: [],
  }
}

export function loadQadhaState(): QadhaState {
  const base = createDefaultQadhaState()
  try {
    const raw = localStorage.getItem(QADHA_STORAGE_KEY)
    if (!raw) return base
    const parsed = JSON.parse(raw) as Partial<QadhaState>
    const rem = parsed.prayers?.remaining || ({} as Partial<Record<MandatoryPrayerKey, number>>)
    const comp = parsed.prayers?.completed || ({} as Partial<Record<MandatoryPrayerKey, number>>)
    return {
      fasting: {
        remainingDays: clampCount(Number(parsed.fasting?.remainingDays) || 0),
        completedDays: clampCount(Number(parsed.fasting?.completedDays) || 0),
        fidyahRemainingDays: clampCount(Number(parsed.fasting?.fidyahRemainingDays) || 0),
        fidyahCompletedDays: clampCount(Number(parsed.fasting?.fidyahCompletedDays) || 0),
      },
      prayers: {
        remaining: {
          subuh: clampCount(Number(rem.subuh) || 0),
          dzuhur: clampCount(Number(rem.dzuhur) || 0),
          ashar: clampCount(Number(rem.ashar) || 0),
          maghrib: clampCount(Number(rem.maghrib) || 0),
          isya: clampCount(Number(rem.isya) || 0),
        },
        completed: {
          subuh: clampCount(Number(comp.subuh) || 0),
          dzuhur: clampCount(Number(comp.dzuhur) || 0),
          ashar: clampCount(Number(comp.ashar) || 0),
          maghrib: clampCount(Number(comp.maghrib) || 0),
          isya: clampCount(Number(comp.isya) || 0),
        },
      },
      dailyPrayerPace: Math.max(1, Math.min(50, Math.round(Number(parsed.dailyPrayerPace) || 2))),
      loggedRamadanExcuseDates: Array.isArray(parsed.loggedRamadanExcuseDates)
        ? parsed.loggedRamadanExcuseDates.filter((d): d is string => typeof d === 'string').slice(-60)
        : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, MAX_HISTORY_ENTRIES) : [],
    }
  } catch {
    return base
  }
}

export function saveQadhaState(state: QadhaState): void {
  try {
    localStorage.setItem(QADHA_STORAGE_KEY, JSON.stringify(state))
  } catch {}
}

function makeHistoryId(): string {
  return `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
}

function pushHistory(history: QadhaHistoryEntry[], entry: QadhaHistoryEntry): QadhaHistoryEntry[] {
  return [entry, ...history].slice(0, MAX_HISTORY_ENTRIES)
}

export function addFastingQadha(
  state: QadhaState,
  days: number,
  dateIso: string,
  reason?: QadhaFastingReason,
  ramadanExcuseDateIso?: string
): QadhaState {
  const safeDays = clampCount(days)
  if (safeDays <= 0) return state
  if (ramadanExcuseDateIso && state.loggedRamadanExcuseDates.includes(ramadanExcuseDateIso)) {
    return state
  }

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'fasting',
    action: 'add',
    amount: safeDays,
    reason,
    ramadanExcuseDateIso,
  }

  return {
    ...state,
    fasting: {
      ...state.fasting,
      remainingDays: clampCount(state.fasting.remainingDays + safeDays),
    },
    loggedRamadanExcuseDates: ramadanExcuseDateIso
      ? [...state.loggedRamadanExcuseDates, ramadanExcuseDateIso].slice(-60)
      : state.loggedRamadanExcuseDates,
    history: pushHistory(state.history, entry),
  }
}

export function payFastingQadha(state: QadhaState, days: number, dateIso: string): QadhaState {
  const payable = Math.min(state.fasting.remainingDays, clampCount(days))
  if (payable <= 0) return state

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'fasting',
    action: 'pay',
    amount: payable,
  }

  return {
    ...state,
    fasting: {
      ...state.fasting,
      remainingDays: clampCount(state.fasting.remainingDays - payable),
      completedDays: clampCount(state.fasting.completedDays + payable),
    },
    history: pushHistory(state.history, entry),
  }
}

export function setFastingRemaining(state: QadhaState, nextDays: number, dateIso: string): QadhaState {
  const safeNext = clampCount(nextDays)
  if (safeNext === state.fasting.remainingDays) return state

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'fasting',
    action: 'adjust',
    amount: safeNext,
    previousRemaining: state.fasting.remainingDays,
  }

  return {
    ...state,
    fasting: {
      ...state.fasting,
      remainingDays: safeNext,
    },
    history: pushHistory(state.history, entry),
  }
}

export function addFidyahQadha(state: QadhaState, days: number, dateIso: string): QadhaState {
  const safeDays = clampCount(days)
  if (safeDays <= 0) return state

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'fidyah',
    action: 'add',
    amount: safeDays,
  }

  return {
    ...state,
    fasting: {
      ...state.fasting,
      fidyahRemainingDays: clampCount(state.fasting.fidyahRemainingDays + safeDays),
    },
    history: pushHistory(state.history, entry),
  }
}

export function payFidyahQadha(state: QadhaState, days: number, dateIso: string): QadhaState {
  const payable = Math.min(state.fasting.fidyahRemainingDays, clampCount(days))
  if (payable <= 0) return state

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'fidyah',
    action: 'pay',
    amount: payable,
  }

  return {
    ...state,
    fasting: {
      ...state.fasting,
      fidyahRemainingDays: clampCount(state.fasting.fidyahRemainingDays - payable),
      fidyahCompletedDays: clampCount(state.fasting.fidyahCompletedDays + payable),
    },
    history: pushHistory(state.history, entry),
  }
}

export function addPrayerQadha(
  state: QadhaState,
  prayerKey: MandatoryPrayerKey,
  count: number,
  dateIso: string
): QadhaState {
  const safeCount = clampCount(count)
  if (safeCount <= 0) return state

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'prayer',
    action: 'add',
    amount: safeCount,
    prayerKey,
  }

  return {
    ...state,
    prayers: {
      ...state.prayers,
      remaining: {
        ...state.prayers.remaining,
        [prayerKey]: clampCount(state.prayers.remaining[prayerKey] + safeCount),
      },
    },
    history: pushHistory(state.history, entry),
  }
}

export function payPrayerQadha(
  state: QadhaState,
  prayerKey: MandatoryPrayerKey,
  count: number,
  dateIso: string
): QadhaState {
  const payable = Math.min(state.prayers.remaining[prayerKey], clampCount(count))
  if (payable <= 0) return state

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'prayer',
    action: 'pay',
    amount: payable,
    prayerKey,
  }

  return {
    ...state,
    prayers: {
      remaining: {
        ...state.prayers.remaining,
        [prayerKey]: clampCount(state.prayers.remaining[prayerKey] - payable),
      },
      completed: {
        ...state.prayers.completed,
        [prayerKey]: clampCount(state.prayers.completed[prayerKey] + payable),
      },
    },
    history: pushHistory(state.history, entry),
  }
}

export function setPrayerRemaining(
  state: QadhaState,
  prayerKey: MandatoryPrayerKey,
  nextCount: number,
  dateIso: string
): QadhaState {
  const safeNext = clampCount(nextCount)
  if (safeNext === state.prayers.remaining[prayerKey]) return state

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'prayer',
    action: 'adjust',
    amount: safeNext,
    previousRemaining: state.prayers.remaining[prayerKey],
    prayerKey,
  }

  return {
    ...state,
    prayers: {
      ...state.prayers,
      remaining: {
        ...state.prayers.remaining,
        [prayerKey]: safeNext,
      },
    },
    history: pushHistory(state.history, entry),
  }
}

export function addFullDayPrayerQadha(state: QadhaState, days: number, dateIso: string): QadhaState {
  const safeDays = clampCount(days)
  if (safeDays <= 0) return state

  const keys: MandatoryPrayerKey[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']
  const nextRemaining = { ...state.prayers.remaining }
  for (const k of keys) {
    nextRemaining[k] = clampCount(nextRemaining[k] + safeDays)
  }

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'prayer_full_day',
    action: 'add',
    amount: safeDays,
    prayerKeys: keys,
  }

  return {
    ...state,
    prayers: {
      ...state.prayers,
      remaining: nextRemaining,
    },
    history: pushHistory(state.history, entry),
  }
}

export function payFullDayPrayerQadha(state: QadhaState, dateIso: string): QadhaState {
  const keys: MandatoryPrayerKey[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']
  const payableKeys = keys.filter((k) => state.prayers.remaining[k] > 0)
  if (payableKeys.length === 0) return state

  const nextRemaining = { ...state.prayers.remaining }
  const nextCompleted = { ...state.prayers.completed }
  for (const k of payableKeys) {
    nextRemaining[k] = clampCount(nextRemaining[k] - 1)
    nextCompleted[k] = clampCount(nextCompleted[k] + 1)
  }

  const entry: QadhaHistoryEntry = {
    id: makeHistoryId(),
    dateIso,
    timestamp: Date.now(),
    kind: 'prayer_full_day',
    action: 'pay',
    amount: 1,
    prayerKeys: payableKeys,
  }

  return {
    ...state,
    prayers: {
      remaining: nextRemaining,
      completed: nextCompleted,
    },
    history: pushHistory(state.history, entry),
  }
}

export function setDailyPrayerPace(state: QadhaState, pace: number): QadhaState {
  const safePace = Math.max(1, Math.min(50, Math.round(pace)))
  return { ...state, dailyPrayerPace: safePace }
}

export function undoQadhaHistoryEntry(state: QadhaState, entryId: string): QadhaState {
  const entry = state.history.find((h) => h.id === entryId)
  if (!entry) return state

  const nextHistory = state.history.filter((h) => h.id !== entryId)
  const nextFasting = { ...state.fasting }
  const nextPrayerRem = { ...state.prayers.remaining }
  const nextPrayerComp = { ...state.prayers.completed }
  let nextRamadanDates = state.loggedRamadanExcuseDates

  if (entry.kind === 'fasting') {
    if (entry.action === 'add') {
      nextFasting.remainingDays = clampCount(nextFasting.remainingDays - entry.amount)
      if (entry.ramadanExcuseDateIso) {
        nextRamadanDates = nextRamadanDates.filter((d) => d !== entry.ramadanExcuseDateIso)
      }
    } else if (entry.action === 'pay') {
      nextFasting.remainingDays = clampCount(nextFasting.remainingDays + entry.amount)
      nextFasting.completedDays = clampCount(nextFasting.completedDays - entry.amount)
    } else if (entry.action === 'adjust' && typeof entry.previousRemaining === 'number') {
      nextFasting.remainingDays = clampCount(entry.previousRemaining)
    }
  } else if (entry.kind === 'fidyah') {
    if (entry.action === 'add') {
      nextFasting.fidyahRemainingDays = clampCount(nextFasting.fidyahRemainingDays - entry.amount)
    } else if (entry.action === 'pay') {
      nextFasting.fidyahRemainingDays = clampCount(nextFasting.fidyahRemainingDays + entry.amount)
      nextFasting.fidyahCompletedDays = clampCount(nextFasting.fidyahCompletedDays - entry.amount)
    }
  } else if (entry.kind === 'prayer' && entry.prayerKey) {
    const k = entry.prayerKey
    if (entry.action === 'add') {
      nextPrayerRem[k] = clampCount(nextPrayerRem[k] - entry.amount)
    } else if (entry.action === 'pay') {
      nextPrayerRem[k] = clampCount(nextPrayerRem[k] + entry.amount)
      nextPrayerComp[k] = clampCount(nextPrayerComp[k] - entry.amount)
    } else if (entry.action === 'adjust' && typeof entry.previousRemaining === 'number') {
      nextPrayerRem[k] = clampCount(entry.previousRemaining)
    }
  } else if (entry.kind === 'prayer_full_day') {
    const keys: MandatoryPrayerKey[] =
      entry.prayerKeys && entry.prayerKeys.length > 0
        ? entry.prayerKeys
        : ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']
    if (entry.action === 'add') {
      for (const k of keys) nextPrayerRem[k] = clampCount(nextPrayerRem[k] - entry.amount)
    } else if (entry.action === 'pay') {
      for (const k of keys) {
        nextPrayerRem[k] = clampCount(nextPrayerRem[k] + entry.amount)
        nextPrayerComp[k] = clampCount(nextPrayerComp[k] - entry.amount)
      }
    }
  }

  return {
    ...state,
    fasting: nextFasting,
    prayers: {
      remaining: nextPrayerRem,
      completed: nextPrayerComp,
    },
    loggedRamadanExcuseDates: nextRamadanDates,
    history: nextHistory,
  }
}

export interface QadhaSummary {
  fastingRemaining: number
  fastingCompleted: number
  fidyahRemaining: number
  fidyahCompleted: number
  prayersRemaining: number
  prayersCompleted: number
  totalRemaining: number
  totalCompleted: number
  overallPercent: number
  estimatedPrayerDays: number | null
  payablePrayerSlotsCount: number
}

export function getQadhaSummary(state: QadhaState): QadhaSummary {
  const keys: MandatoryPrayerKey[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya']
  const prayersRemaining = keys.reduce((s, k) => s + state.prayers.remaining[k], 0)
  const prayersCompleted = keys.reduce((s, k) => s + state.prayers.completed[k], 0)
  const payablePrayerSlotsCount = keys.filter((k) => state.prayers.remaining[k] > 0).length

  const fastingRemaining = state.fasting.remainingDays
  const fastingCompleted = state.fasting.completedDays
  const fidyahRemaining = state.fasting.fidyahRemainingDays
  const fidyahCompleted = state.fasting.fidyahCompletedDays

  const totalRemaining = fastingRemaining + prayersRemaining
  const totalCompleted = fastingCompleted + prayersCompleted
  const grandTotal = totalRemaining + totalCompleted
  const overallPercent = grandTotal > 0 ? Math.min(100, Math.round((totalCompleted / grandTotal) * 100)) : 0
  const estimatedPrayerDays =
    prayersRemaining > 0 && state.dailyPrayerPace > 0
      ? Math.ceil(prayersRemaining / state.dailyPrayerPace)
      : null

  return {
    fastingRemaining,
    fastingCompleted,
    fidyahRemaining,
    fidyahCompleted,
    prayersRemaining,
    prayersCompleted,
    totalRemaining,
    totalCompleted,
    overallPercent,
    estimatedPrayerDays,
    payablePrayerSlotsCount,
  }
}

export interface RecommendedQadhaDay {
  iso: string
  weekday: string
  dateLabel: string
  hijriLabel?: string
  tags: string[]
  isToday: boolean
}

function isProhibitedFastingHijri(month: number, day: number): boolean {
  // 1 Syawal (Idul Fitri), 10 Dzulhijjah (Idul Adha), 11-13 Dzulhijjah (Hari Tasyrik)
  if (month === 10 && day === 1) return true
  if (month === 12 && day >= 10 && day <= 13) return true
  return false
}

/**
 * Recommends upcoming safe Qadha fasting days (Senin, Kamis, Ayyamul Bidh),
 * automatically skipping Ramadan (reserved for current Ramadan fasting)
 * as well as prohibited fasting days (Idul Fitri, Idul Adha, Hari Tasyrik).
 */
export function getRecommendedQadhaFastingDays(
  todayIso: string,
  hijriData?: HijriHeroData | null,
  limit = 4
): RecommendedQadhaDay[] {
  const hijriByGreg = new Map<string, { month: number; day: number; monthName: string }>()
  if (hijriData?.days && hijriData.today) {
    for (const d of hijriData.days) {
      const parts = String(d.hijri || '').split('-').map(Number)
      const m = parts[1] || hijriData.today.month
      const dayNum = parts[2] || d.day
      hijriByGreg.set(d.gregorian, {
        month: m,
        day: dayNum,
        monthName: hijriData.today.monthName,
      })
    }
  }

  const results: RecommendedQadhaDay[] = []
  for (let offset = 0; offset <= 21 && results.length < limit; offset++) {
    const iso = shiftIsoDate(todayIso, offset)
    const [y, m, d] = iso.split('-').map(Number)
    const wdIdx = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
    const hijriInfo = hijriByGreg.get(iso)

    if (hijriInfo) {
      if (hijriInfo.month === 9) continue // Current Ramadan month
      if (isProhibitedFastingHijri(hijriInfo.month, hijriInfo.day)) continue
    }

    const tags: string[] = []
    if (wdIdx === 1) tags.push('Senin')
    if (wdIdx === 4) tags.push('Kamis')
    if (
      hijriInfo &&
      hijriInfo.day >= 13 &&
      hijriInfo.day <= 15 &&
      !(hijriInfo.month === 12 && hijriInfo.day === 13)
    ) {
      tags.push('Ayyamul Bidh')
    }

    if (tags.length === 0) continue

    results.push({
      iso,
      weekday: WEEKDAY_NAMES_ID[wdIdx] || '',
      dateLabel: `${d} ${MONTH_SHORT_ID[m - 1] || ''}`,
      hijriLabel: hijriInfo ? `${hijriInfo.day} ${hijriInfo.monthName}` : undefined,
      tags,
      isToday: offset === 0,
    })
  }

  return results
}

export function formatQadhaReasonLabel(reason?: QadhaFastingReason): string | null {
  if (!reason) return null
  return QADHA_FASTING_REASONS.find((r) => r.key === reason)?.label || null
}

export function formatQadhaPrayerName(key?: MandatoryPrayerKey): string {
  if (!key) return 'Sholat'
  return QADHA_PRAYER_LIST.find((p) => p.key === key)?.label || key
}

export function formatQadhaHistoryTitle(entry: QadhaHistoryEntry): string {
  if (entry.kind === 'fasting') {
    if (entry.action === 'pay') return `Bayar ${entry.amount} hari qadha puasa`
    if (entry.action === 'add') {
      const reason = formatQadhaReasonLabel(entry.reason)
      return reason
        ? `Catat +${entry.amount} hari puasa (${reason})`
        : `Catat +${entry.amount} hari hutang puasa`
    }
    return `Sesuaikan sisa puasa jadi ${entry.amount} hari`
  }

  if (entry.kind === 'fidyah') {
    if (entry.action === 'pay') return `Tunaikan ${entry.amount} hari fidyah`
    return `Catat +${entry.amount} hari fidyah`
  }

  if (entry.kind === 'prayer_full_day') {
    const countSlots = entry.prayerKeys?.length || 5
    if (entry.action === 'pay') {
      return countSlots === 5
        ? 'Bayar 1 hari penuh (5 waktu sholat)'
        : `Bayar ${countSlots} waktu sholat sekaligus`
    }
    return `Catat +${entry.amount} hari penuh (5 waktu)`
  }

  const name = formatQadhaPrayerName(entry.prayerKey)
  if (entry.action === 'pay') return `Bayar ${entry.amount}× qadha ${name}`
  if (entry.action === 'add') return `Catat +${entry.amount}× hutang ${name}`
  return `Sesuaikan sisa ${name} jadi ${entry.amount}×`
}
