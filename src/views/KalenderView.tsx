import React, { useState, useEffect, useMemo, useCallback } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import { AmalItem, DailyLogsByDate, MandatoryPrayerKey } from '../types'
import {
  HijriHeroData,
  GregorianCalendarMonth,
  GregorianCalendarDay,
  GREGORIAN_MONTH_NAMES_ID,
  GREGORIAN_MONTH_SHORT_ID,
  HIJRI_MONTH_NAMES,
  fetchGregorianCalendarMonth,
  getJavanesePasaran,
  getWeekdayNameId,
} from '../services/hijriService'
import {
  computePeriodRecap,
  countDayPrayers,
  diffIsoDays,
  getElapsedDatesInMonth,
  getLast7Dates,
  getLocalIsoDate,
  hasCompletedAny,
} from '../utils/recapStats'
import { type SkyThemeSpec } from '../utils/skyTheme'

interface KalenderViewProps {
  hijriData?: HijriHeroData | null
  todayIso?: string
  dailyLogs?: DailyLogsByDate
  customAmalItems?: AmalItem[]
  effectiveQuranTarget?: number
  skyTheme?: SkyThemeSpec
  onOpenChecklistForDate?: (isoDate: string) => void
}

const WEEKDAY_HEADERS = [
  { label: 'Ahd', full: 'Ahad', isSunday: true, isFriday: false },
  { label: 'Sen', full: 'Senin', isSunday: false, isFriday: false },
  { label: 'Sel', full: 'Selasa', isSunday: false, isFriday: false },
  { label: 'Rab', full: 'Rabu', isSunday: false, isFriday: false },
  { label: 'Kam', full: 'Kamis', isSunday: false, isFriday: false },
  { label: 'Jum', full: 'Jumat', isSunday: false, isFriday: true },
  { label: 'Sab', full: 'Sabtu', isSunday: false, isFriday: false },
]

const PRAYER_LABELS: { key: MandatoryPrayerKey; label: string }[] = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
]

const MAX_BACKFILL_DAYS = 30

function formatHijriIsoToLabel(hijriIso: string): string {
  const [y, m, d] = String(hijriIso || '').split('-').map(Number)
  if (!y || !m || !d) return hijriIso
  return `${d} ${HIJRI_MONTH_NAMES[m] || `Bulan ${m}`} ${y} H`
}

function parseIsoParts(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  return { year: y, month: m, day: d }
}

