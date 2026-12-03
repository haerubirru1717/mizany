import React, { useState, useEffect, useMemo } from 'react'
import { Plus, Minus, Bookmark, Link2, Check, ExternalLink, Moon, ArrowRight } from 'lucide-react'
import {
  SURAHS,
  TOTAL_MUSHAF_PAGES,
  TOTAL_JUZ,
  JUZ_START_PAGES,
  getSurah,
  juzEndPage,
  juzOfPage,
  locateAyah,
  kemenagReaderUrl,
} from '../data/quranMeta'
import { computeKhatamPagesPerDay, type RamadanContext } from '../utils/ramadan'
import { type SkyThemeSpec } from '../utils/skyTheme'

interface QuranViewProps {
  dailyTarget: number
  pagesReadToday: number
  totalPagesRead: number
  last7Pages?: { iso: string; pages: number }[]
  linkedAmalName?: string
  ramadan?: RamadanContext
  skyTheme?: SkyThemeSpec
  onChangePagesToday: (nextPages: number) => void
  onChangeDailyTarget?: (nextTarget: number) => void
  onAddToChecklist?: () => void
}

const TARGET_PRESETS = [4, 10, 20]
const LEGACY_LAST_READ_KEY = 'mizany_last_read_quran'
const LAST_READ_KEY = 'mizany_last_read_quran_v2'
const DAY_LABELS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

interface LastRead {
  surah: number
  ayah: number
}

const normalizeName = (value: string) => value.toLowerCase().replace(/[^a-z]/g, '')

/** Best-effort migration of the old free-text bookmark (e.g. "Al-Baqarah : 183"). */
function parseLegacyNote(note: string): LastRead | null {
  const normalized = normalizeName(note)
  if (!normalized) return null
  const match = [...SURAHS]
    .sort((a, b) => normalizeName(b.name).length - normalizeName(a.name).length)
    .find((s) => normalized.includes(normalizeName(s.name)))
  if (!match) return null
  const num = Number(note.match(/\d+/)?.[0] ?? 1)
  const ayah = Math.min(match.ayahCount, Math.max(1, num || 1))
  return { surah: match.number, ayah }
}

const clampInt = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(value)))

export const QuranView: React.FC<QuranViewProps> = ({
  dailyTarget,
  pagesReadToday,
  totalPagesRead,
  last7Pages,
  linkedAmalName,
  ramadan,
  onChangePagesToday,
  onChangeDailyTarget,
  onAddToChecklist,
}) => {
  // ---------- Penanda terakhir dibaca ----------
  const [lastRead, setLastRead] = useState<LastRead | null>(null)
  const [ayahInput, setAyahInput] = useState('')
  const [legacyNote, setLegacyNote] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LAST_READ_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as LastRead
        const meta = getSurah(parsed?.surah)
        if (meta) {
          const ayah = clampInt(Number(parsed.ayah) || 1, 1, meta.ayahCount)
          setLastRead({ surah: meta.number, ayah })
          setAyahInput(String(ayah))
          return
        }
      }
      const legacy = localStorage.getItem(LEGACY_LAST_READ_KEY)
      if (legacy) {
        const migrated = parseLegacyNote(legacy)
        if (migrated) {
          setLastRead(migrated)
          setAyahInput(String(migrated.ayah))
          localStorage.setItem(LAST_READ_KEY, JSON.stringify(migrated))
        } else {
          setLegacyNote(legacy)
        }
      }
    } catch {}
  }, [])

  const persistLastRead = (next: LastRead) => {
    setLastRead(next)
    try {
      localStorage.setItem(LAST_READ_KEY, JSON.stringify(next))
    } catch {}
  }

  const handleSelectSurah = (value: string) => {
    const meta = getSurah(Number(value))
    if (!meta) return
    persistLastRead({ surah: meta.number, ayah: 1 })
    setAyahInput('1')
  }

  const handleAyahChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 3)
    setAyahInput(digits)
    const meta = lastRead ? getSurah(lastRead.surah) : undefined
    const num = Number(digits)
    if (meta && num >= 1 && num <= meta.ayahCount) {
      persistLastRead({ surah: meta.number, ayah: num })
    }
  }

  const handleAyahBlur = () => {
    if (!lastRead) return
    const meta = getSurah(lastRead.surah)
    if (!meta) return
    const ayah = clampInt(Number(ayahInput) || lastRead.ayah, 1, meta.ayahCount)
    setAyahInput(String(ayah))
    if (ayah !== lastRead.ayah) persistLastRead({ surah: meta.number, ayah })
  }

  const lastReadMeta = lastRead ? getSurah(lastRead.surah) : undefined
  const lastReadLocation = lastRead ? locateAyah(lastRead.surah, lastRead.ayah) : null

  // ---------- Khatam progress (real Juz boundaries) ----------
  const khatamCycle = Math.floor(totalPagesRead / TOTAL_MUSHAF_PAGES) + 1
  const pagesInCurrentCycle = totalPagesRead % TOTAL_MUSHAF_PAGES
  const displayPages =
    totalPagesRead > 0 && pagesInCurrentCycle === 0 ? TOTAL_MUSHAF_PAGES : pagesInCurrentCycle
  const cycleComplete = displayPages >= TOTAL_MUSHAF_PAGES
  const currentJuz = cycleComplete ? TOTAL_JUZ : juzOfPage(displayPages + 1)
  const currentJuzStart = JUZ_START_PAGES[currentJuz - 1]
  const currentJuzEnd = juzEndPage(currentJuz)
  const currentJuzLength = currentJuzEnd - currentJuzStart + 1
  const pagesIntoCurrentJuz = Math.max(0, displayPages - currentJuzStart + 1)
  const pagesLeftInJuz = Math.max(0, currentJuzEnd - displayPages)
  const completedJuz = cycleComplete
    ? TOTAL_JUZ
    : Number((currentJuz - 1 + pagesIntoCurrentJuz / currentJuzLength).toFixed(1))
  const khatamPercent = Math.min(100, Math.round((displayPages / TOTAL_MUSHAF_PAGES) * 100))
  const pagesToKhatam = TOTAL_MUSHAF_PAGES - displayPages
  const daysToKhatam = dailyTarget > 0 ? Math.ceil(pagesToKhatam / dailyTarget) : null

  const juzSegments = useMemo(
    () =>
      Array.from({ length: TOTAL_JUZ }, (_, i) => {
        const start = JUZ_START_PAGES[i]
        const end = juzEndPage(i + 1)
        const fill = (Math.min(end, displayPages) - (start - 1)) / (end - start + 1)
        return Math.max(0, Math.min(1, fill))
      }),
    [displayPages]
  )

  // ---------- Tilawah hari ini ----------
  const todayPercent =
    dailyTarget > 0 ? Math.min(100, Math.round((pagesReadToday / dailyTarget) * 100)) : 0
  const reachedTargetToday = pagesReadToday >= dailyTarget
  const perPrayer = dailyTarget >= 5 ? Math.ceil(dailyTarget / 5) : null

  const [editingPages, setEditingPages] = useState(false)
  const [pagesDraft, setPagesDraft] = useState('')

  const startEditPages = () => {
    setPagesDraft(String(pagesReadToday))
    setEditingPages(true)
  }

  const commitPages = () => {
    const num = Number(pagesDraft)
    if (pagesDraft !== '' && Number.isFinite(num)) {
      onChangePagesToday(clampInt(num, 0, TOTAL_MUSHAF_PAGES))
    }
    setEditingPages(false)
  }

  const isCustomTarget = !TARGET_PRESETS.includes(dailyTarget)
  const [editingTarget, setEditingTarget] = useState(false)
  const [targetDraft, setTargetDraft] = useState('')

  const commitTarget = () => {
    const num = Number(targetDraft)
    if (onChangeDailyTarget && targetDraft !== '' && num >= 1) {
      onChangeDailyTarget(clampInt(num, 1, TOTAL_MUSHAF_PAGES))
    }
    setEditingTarget(false)
  }

  // ---------- 7 hari terakhir ----------
  const weekTotal = (last7Pages ?? []).reduce((sum, d) => sum + d.pages, 0)
  const weekMax = Math.max(dailyTarget, ...(last7Pages ?? []).map((d) => d.pages), 1)

  const scrollToTilawah = () => {
    document.getElementById('tilawah-section')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="pb-10">
      {/* Pure White + .bg-dots GDG Editorial Hero */}
      <section className="relative -mx-4 px-4 pt-24 pb-10 overflow-hidden" aria-label="Progres khatam Al-Qur'an">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots opacity-70 dark:opacity-45 z-0"
        />

        <div className="relative z-10 flex flex-col items-start text-left">
          {/* Announcement Pill */}
          <div className="mb-7 inline-flex max-w-full items-center gap-2 rounded-full border border-[#4285F4]/25 dark:border-[#8AB4F8]/25 bg-white/90 dark:bg-[#181B22]/90 px-3 py-1.5 text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
            <span className="rounded-full bg-[#1A73E8] px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0 tabular-nums">
              {cycleComplete ? 'Khatam' : `Juz ${currentJuz}`}
            </span>
            <span className="font-mono tabular-nums truncate">
              {displayPages}/{TOTAL_MUSHAF_PAGES} hal · {khatamCycle > 1 ? `Putaran ${khatamCycle} · ` : ''}{khatamPercent}%
            </span>
          </div>

          {/* Massive Left-Aligned Display Typography */}
          <h1 className="text-[44px] sm:text-[50px] font-bold text-[#202124] dark:text-[#E8EAED] leading-[1.03] tracking-[-0.03em] mb-5 tabular-nums">
            {completedJuz}
            <br />
            dari 30
            <br />
            <span className="text-[#4285F4] dark:text-[#8AB4F8]">Juz Khatam.</span>
          </h1>

          {/* Calm Light Lead Copy */}
          <p className="text-[15px] text-[#5F6368] dark:text-[#9AA0A6] font-light leading-relaxed max-w-sm mb-6">
            {cycleComplete ? (
              'Alhamdulillah, 604 halaman Mushaf tuntas. Siap memulai putaran baru.'
            ) : (
              <>
                {currentJuz < TOTAL_JUZ
                  ? `${pagesLeftInJuz} halaman lagi menuju Juz ${currentJuz + 1}. `
                  : `${pagesLeftInJuz} halaman lagi menuju khatam. `}
                {daysToKhatam !== null
                  ? `Perkiraan khatam ± ${daysToKhatam} hari dengan ${dailyTarget} hal/hari.`
                  : ''}
              </>
            )}
          </p>

          {/* 30-Segment Minimalist Juz Map directly on white */}
          <div className="w-full mb-7">
            <div
              className="grid grid-cols-[repeat(30,minmax(0,1fr))] gap-[3px]"
              role="img"
              aria-label={`Peta Juz: ${Math.floor(completedJuz)} Juz selesai dari 30`}
            >
              {juzSegments.map((fill, i) => (
                <div key={i} className="h-2 rounded-[2px] bg-[#F1F3F4] dark:bg-[#222630] overflow-hidden">
                  <div
                    className="w-full h-full bg-[#4285F4] origin-left transition-transform duration-300"
                    style={{ transform: `scaleX(${fill})` }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between font-mono text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-1.5 tabular-nums">
              <span>Juz 1</span>
              <span>Juz 15</span>
              <span>Juz 30</span>
            </div>
          </div>

          {/* Two GDG Pill CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToTilawah}
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium inline-flex items-center gap-2 transition-[background-color,transform] active:scale-[0.98] cursor-pointer"
            >
              <span>Catat Tilawah</span>
              <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
            </button>

            <a
              href={lastRead ? kemenagReaderUrl(lastRead.surah, lastRead.ayah) : 'https://quran.kemenag.go.id/'}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-6 py-3 rounded-full bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED] border border-[#E5E7EB] dark:border-white/15 hover:bg-[#F8F9FA] dark:hover:bg-[#222630] text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <span>Buka Mushaf</span>
              <ExternalLink size={14} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Tilawah Hari Ini (Open White Editorial Section) */}
      <section
        id="tilawah-section"
        className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
        aria-label="Tilawah hari ini"
      >
        <div className="flex items-end justify-between gap-3 mb-5">
          <h2 className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]">
            Tilawah
            <br />
            Hari Ini
          </h2>
          <span className="font-mono text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] tabular-nums pb-1">
            Target <strong className="text-[#202124] dark:text-[#E8EAED]">{dailyTarget} hal</strong> ({todayPercent}%)
          </span>
        </div>

        <div
          className="w-full h-[3px] rounded-full bg-[#F1F3F4] dark:bg-[#222630] overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={todayPercent}
          aria-label="Progres target tilawah hari ini"
        >
          <div
            className={`w-full h-full rounded-full origin-left transition-transform duration-300 ${
              reachedTargetToday ? 'bg-[#34A853]' : 'bg-[#4285F4]'
            }`}
            style={{ transform: `scaleX(${todayPercent / 100})` }}
          />
        </div>

        {/* Open Stepper */}
        <div className="flex items-center justify-center gap-7 pt-8 pb-4">
          <button
            type="button"
            onClick={() => onChangePagesToday(Math.max(0, pagesReadToday - 1))}
            disabled={pagesReadToday <= 0}
            className="w-12 h-12 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] flex items-center justify-center text-[#202124] dark:text-[#E8EAED] hover:border-[#202124] dark:hover:border-white/40 disabled:opacity-30 active:scale-[0.97] transition-colors cursor-pointer"
            aria-label="Kurangi 1 halaman"
          >
            <Minus size={18} strokeWidth={1.75} />
          </button>

          <div className="text-center min-w-[112px]">
            {editingPages ? (
              <input
                type="text"
                inputMode="numeric"
                autoFocus
                value={pagesDraft}
                onChange={(e) => setPagesDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
                onBlur={commitPages}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitPages()
                  if (e.key === 'Escape') setEditingPages(false)
                }}
                aria-label="Jumlah halaman dibaca hari ini"
                className="w-[96px] text-5xl font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums leading-none text-center bg-[#F8F9FA] dark:bg-[#222630] rounded-xl py-1 border border-[#4285F4] focus:outline-none"
              />
            ) : (
              <button
                type="button"
                onClick={startEditPages}
                className="text-5xl font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums leading-none px-3 py-1 rounded-xl hover:bg-[#F8F9FA] dark:hover:bg-[#181B22] cursor-text transition-colors"
                aria-label={`${pagesReadToday} halaman selesai. Ketuk untuk mengetik jumlah halaman`}
              >
                {pagesReadToday}
              </button>
            )}
            <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-2">
              {editingPages ? 'ketik lalu Enter' : 'halaman selesai'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangePagesToday(pagesReadToday + 1)}
            className="w-12 h-12 rounded-full bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] flex items-center justify-center hover:opacity-90 active:scale-[0.97] transition-transform cursor-pointer"
            aria-label="Tambah 1 halaman"
          >
            <Plus size={18} strokeWidth={2} />
          </button>
        </div>

        <p
          className={`text-center text-xs pb-6 ${
            reachedTargetToday
              ? 'text-[#137333] dark:text-[#81C995] font-medium'
              : 'text-[#5F6368] dark:text-[#9AA0A6] font-light'
          }`}
        >
          {reachedTargetToday
            ? 'Alhamdulillah, target hari ini tercapai'
            : perPrayer
              ? `Tips: cukup ± ${perPrayer} hal tiap selesai sholat fardhu`
              : `Kurang ${dailyTarget - pagesReadToday} hal lagi`}
        </p>

        {/* Quick Increment & Capai Target Pills */}
        <div className="grid grid-cols-3 gap-2.5 pt-5 border-t border-[#F1F3F4] dark:border-white/[0.07]">
          <button
            type="button"
            onClick={() => onChangePagesToday(pagesReadToday + 2)}
            className="min-h-[42px] py-2 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:border-[#202124] dark:hover:border-white/40 active:scale-[0.97] cursor-pointer transition-colors"
          >
            +2 Hal
          </button>
          <button
            type="button"
            onClick={() => onChangePagesToday(pagesReadToday + 4)}
            className="min-h-[42px] py-2 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:border-[#202124] dark:hover:border-white/40 active:scale-[0.97] cursor-pointer transition-colors"
          >
            +4 Hal
          </button>
          <button
            type="button"
            onClick={() => onChangePagesToday(Math.max(pagesReadToday, dailyTarget))}
            disabled={reachedTargetToday}
            className={`min-h-[42px] py-2 rounded-full text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
              reachedTargetToday
                ? 'bg-[#E6F4EA] dark:bg-[#34A853]/15 text-[#137333] dark:text-[#81C995] cursor-default'
                : 'bg-[#1A73E8] text-white hover:bg-[#1557B0] active:scale-[0.97]'
            }`}
          >
            {reachedTargetToday && <Check size={14} strokeWidth={2} aria-hidden="true" />}
            <span>{reachedTargetToday ? 'Tercapai' : 'Capai Target'}</span>
          </button>
        </div>

        {/* Inline daily target selector */}
        {onChangeDailyTarget && (
          <div className="mt-5 pt-5 border-t border-[#F1F3F4] dark:border-white/[0.07] flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
              Target harian
            </span>
            <div className="flex items-center gap-1.5">
              {TARGET_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeDailyTarget(preset)}
                  aria-pressed={dailyTarget === preset}
                  className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium tabular-nums whitespace-nowrap cursor-pointer transition-colors ${
                    dailyTarget === preset
                      ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                      : 'bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124]'
                  }`}
                >
                  {preset} hal
                </button>
              ))}
              {editingTarget ? (
                <input
                  type="text"
                  inputMode="numeric"
                  autoFocus
                  value={targetDraft}
                  onChange={(e) => setTargetDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
                  onBlur={commitTarget}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitTarget()
                    if (e.key === 'Escape') setEditingTarget(false)
                  }}
                  placeholder="hal"
                  aria-label="Target harian khusus (halaman)"
                  className="w-[56px] min-h-[34px] px-2 py-1 rounded-full font-mono text-xs font-semibold tabular-nums text-center text-[#202124] dark:text-[#E8EAED] bg-[#F8F9FA] dark:bg-[#222630] border border-[#4285F4] focus:outline-none"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTargetDraft(isCustomTarget ? String(dailyTarget) : '')
                    setEditingTarget(true)
                  }}
                  aria-pressed={isCustomTarget}
                  aria-label="Atur target harian sendiri"
                  className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium tabular-nums whitespace-nowrap cursor-pointer transition-colors ${
                    isCustomTarget
                      ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                      : 'bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124]'
                  }`}
                >
                  {isCustomTarget ? `${dailyTarget} hal` : 'Lain'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Ramadan 30-day Khatam Pace Calculator */}
        {ramadan?.isActive && onChangeDailyTarget && (
          <div className="mt-5 pt-5 border-t border-[#F1F3F4] dark:border-white/[0.07] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                <Moon size={14} strokeWidth={1.75} className="text-[#5F6368] dark:text-[#9AA0A6]" aria-hidden="true" />
                <span>Target Khatam Ramadan</span>
              </div>
              <span className="font-mono text-[11px] text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                Sisa {ramadan.daysRemaining} hari
              </span>
            </div>

            {(() => {
              const remainingForKhatam = cycleComplete ? TOTAL_MUSHAF_PAGES : pagesToKhatam
              const chaseTarget = computeKhatamPagesPerDay(remainingForKhatam, ramadan.daysRemaining)
              const ramadanPlans = [
                { key: 'chase', label: 'Sesuai sisa hari', pages: chaseTarget },
                { key: '1x', label: '1× Khatam', pages: 20 },
                { key: '2x', label: '2× Khatam', pages: 40 },
              ]
              return (
                <div className="grid grid-cols-3 gap-2">
                  {ramadanPlans.map((plan) => {
                    const active = dailyTarget === plan.pages
                    return (
                      <button
                        key={plan.key}
                        type="button"
                        onClick={() => onChangeDailyTarget(plan.pages)}
                        aria-pressed={active}
                        className={`min-h-[50px] px-2 py-2 rounded-xl border text-center flex flex-col items-center justify-center transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#202124] dark:bg-[#E8EAED] border-[#202124] dark:border-[#E8EAED] text-white dark:text-[#111317]'
                            : 'bg-white dark:bg-[#181B22] border-[#E5E7EB] dark:border-white/10 text-[#202124] dark:text-[#E8EAED] hover:border-[#202124]/40'
                        }`}
                      >
                        <span className="text-[11px] font-medium leading-tight">{plan.label}</span>
                        <span
                          className={`font-mono text-xs font-semibold tabular-nums mt-0.5 ${
                            active ? 'opacity-85' : 'text-[#5F6368] dark:text-[#9AA0A6]'
                          }`}
                        >
                          {plan.pages} hal/hr
                        </span>
                      </button>
                    )
                  })}
                </div>
              )
            })()}
          </div>
        )}
      </section>

      {/* Section 3: Terakhir Dibaca (Single GDG Flat Bordered Card) */}
      <section
        className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
        aria-label="Penanda terakhir dibaca"
      >
        <div className="mb-6">
          <h2 className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]">
            Terakhir
            <br />
            Dibaca
          </h2>
          <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
            {lastReadMeta
              ? `${lastReadMeta.meaning} · ${lastReadMeta.ayahCount} ayat · ${lastReadMeta.place}`
              : 'Tandai surat dan ayat terakhir agar mudah melanjutkan bacaan.'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22] p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
              <div className="p-1.5 rounded-lg bg-[#F8F9FA] dark:bg-[#222630] text-[#3C4043] dark:text-[#BDC1C6]">
                <Bookmark size={15} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <span>Penanda Mushaf</span>
            </div>
            {lastReadLocation && (
              <span className="px-2.5 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#222630] text-[#202124] dark:text-[#E8EAED] font-mono text-[11px] font-medium tabular-nums shrink-0">
                Hal. {lastReadLocation.page} · Juz {lastReadLocation.juz}
              </span>
            )}
          </div>

          <div className="flex items-end gap-2.5">
            <div className="flex-1 min-w-0">
              <label
                htmlFor="last-read-surah"
                className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] block mb-1.5"
              >
                Surat
              </label>
              <select
                id="last-read-surah"
                value={lastRead?.surah ?? ''}
                onChange={(e) => handleSelectSurah(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#111317] border border-[#E5E7EB] dark:border-white/15 text-sm font-medium text-[#202124] dark:text-[#E8EAED] focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8] cursor-pointer"
              >
                <option value="" disabled>
                  Pilih surat…
                </option>
                {SURAHS.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-[84px] shrink-0">
              <label
                htmlFor="last-read-ayah"
                className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] block mb-1.5"
              >
                Ayat
              </label>
              <input
                id="last-read-ayah"
                type="text"
                inputMode="numeric"
                value={ayahInput}
                onChange={(e) => handleAyahChange(e.target.value)}
                onBlur={handleAyahBlur}
                disabled={!lastRead}
                placeholder="–"
                aria-describedby="last-read-ayah-range"
                className="w-full min-h-[44px] px-3 rounded-xl bg-white dark:bg-[#111317] border border-[#E5E7EB] dark:border-white/15 font-mono text-sm font-semibold text-[#202124] dark:text-[#E8EAED] text-center tabular-nums focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8] disabled:opacity-50"
              />
            </div>
          </div>
          <p
            id="last-read-ayah-range"
            className="font-mono text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-1.5 text-right tabular-nums"
          >
            {lastReadMeta ? `Ayat 1–${lastReadMeta.ayahCount}` : ''}
          </p>

          {legacyNote && !lastRead && (
            <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-1">
              Catatan lama: <span className="font-semibold text-[#202124] dark:text-[#E8EAED]">{legacyNote}</span>
            </p>
          )}

          <div className="mt-4 pt-4 border-t border-[#F1F3F4] dark:border-white/[0.07]">
            {lastRead ? (
              <a
                href={kemenagReaderUrl(lastRead.surah, lastRead.ayah)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] rounded-full bg-[#1A73E8] text-white text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#1557B0] active:scale-[0.98] transition-[background-color,transform]"
              >
                <span>
                  Lanjut Baca · {lastReadMeta?.name} {lastRead.ayah}
                </span>
                <ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" />
                <span className="sr-only">(membuka Qur&apos;an Kemenag di tab baru)</span>
              </a>
            ) : (
              <a
                href="https://quran.kemenag.go.id/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[44px] rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#222630] text-[#202124] dark:text-[#E8EAED] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F8F9FA] dark:hover:bg-[#292A2D] transition-colors"
              >
                <span>Buka Qur&apos;an Kemenag</span>
                <ExternalLink size={15} strokeWidth={1.75} aria-hidden="true" />
                <span className="sr-only">(tab baru)</span>
              </a>
            )}
            <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] text-center mt-2.5">
              Mushaf resmi Kementerian Agama RI (quran.kemenag.go.id)
            </p>
          </div>
        </div>
      </section>

      {/* Section 4: 7 Hari Terakhir (Open White Bar Chart) */}
      {last7Pages && last7Pages.length > 0 && (
        <section
          className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
          aria-label="Riwayat tilawah 7 hari terakhir"
        >
          <div className="flex items-end justify-between gap-3 mb-7">
            <h2 className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]">
              7 Hari
              <br />
              Terakhir
            </h2>
            <span className="font-mono text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] tabular-nums pb-1">
              Total <strong className="text-[#202124] dark:text-[#E8EAED]">{weekTotal} hal</strong>
            </span>
          </div>

          <div
            className="grid grid-cols-7 gap-2.5"
            role="list"
            aria-label="Halaman dibaca 7 hari terakhir"
          >
            {last7Pages.map((day, i) => {
              const isToday = i === last7Pages.length - 1
              const reached = day.pages >= dailyTarget && day.pages > 0
              const height = day.pages > 0 ? Math.max(10, Math.round((day.pages / weekMax) * 100)) : 0
              const [y, m, d] = day.iso.split('-').map(Number)
              const label = DAY_LABELS[new Date(y, m - 1, d).getDay()]
              return (
                <div
                  key={day.iso}
                  role="listitem"
                  aria-label={`${isToday ? 'Hari ini' : label}: ${day.pages} halaman`}
                  className="flex flex-col items-center gap-2"
                >
                  <span
                    className={`font-mono text-[11px] font-medium tabular-nums ${
                      day.pages > 0
                        ? 'text-[#202124] dark:text-[#E8EAED]'
                        : 'text-[#70757A] dark:text-[#80868B]'
                    }`}
                    aria-hidden="true"
                  >
                    {day.pages}
                  </span>
                  <div
                    className="w-full h-20 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#F1F3F4] dark:border-white/[0.07] flex items-end overflow-hidden"
                    aria-hidden="true"
                  >
                    <div
                      className={`w-full rounded-t-md transition-[height] duration-300 ${
                        reached
                          ? 'bg-[#34A853]'
                          : isToday
                            ? 'bg-[#4285F4]'
                            : 'bg-[#202124] dark:bg-[#E8EAED]'
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span
                    className={`text-[11px] ${
                      isToday
                        ? 'text-[#1A73E8] dark:text-[#8AB4F8] font-semibold'
                        : 'text-[#5F6368] dark:text-[#9AA0A6] font-medium'
                    }`}
                    aria-hidden="true"
                  >
                    {isToday ? 'Ini' : label}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="mt-7 pt-5 border-t border-[#F1F3F4] dark:border-white/[0.07]">
            {linkedAmalName ? (
              <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
                <Link2 size={14} strokeWidth={1.75} className="shrink-0 text-[#137333] dark:text-[#81C995]" aria-hidden="true" />
                <span>
                  Tercatat otomatis ke checklist:{' '}
                  <strong className="font-semibold text-[#202124] dark:text-[#E8EAED]">
                    {linkedAmalName}
                  </strong>
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                  Bacaan otomatis masuk progres khatam &amp; streak. Tampilkan juga di Checklist Beranda?
                </p>
                {onAddToChecklist && (
                  <button
                    type="button"
                    onClick={onAddToChecklist}
                    className="min-h-[38px] px-4 py-1.5 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED] text-xs font-medium hover:border-[#202124] shrink-0 cursor-pointer transition-colors"
                  >
                    + Checklist
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