export const KalenderView: React.FC<KalenderViewProps> = ({
  hijriData,
  todayIso: todayIsoProp,
  dailyLogs = {},
  customAmalItems = [],
  effectiveQuranTarget = 20,
  onOpenChecklistForDate,
}) => {
  const todayIso = useMemo(
    () => todayIsoProp || hijriData?.today?.gregorian || getLocalIsoDate(0),
    [todayIsoProp, hijriData?.today?.gregorian]
  )
  const todayParts = useMemo(() => parseIsoParts(todayIso), [todayIso])

  const [viewYear, setViewYear] = useState<number>(todayParts.year)
  const [viewMonth, setViewMonth] = useState<number>(todayParts.month)
  const [monthData, setMonthData] = useState<GregorianCalendarMonth | null>(null)
  const [loadingMonth, setLoadingMonth] = useState<boolean>(true)
  const [loadFailed, setLoadFailed] = useState<boolean>(false)
  const [selectedIso, setSelectedIso] = useState<string>(todayIso)
  const [activeSubTab, setActiveSubTab] = useState<'rekap' | 'events' | 'puasa'>('rekap')
  const [recapRange, setRecapRange] = useState<'week' | 'month'>('week')

  useEffect(() => {
    setSelectedIso(todayIso)
  }, [todayIso])

  const loadMonth = useCallback(() => {
    let active = true
    setLoadingMonth(true)
    setLoadFailed(false)
    fetchGregorianCalendarMonth(viewYear, viewMonth, todayIso)
      .then((data) => {
        if (!active) return
        if (data) {
          setMonthData(data)
        } else {
          setLoadFailed(true)
        }
        setLoadingMonth(false)
      })
      .catch(() => {
        if (!active) return
        setLoadFailed(true)
        setLoadingMonth(false)
      })
    return () => {
      active = false
    }
  }, [viewYear, viewMonth, todayIso])

  useEffect(() => {
    return loadMonth()
  }, [loadMonth])

  const handleShiftMonth = (delta: number) => {
    let nextMonth = viewMonth + delta
    let nextYear = viewYear
    if (nextMonth > 12) {
      nextMonth = 1
      nextYear += 1
    } else if (nextMonth < 1) {
      nextMonth = 12
      nextYear -= 1
    }
    setViewYear(nextYear)
    setViewMonth(nextMonth)
  }

  const handleJumpToday = () => {
    setViewYear(todayParts.year)
    setViewMonth(todayParts.month)
    setSelectedIso(todayIso)
  }

  const isCurrentMonth = viewYear === todayParts.year && viewMonth === todayParts.month

  const eventsByDate = useMemo(() => {
    const map = new Map<string, string[]>()
    const list = monthData?.events || hijriData?.events || []
    for (const ev of list) {
      const existing = map.get(ev.gregorian) || []
      existing.push(ev.name)
      map.set(ev.gregorian, existing)
    }
    return map
  }, [monthData?.events, hijriData?.events])

  const { leadingDays, trailingDays } = useMemo(() => {
    if (!monthData) return { leadingDays: [] as number[], trailingDays: [] as number[] }
    const prevMonthDaysCount = new Date(Date.UTC(viewYear, viewMonth - 1, 0)).getUTCDate()
    const leadCount = monthData.firstWeekdayIndex
    const lead: number[] = []
    for (let i = leadCount - 1; i >= 0; i--) {
      lead.push(prevMonthDaysCount - i)
    }

    const totalUsed = lead.length + monthData.days.length
    const trailCount = (7 - (totalUsed % 7)) % 7
    const trail: number[] = []
    for (let i = 1; i <= trailCount; i++) {
      trail.push(i)
    }
    return { leadingDays: lead, trailingDays: trail }
  }, [monthData, viewYear, viewMonth])

  const selectedDay: GregorianCalendarDay | null = useMemo(() => {
    if (!monthData) return null
    return (
      monthData.days.find((d) => d.gregorian === selectedIso) ||
      monthData.days.find((d) => d.isToday) ||
      monthData.days[0] ||
      null
    )
  }, [monthData, selectedIso])

  const headerGregorianLine = useMemo(() => {
    if (selectedDay) {
      const mShort = GREGORIAN_MONTH_SHORT_ID[selectedDay.gregorianMonth] || ''
      return `${selectedDay.weekday} ${selectedDay.pasaran}, ${selectedDay.gregorianDay} ${mShort} ${selectedDay.gregorianYear}`
    }
    const wd = getWeekdayNameId(todayIso)
    const pas = getJavanesePasaran(todayIso)
    const p = parseIsoParts(todayIso)
    return `${wd.name} ${pas}, ${p.day} ${GREGORIAN_MONTH_SHORT_ID[p.month] || ''} ${p.year}`
  }, [selectedDay, todayIso])

  const headerHijriLine = useMemo(() => {
    if (selectedDay) return selectedDay.hijriFullLabel
    return hijriData?.formattedDate || 'Memuat kalender Neo MABIMS...'
  }, [selectedDay, hijriData?.formattedDate])

  const selectedCanEditChecklist = useMemo(() => {
    if (!selectedDay || !onOpenChecklistForDate) return false
    const diff = diffIsoDays(selectedDay.gregorian, todayIso)
    return diff >= 0 && diff <= MAX_BACKFILL_DAYS
  }, [selectedDay, todayIso, onOpenChecklistForDate])

  const selectedDayPrayerCount = selectedDay ? countDayPrayers(dailyLogs[selectedDay.gregorian]) : 0
  const selectedDayHasLogs = selectedDay ? hasCompletedAny(dailyLogs[selectedDay.gregorian]) : false

  const monthPrefix = `${viewYear}-${String(viewMonth).padStart(2, '0')}-`
  const allYearEvents = monthData?.events || hijriData?.events || []
  const monthEvents = useMemo(
    () => allYearEvents.filter((ev) => ev.gregorian.startsWith(monthPrefix)),
    [allYearEvents, monthPrefix]
  )
  const displayedEvents = monthEvents.length > 0 ? monthEvents : allYearEvents

  const sunnahFastingDays = useMemo(() => {
    if (!monthData) return []
    return monthData.days.filter((d) => d.isSunnahFasting || d.isRamadan)
  }, [monthData])

  const hasRamadanDays = useMemo(
    () => Boolean(monthData?.days.some((d) => d.isRamadan)),
    [monthData]
  )

  const recapData = useMemo(() => {
    const dates =
      recapRange === 'week'
        ? getLast7Dates(todayIso)
        : getElapsedDatesInMonth(viewYear, viewMonth, todayIso)
    return computePeriodRecap({
      dates,
      dailyLogs,
      customAmalItems,
      effectiveQuranTarget,
    })
  }, [recapRange, todayIso, viewYear, viewMonth, dailyLogs, customAmalItems, effectiveQuranTarget])

  return (
    <div className="pb-10">
      {/* Pure White + .bg-dots GDG Editorial Hero */}
      <section className="relative -mx-4 px-4 pt-24 pb-8 overflow-hidden" aria-label="Kalender Hijriah dan Masehi">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots opacity-70 dark:opacity-45 z-0"
        />

        <div className="relative z-10 flex flex-col items-start text-left">
          <div className="mb-7 inline-flex max-w-full items-center gap-2 rounded-full border border-[#4285F4]/25 dark:border-[#8AB4F8]/25 bg-white/90 dark:bg-[#181B22]/90 px-3 py-1.5 text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
            <span className="rounded-full bg-[#1A73E8] px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0">
              Neo MABIMS
            </span>
            <span className="truncate">{headerHijriLine}</span>
          </div>

          <h1 className="text-[44px] sm:text-[50px] font-bold text-[#202124] dark:text-[#E8EAED] leading-[1.03] tracking-[-0.03em] mb-4">
            {GREGORIAN_MONTH_NAMES_ID[viewMonth]}
            <br />
            <span className="text-[#4285F4] dark:text-[#8AB4F8] tabular-nums">{viewYear}.</span>
          </h1>

          <p className="text-[15px] text-[#5F6368] dark:text-[#9AA0A6] font-light leading-relaxed max-w-sm mb-7">
            {headerGregorianLine}.{' '}
            {monthData?.hijriRangeLabel || 'Penanggalan Hijriah resmi Kementerian Agama RI.'}
          </p>

          {/* Action Bar: Primary Checklist CTA + Month Nav */}
          <div className="w-full flex items-center justify-between gap-2.5 flex-wrap">
            <div className="flex items-center gap-2">
              {selectedCanEditChecklist && selectedDay && onOpenChecklistForDate && (
                <button
                  type="button"
                  onClick={() => onOpenChecklistForDate(selectedDay.gregorian)}
                  className="min-h-[42px] px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.98] transition-[background-color,transform] cursor-pointer"
                >
                  <span>{selectedDayHasLogs ? `Amal ${selectedDayPrayerCount}/5` : 'Isi Amal'}</span>
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
              {!isCurrentMonth && (
                <button
                  type="button"
                  onClick={handleJumpToday}
                  className="min-h-[42px] px-4 py-2.5 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:border-[#202124] cursor-pointer transition-colors"
                >
                  Hari ini
                </button>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleShiftMonth(-1)}
                className="w-10 h-10 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 hover:border-[#202124] dark:hover:border-white/40 flex items-center justify-center text-[#202124] dark:text-[#E8EAED] cursor-pointer active:scale-[0.97] transition-colors"
                aria-label="Bulan sebelumnya"
              >
                <ChevronLeft size={17} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => handleShiftMonth(1)}
                className="w-10 h-10 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 hover:border-[#202124] dark:hover:border-white/40 flex items-center justify-center text-[#202124] dark:text-[#E8EAED] cursor-pointer active:scale-[0.97] transition-colors"
                aria-label="Bulan berikutnya"
              >
                <ChevronRight size={17} strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: Flat Hairline Calendar Grid */}
      <section className="py-8 border-t border-[#F1F3F4] dark:border-white/[0.07]" aria-label="Grid kalender bulanan">
        <div className="rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22] overflow-hidden">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 bg-[#F8F9FA] dark:bg-[#14171D] border-b border-[#E5E7EB] dark:border-white/10 text-center">
            {WEEKDAY_HEADERS.map((wd) => (
              <div
                key={wd.label}
                title={wd.full}
                className={`py-2.5 text-[11px] font-semibold ${
                  wd.isSunday
                    ? 'text-[#C5221F] dark:text-[#F28B82]'
                    : wd.isFriday
                      ? 'text-[#137333] dark:text-[#81C995]'
                      : 'text-[#5F6368] dark:text-[#9AA0A6]'
                }`}
              >
                {wd.label}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          {loadingMonth ? (
            <div className="py-14 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
              Memuat kalender {GREGORIAN_MONTH_NAMES_ID[viewMonth]} {viewYear}...
            </div>
          ) : loadFailed || !monthData ? (
            <div className="py-12 px-4 text-center space-y-3">
              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                Gagal memuat data kalender Neo MABIMS. Periksa koneksi internet.
              </p>
              <button
                type="button"
                onClick={loadMonth}
                className="min-h-[40px] px-5 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#1557B0] transition-colors cursor-pointer"
              >
                <RefreshCw size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Coba Lagi</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-7 bg-white dark:bg-transparent">
              {leadingDays.map((dayNum, idx) => (
                <div
                  key={`lead-${idx}`}
                  className="min-h-[64px] border-r border-b border-[#F1F3F4] dark:border-white/[0.06] flex items-center justify-center text-sm font-medium text-[#DADCE0] dark:text-[#3C4043] select-none"
                >
                  {dayNum}
                </div>
              ))}

              {monthData.days.map((d) => {
                const isSunday = d.weekdayIndex === 0
                const isFriday = d.weekdayIndex === 5
                const isSelected = d.gregorian === selectedIso
                const eventNames = eventsByDate.get(d.gregorian)
                const hasEvent = Boolean(eventNames && eventNames.length > 0)
                const hasAmalRecorded = hasCompletedAny(dailyLogs[d.gregorian])

                const dayColorClass = isSunday
                  ? 'text-[#C5221F] dark:text-[#F28B82]'
                  : isFriday
                    ? 'text-[#137333] dark:text-[#81C995]'
                    : 'text-[#202124] dark:text-[#E8EAED]'

                const hijriColorClass = isSunday
                  ? 'text-[#C5221F] dark:text-[#F28B82]'
                  : isFriday
                    ? 'text-[#137333] dark:text-[#81C995]'
                    : 'text-[#5F6368] dark:text-[#9AA0A6]'

                const statusParts: string[] = []
                if (hasAmalRecorded) statusParts.push('Amal tercatat')
                if (hasEvent && eventNames) statusParts.push(`Hari besar: ${eventNames.join(', ')}`)
                if (d.isSunnahFasting) statusParts.push(`Puasa sunnah: ${d.fastingLabels.join(', ')}`)
                const ariaLabel = [
                  `${d.weekday} ${d.pasaran}, ${d.gregorianFullLabel}`,
                  d.hijriFullLabel,
                  ...statusParts,
                ].join('. ')

                return (
                  <button
                    key={d.gregorian}
                    type="button"
                    onClick={() => setSelectedIso(d.gregorian)}
                    aria-label={ariaLabel}
                    aria-pressed={isSelected}
                    className={`min-h-[64px] px-0.5 py-1.5 border-r border-b border-[#F1F3F4] dark:border-white/[0.06] flex flex-col items-center justify-between relative cursor-pointer transition-colors ${
                      d.isToday
                        ? 'bg-[#4285F4]/10 dark:bg-[#4285F4]/20 ring-2 ring-inset ring-[#4285F4] dark:ring-[#8AB4F8]'
                        : isSelected
                          ? 'bg-[#F8F9FA] dark:bg-[#222630] ring-2 ring-inset ring-[#202124] dark:ring-[#E8EAED]'
                          : 'hover:bg-[#F8F9FA] dark:hover:bg-[#222630]'
                    }`}
                  >
                    <div className="flex items-baseline justify-center gap-0.5 leading-none mt-0.5">
                      <span className={`font-arabic text-[11px] font-medium ${hijriColorClass}`}>
                        {d.hijriDayArabic}
                      </span>
                      <span className={`text-sm font-semibold tabular-nums ${dayColorClass}`}>
                        {d.gregorianDay}
                      </span>
                    </div>

                    <span className="text-[11px] font-normal text-[#5F6368] dark:text-[#9AA0A6] leading-tight mt-0.5 truncate max-w-full">
                      {d.pasaran}
                    </span>

                    <div className="h-2 flex items-center justify-center gap-1 mt-0.5" aria-hidden="true">
                      {hasAmalRecorded && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1E8E3E] dark:bg-[#81C995]" />
                      )}
                      {hasEvent && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4285F4] dark:bg-[#8AB4F8]" />
                      )}
                      {d.isSunnahFasting && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F9AB00] dark:bg-[#FDD663]" />
                      )}
                    </div>

                    {d.isLailatulQadr && (
                      <span
                        className="absolute top-0.5 right-0.5 text-[#B06000] dark:text-[#FDD663]"
                        aria-hidden="true"
                      >
                        <Sparkles size={10} strokeWidth={1.75} fill="currentColor" />
                      </span>
                    )}
                  </button>
                )
              })}

              {trailingDays.map((dayNum, idx) => (
                <div
                  key={`trail-${idx}`}
                  className="min-h-[64px] border-r border-b border-[#F1F3F4] dark:border-white/[0.06] flex items-center justify-center text-sm font-medium text-[#DADCE0] dark:text-[#3C4043] select-none"
                >
                  {dayNum}
                </div>
              ))}
            </div>
          )}

          {/* Legend */}
          <div className="px-3 py-2.5 bg-[#F8F9FA] dark:bg-[#14171D] border-t border-[#F1F3F4] dark:border-white/[0.07] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-medium text-[#5F6368] dark:text-[#9AA0A6]">
            <span className="flex items-center gap-1.5">
              <i className="w-2 h-2 rounded-full bg-[#1E8E3E] dark:bg-[#81C995] inline-block" aria-hidden="true" />
              Amal Tercatat
            </span>
            <span className="flex items-center gap-1.5">
              <i className="w-2 h-2 rounded-full bg-[#F9AB00] dark:bg-[#FDD663] inline-block" aria-hidden="true" />
              Puasa Sunnah
            </span>
            <span className="flex items-center gap-1.5">
              <i className="w-2 h-2 rounded-full bg-[#4285F4] dark:bg-[#8AB4F8] inline-block" aria-hidden="true" />
              Hari Besar
            </span>
            {hasRamadanDays && (
              <span className="flex items-center gap-1 text-[#B06000] dark:text-[#FDD663] font-semibold">
                <Sparkles size={11} strokeWidth={1.75} fill="currentColor" aria-hidden="true" />
                Malam Ganjil
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Rekap & Hari Besar (Open White Editorial Section) */}
      <section className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]" aria-label="Rekap ibadah dan jadwal penting">
        <div className="mb-6">
          <h2 className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]">
            Rekap &amp;
            <br />
            Hari Besar
          </h2>
          <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
            Ringkasan muhasabah ibadah, agenda hari besar Islam, dan jadwal puasa sunnah.
          </p>
        </div>

        {/* Clean Underline Sub-Tabs directly on white */}
        <div
          className="grid grid-cols-3 border-b border-[#E5E7EB] dark:border-white/10 mb-6"
          role="tablist"
        >
          {(
            [
              { id: 'rekap', label: 'Rekap' },
              { id: 'events', label: 'Hari Besar' },
              { id: 'puasa', label: 'Puasa Sunnah' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSubTab === tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`min-h-[44px] py-3 text-xs font-medium transition-colors cursor-pointer relative ${
                activeSubTab === tab.id
                  ? 'text-[#202124] dark:text-[#E8EAED] font-semibold'
                  : 'text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]'
              }`}
            >
              {tab.label}
              {activeSubTab === tab.id && (
                <span className="absolute bottom-0 inset-x-3 h-[2px] rounded-full bg-[#4285F4]" />
              )}
            </button>
          ))}
        </div>

        {/* TAB 1: REKAP */}
        {activeSubTab === 'rekap' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex p-1 rounded-full bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setRecapRange('week')}
                  className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    recapRange === 'week'
                      ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                      : 'text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124]'
                  }`}
                >
                  7 Hari Terakhir
                </button>
                <button
                  type="button"
                  onClick={() => setRecapRange('month')}
                  className={`min-h-[34px] px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    recapRange === 'month'
                      ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                      : 'text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124]'
                  }`}
                >
                  {GREGORIAN_MONTH_SHORT_ID[viewMonth]} {viewYear}
                </button>
              </div>

              <span className="font-mono text-xs text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                {recapData.daysCount > 0 ? `${recapData.daysCount} hari` : 'Belum masuk'}
              </span>
            </div>

            {recapData.daysCount === 0 ? (
              <p className="text-xs text-center text-[#5F6368] dark:text-[#9AA0A6] py-6">
                Bulan {GREGORIAN_MONTH_NAMES_ID[viewMonth]} {viewYear} belum berjalan.
              </p>
            ) : (
              <>
                {/* Monochrome Hairline 3-Col KPI Strip (replaces noisy pastel boxes) */}
                <div className="grid grid-cols-3 rounded-xl border border-[#E5E7EB] dark:border-white/10 divide-x divide-[#E5E7EB] dark:divide-white/10 bg-white dark:bg-[#181B22]">
                  <div className="p-3.5 text-center">
                    <div className="font-mono text-lg font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums leading-tight">
                      {recapData.prayersTotal}
                      <span className="text-xs font-normal text-[#5F6368] dark:text-[#9AA0A6]">
                        /{recapData.prayersPossible}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-1">
                      Sholat ({recapData.prayersPercent}%)
                    </div>
                  </div>

                  <div className="p-3.5 text-center">
                    <div className="font-mono text-lg font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums leading-tight">
                      {recapData.activeDays}
                      <span className="text-xs font-normal text-[#5F6368] dark:text-[#9AA0A6]">
                        /{recapData.daysCount}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-1">
                      Hari Aktif
                    </div>
                  </div>

                  <div className="p-3.5 text-center">
                    <div className="font-mono text-lg font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums leading-tight">
                      {recapData.tilawahPages}
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-1">
                      Hal Tilawah
                    </div>
                  </div>
                </div>

                {/* 7-Day Vertical Consistency Bar Chart */}
                {recapRange === 'week' && (
                  <div className="pt-5 border-t border-[#F1F3F4] dark:border-white/[0.07]">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium text-[#202124] dark:text-[#E8EAED]">
                        Grafik 7 Hari
                      </span>
                      <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                        Ketuk hari untuk koreksi
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-2 items-end h-28 pt-1">
                      {recapData.dailyBars.map((bar) => {
                        const isBarToday = bar.iso === todayIso
                        const heightPct = Math.max(bar.hasAny ? 16 : 6, bar.overallPercent)
                        return (
                          <button
                            key={bar.iso}
                            type="button"
                            onClick={() => onOpenChecklistForDate?.(bar.iso)}
                            aria-label={`${bar.weekdayShort} ${bar.dayNum}: ${bar.prayerCount} dari 5 sholat (${bar.overallPercent}%)`}
                            className="flex flex-col items-center gap-1.5 h-full justify-end group cursor-pointer"
                          >
                            <span className="font-mono text-[11px] text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                              {bar.prayerCount}
                            </span>
                            <div className="w-full max-w-[20px] flex-1 bg-[#F8F9FA] dark:bg-[#181B22] border border-[#F1F3F4] dark:border-white/[0.07] rounded-md overflow-hidden flex items-end">
                              <div
                                className={`w-full rounded-t-sm transition-[height,background-color] duration-300 ${
                                  bar.hasAny
                                    ? isBarToday
                                      ? 'bg-[#4285F4]'
                                      : 'bg-[#202124] dark:bg-[#E8EAED] group-hover:bg-[#4285F4]'
                                    : 'bg-[#DADCE0] dark:bg-[#3C4043]'
                                }`}
                                style={{ height: `${heightPct}%` }}
                              />
                            </div>
                            <span
                              className={`text-[11px] leading-none ${
                                isBarToday
                                  ? 'font-semibold text-[#1A73E8] dark:text-[#8AB4F8]'
                                  : 'font-medium text-[#5F6368] dark:text-[#9AA0A6]'
                              }`}
                            >
                              {bar.weekdayShort}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Per-Prayer 5-Waktu Breakdown */}
                <div className="pt-5 border-t border-[#F1F3F4] dark:border-white/[0.07] space-y-3">
                  <div className="text-sm font-medium text-[#202124] dark:text-[#E8EAED]">
                    Rincian Sholat 5 Waktu
                  </div>
                  <div className="space-y-2.5">
                    {PRAYER_LABELS.map((p) => {
                      const done = recapData.prayerBreakdown[p.key]
                      const ratio =
                        recapData.daysCount > 0 ? Math.min(1, done / recapData.daysCount) : 0
                      return (
                        <div key={p.key} className="flex items-center gap-3">
                          <span className="w-16 text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
                            {p.label}
                          </span>
                          <div className="flex-1 h-[4px] rounded-full bg-[#F1F3F4] dark:bg-[#222630] overflow-hidden">
                            <div
                              className="w-full h-full rounded-full bg-[#202124] dark:bg-[#E8EAED] origin-left transition-transform duration-300"
                              style={{ transform: `scaleX(${ratio})` }}
                            />
                          </div>
                          <span className="w-12 text-right font-mono text-xs font-semibold text-[#202124] dark:text-[#E8EAED] tabular-nums shrink-0">
                            {done}/{recapData.daysCount}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Custom Amals Progress Summary */}
                {recapData.customAmalStats.length > 0 && (
                  <div className="pt-5 border-t border-[#F1F3F4] dark:border-white/[0.07] space-y-3">
                    <div className="text-sm font-medium text-[#202124] dark:text-[#E8EAED]">
                      Amal Tambahan
                    </div>
                    <div className="space-y-3">
                      {recapData.customAmalStats.map((stat) => {
                        const ratio =
                          recapData.daysCount > 0
                            ? Math.min(1, stat.completedDays / recapData.daysCount)
                            : 0
                        return (
                          <div key={stat.id} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-medium text-[#202124] dark:text-[#E8EAED] truncate">
                                {stat.name}
                              </span>
                              <span className="font-mono text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] shrink-0 tabular-nums">
                                {stat.summaryLabel}
                              </span>
                            </div>
                            <div className="w-full h-[4px] rounded-full bg-[#F1F3F4] dark:bg-[#222630] overflow-hidden">
                              <div
                                className="w-full h-full rounded-full bg-[#4285F4] origin-left transition-transform duration-300"
                                style={{ transform: `scaleX(${ratio})` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                <p className="text-xs text-center text-[#5F6368] dark:text-[#9AA0A6] pt-4 border-t border-[#F1F3F4] dark:border-white/[0.07] leading-relaxed">
                  Rekap ini alat bantu muhasabah &amp; menjaga konsistensi, bukan ukuran diterimanya amal.
                </p>
              </>
            )}
          </div>
        )}

        {/* TAB 2: HARI BESAR ISLAM — Exact GDG Event History Flat Hairline Rows */}
        {activeSubTab === 'events' &&
          (displayedEvents.length > 0 ? (
            <div>
              {monthEvents.length === 0 && (
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mb-3">
                  Tidak ada hari besar Islam di {GREGORIAN_MONTH_NAMES_ID[viewMonth]} {viewYear}. Menampilkan jadwal tahun ini:
                </p>
              )}
              <div className="divide-y divide-[#F1F3F4] dark:divide-white/[0.07] border-t border-[#F1F3F4] dark:border-white/[0.07]">
                {displayedEvents.map((ev) => {
                  const p = parseIsoParts(ev.gregorian)
                  const wd = getWeekdayNameId(ev.gregorian)
                  const hijriLabel = formatHijriIsoToLabel(ev.hijri)
                  return (
                    <div
                      key={`${ev.event}-${ev.gregorian}`}
                      className="py-4 px-3 -mx-3 rounded-xl flex items-start gap-4 hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="w-12 shrink-0 pt-0.5">
                        <span className="block text-xs font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums">
                          {GREGORIAN_MONTH_SHORT_ID[p.month]} {p.day}
                        </span>
                        <span className="text-[11px] font-mono text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                          {p.year}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div
                          className={`text-[15px] font-semibold leading-snug ${
                            ev.isPast
                              ? 'text-[#5F6368] dark:text-[#9AA0A6]'
                              : 'text-[#202124] dark:text-[#E8EAED]'
                          }`}
                        >
                          {ev.name}
                        </div>
                        <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                          {wd.name} · {hijriLabel}
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full border font-mono text-[11px] font-medium shrink-0 ${
                          ev.isPast
                            ? 'border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22] text-[#5F6368] dark:text-[#9AA0A6]'
                            : ev.daysLeft === 0
                              ? 'border-[#CEEAD6] dark:border-[#34A853]/30 bg-white dark:bg-[#181B22] text-[#137333] dark:text-[#81C995]'
                              : 'border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED]'
                        }`}
                      >
                        {ev.isPast
                          ? 'Lewat'
                          : ev.daysLeft === 0
                            ? 'Hari ini'
                            : `${ev.daysLeft} hr`}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <p className="text-xs text-center text-[#5F6368] dark:text-[#9AA0A6] py-6">
              Memuat daftar hari besar Islam...
            </p>
          ))}

        {/* TAB 3: PUASA SUNNAH — Exact GDG Event History Flat Hairline Rows */}
        {activeSubTab === 'puasa' &&
          (sunnahFastingDays.length > 0 ? (
            <div className="divide-y divide-[#F1F3F4] dark:divide-white/[0.07] border-t border-[#F1F3F4] dark:border-white/[0.07]">
              {sunnahFastingDays.map((d) => (
                <button
                  key={d.gregorian}
                  type="button"
                  onClick={() => setSelectedIso(d.gregorian)}
                  className="w-full py-4 px-3 -mx-3 flex items-start gap-4 text-left cursor-pointer hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] rounded-xl transition-colors"
                >
                  <div className="w-12 shrink-0 pt-0.5">
                    <span className="block text-xs font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums">
                      {GREGORIAN_MONTH_SHORT_ID[d.gregorianMonth]} {d.gregorianDay}
                    </span>
                    <span className="text-[11px] font-mono text-[#5F6368] dark:text-[#9AA0A6]">
                      {d.pasaran}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED] leading-snug">
                      {d.fastingLabels.join(' · ')}
                    </div>
                    <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                      {d.weekday} · {d.hijriFullLabel}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-center text-[#5F6368] dark:text-[#9AA0A6] py-6">
              Tidak ada jadwal puasa sunnah di bulan ini.
            </p>
          ))}
      </section>

      <footer className="pt-6 border-t border-[#F1F3F4] dark:border-white/[0.07] font-mono text-[11px] text-center text-[#5F6368] dark:text-[#9AA0A6]">
        Sumber resmi: Neo MABIMS · Kementerian Agama RI (mabims.dev)
      </footer>
    </div>
  )
}
