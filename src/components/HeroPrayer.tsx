import React, { useState, useEffect, useRef } from 'react'
import { MosqueSkyline } from './MosqueSkyline'
import { HeroSkyScene } from './HeroSkyScene'
import { HijriHeroData, toArabicIndic } from '../services/hijriService'
import type { RamadanContext, RamadanPhaseInfo } from '../utils/ramadan'
import { SKY_THEMES, type SkyThemeSpec } from '../utils/skyTheme'
import {
  ArrowRight,
  Clock,
  RotateCw,
  CalendarDays,
  RefreshCw,
  Moon,
} from 'lucide-react'

const ARC_LENGTH = 383.27 // Exact semicircle length for r=122 (Math.PI * 122)

export interface HeroPrayerProps {
  city: string
  gregorianDate?: string
  currentTime?: string
  tzLabel?: 'WIB' | 'WITA' | 'WIT'
  arcProgress?: number
  currentPrayerName?: string
  currentPrayerTime?: string
  nextPrayerName?: string
  nextPrayerTime?: string
  remainingTime?: string
  hijriData?: HijriHeroData | null
  prayerLoadFailed?: boolean
  reminderEnabled?: boolean
  reminderActiveCount?: number
  ramadan?: RamadanContext
  ramadanPhase?: RamadanPhaseInfo | null
  skyTheme?: SkyThemeSpec
  onToggleReminder?: () => void
  onRetryPrayer?: () => void
  onOpenPrayerDetail?: () => void
  onOpenCalendar?: () => void
  onScrollToChecklist?: () => void
}

/**
 * Pure White + .bg-dots GDG Cloud Jakarta Editorial Hero.
 * First fold is 100% crisp white canvas, announcement pill, bold left-aligned
 * display typography with one Google Blue (#4285F4) accent line, light gray
 * description, and two spacious pill CTAs.
 */
export const HeroPrayer: React.FC<HeroPrayerProps> = ({
  city,
  gregorianDate,
  tzLabel,
  nextPrayerName,
  nextPrayerTime,
  remainingTime,
  hijriData,
  prayerLoadFailed,
  ramadan,
  ramadanPhase,
  onRetryPrayer,
  onOpenPrayerDetail,
  onOpenCalendar,
  onScrollToChecklist,
}) => {
  const now = new Date()
  const fallbackTodayWeekday = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const displayHijriDate = hijriData?.formattedDate || fallbackTodayWeekday
  const displayGregorianDate = hijriData?.today?.gregorianLabel || gregorianDate || fallbackTodayWeekday

  const hasLivePrayer = Boolean(!prayerLoadFailed && nextPrayerName && nextPrayerTime)

  return (
    <section
      className="relative -mx-4 px-4 pt-24 pb-10 overflow-hidden"
      aria-label="Ringkasan waktu sholat hari ini"
    >
      {/* GDG Cloud Jakarta masked dot-grid canvas behind Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dots opacity-70 dark:opacity-45 z-0"
      />

      <div className="relative z-10 flex flex-col items-start text-left">
        {/* Announcement Pill — exact GDG DevFest pill grammar */}
        <button
          type="button"
          onClick={() => (hijriData ? onOpenCalendar?.() : onOpenPrayerDetail?.())}
          className="group mb-7 inline-flex max-w-full items-center gap-2 rounded-full border border-[#4285F4]/25 dark:border-[#8AB4F8]/25 bg-white/90 dark:bg-[#181B22]/90 px-3 py-1.5 text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:bg-[#4285F4]/5 dark:hover:bg-[#4285F4]/10 transition-colors cursor-pointer"
        >
          <span className="rounded-full bg-[#1A73E8] px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0">
            {ramadan?.isActive ? `Ramadan ${ramadan.dayOfRamadan}` : 'Hijriah'}
          </span>
          <span className="truncate">{displayHijriDate}</span>
          <ArrowRight
            size={14}
            strokeWidth={2}
            className="text-[#1A73E8] dark:text-[#8AB4F8] shrink-0 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>

        {/* Massive Left-Aligned Display Typography (GDG "Learn. Connect. and Grow.") */}
        <h1 className="text-[44px] sm:text-[50px] font-bold text-[#202124] dark:text-[#E8EAED] leading-[1.03] tracking-[-0.03em] mb-5">
          {hasLivePrayer ? (
            <>
              Menuju
              <br />
              {nextPrayerName}.
              <br />
              <span className="text-[#4285F4] dark:text-[#8AB4F8] tabular-nums">
                {nextPrayerTime} {tzLabel || 'WIB'}.
              </span>
            </>
          ) : (
            <>
              Timbang
              <br />
              Amal.
              <br />
              <span className="text-[#4285F4] dark:text-[#8AB4F8]">Hari Ini.</span>
            </>
          )}
        </h1>

        {/* Calm Light-Weight Lead Copy */}
        <p className="text-[15px] text-[#5F6368] dark:text-[#9AA0A6] font-light leading-relaxed max-w-sm mb-8">
          {prayerLoadFailed ? (
            <>
              Jadwal Kemenag RI untuk <span className="text-[#202124] dark:text-[#E8EAED] font-normal">{city}</span> sedang offline. Kamu tetap bisa mencatat amal harianmu.
            </>
          ) : hasLivePrayer ? (
            <>
              Sisa{' '}
              <span className="font-mono font-medium text-[#202124] dark:text-[#E8EAED] tabular-nums">
                {remainingTime || '--:--:--'}
              </span>{' '}
              di {city}.{' '}
              {ramadan?.isActive && ramadanPhase
                ? `Imsak ${ramadanPhase.imsakTime} · Berbuka ${ramadanPhase.maghribTime}.`
                : `${displayGregorianDate}.`}
            </>
          ) : (
            <>
              Memuat jadwal resmi Bimas Islam Kemenag RI untuk {city}. {displayGregorianDate}.
            </>
          )}
        </p>

        {/* Two Spacious GDG Pill CTAs */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onScrollToChecklist?.()}
            className="min-h-[44px] px-6 py-3 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium inline-flex items-center gap-2 transition-[background-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
          >
            <span>Catat Amal</span>
            <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
          </button>

          {prayerLoadFailed && onRetryPrayer ? (
            <button
              type="button"
              onClick={onRetryPrayer}
              className="min-h-[44px] px-6 py-3 rounded-full bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED] border border-[#E5E7EB] dark:border-white/15 hover:bg-[#F8F9FA] dark:hover:bg-[#222630] text-sm font-medium inline-flex items-center gap-2 transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
            >
              <RefreshCw size={14} strokeWidth={2} aria-hidden="true" />
              <span>Muat Ulang</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenPrayerDetail?.()}
              className="min-h-[44px] px-6 py-3 rounded-full bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED] border border-[#E5E7EB] dark:border-white/15 hover:bg-[#F8F9FA] dark:hover:bg-[#222630] text-sm font-medium inline-flex items-center gap-2 transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] cursor-pointer"
            >
              <span>Jadwal Lengkap</span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

/**
 * Living Sky Spotlight Card — styled after GDG Cloud Jakarta's "Upcoming Events"
 * DevFest highlight card: rich atmospheric visual window on top (with Living Sky
 * 6-phase animation, Mosque Skyline, semicircular progress arc & Hijri flip)
 * paired with a clean zero-shadow white editorial card body below.
 */
export const LivingSkySpotlightCard: React.FC<HeroPrayerProps> = ({
  city,
  currentTime,
  tzLabel,
  arcProgress,
  currentPrayerName,
  currentPrayerTime,
  nextPrayerName,
  nextPrayerTime,
  remainingTime,
  hijriData,
  prayerLoadFailed,
  ramadan,
  ramadanPhase,
  skyTheme,
  onRetryPrayer,
  onOpenPrayerDetail,
  onOpenCalendar,
}) => {
  const activeSky = skyTheme || SKY_THEMES.classic
  const hasRealProgress = typeof arcProgress === 'number'
  const clampedProgress = hasRealProgress ? Math.max(0, Math.min(1, arcProgress)) : 0
  const targetOffset = hasRealProgress
    ? Number((ARC_LENGTH * (1 - clampedProgress)).toFixed(2))
    : ARC_LENGTH

  const [animatedOffset, setAnimatedOffset] = useState(ARC_LENGTH)
  const [isSettled, setIsSettled] = useState(false)
  const [showHijriFace, setShowHijriFace] = useState(false)
  const [isPageHidden, setIsPageHidden] = useState(false)
  const latestTargetOffsetRef = useRef(targetOffset)
  latestTargetOffsetRef.current = targetOffset

  useEffect(() => {
    const onVisibility = () => setIsPageHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    if (!hasRealProgress) return
    const startTimer = setTimeout(() => setAnimatedOffset(latestTargetOffsetRef.current), 80)
    const settleTimer = setTimeout(() => setIsSettled(true), 1480)
    return () => {
      clearTimeout(startTimer)
      clearTimeout(settleTimer)
    }
  }, [hasRealProgress])

  useEffect(() => {
    if (!hasRealProgress || !isSettled) return
    setAnimatedOffset(targetOffset)
  }, [hasRealProgress, isSettled, targetOffset])

  const echoMid = Number(Math.max(0, animatedOffset - 3).toFixed(2))
  const echoEnd = Number(Math.max(0, animatedOffset - 22).toFixed(2))
  const showActiveStroke = hasRealProgress && clampedProgress >= 0.002
  const showWave = isSettled && clampedProgress >= 0.015
  const showTipEcho = isSettled && clampedProgress >= 0.015 && animatedOffset >= 1
  const arcTransitionClass = isSettled
    ? 'transition-[stroke-dashoffset] duration-700 ease-out'
    : 'transition-[stroke-dashoffset] duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]'

  const now = new Date()
  const displayCurrentTime =
    currentTime ||
    `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22] gdg-card-interactive">
      {/* Top Living Sky Visual Window (GDG DevFest card banner) */}
      <div
        style={{ background: activeSky.gradient }}
        className="relative overflow-hidden text-white px-5 pt-4 pb-4 min-h-[212px] flex flex-col justify-between"
      >
        <HeroSkyScene theme={activeSky} paused={isPageHidden} />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-[4] pointer-events-none"
        />
        <div className={`absolute inset-x-0 bottom-0 z-[3] pointer-events-none ${activeSky.mosqueOpacityClass}`}>
          <MosqueSkyline
            className="w-full h-auto max-h-[108px]"
            windowFill={activeSky.mosqueWindowFill}
          />
        </div>

        {/* Top Row: DevFest-style white frosted pill badge + Flip toggle */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/95 text-[#1A73E8]">
            {showHijriFace ? 'Neo MABIMS' : activeSky.shortLabel}
          </span>

          <button
            type="button"
            onClick={() => setShowHijriFace((v) => !v)}
            className="min-h-[32px] px-3 py-1 rounded-full bg-[#0B1220]/35 border border-white/25 backdrop-blur-md text-white text-[11px] font-medium inline-flex items-center gap-1.5 hover:bg-[#0B1220]/50 transition-colors cursor-pointer"
            aria-label={
              showHijriFace
                ? 'Kembali ke pratinjau waktu sholat'
                : 'Tampilkan ringkasan Kalender Hijriah'
            }
          >
            {showHijriFace ? (
              <>
                <RotateCw size={13} strokeWidth={2} aria-hidden="true" />
                <span>Waktu</span>
              </>
            ) : (
              <>
                <CalendarDays size={13} strokeWidth={2} aria-hidden="true" />
                <span>Hijriah</span>
              </>
            )}
          </button>
        </div>

        {/* Center Visual Content */}
        {!showHijriFace ? (
          <div className="relative z-10 my-2 max-w-[264px] mx-auto w-full">
            <div className="relative">
              <svg
                viewBox="0 0 300 164"
                className="w-full h-auto"
                fill="none"
                aria-hidden="true"
                style={
                  {
                    '--arc-offset': animatedOffset,
                    '--arc-echo-mid': echoMid,
                    '--arc-echo-end': echoEnd,
                  } as React.CSSProperties
                }
              >
                <defs>
                  <linearGradient id="heroGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8BA0F3" />
                    <stop offset="55%" stopColor="#14B8A6" />
                    <stop offset="100%" stopColor="#5EEAD4" />
                  </linearGradient>
                  <mask id="arcFillMask">
                    <path
                      d="M28 154 A122 122 0 0 1 272 154"
                      stroke="#FFFFFF"
                      strokeWidth="15"
                      strokeLinecap="round"
                      strokeDasharray={ARC_LENGTH}
                      strokeDashoffset={animatedOffset}
                      className={arcTransitionClass}
                    />
                  </mask>
                </defs>
                <path
                  d="M28 154 A122 122 0 0 1 272 154"
                  stroke="rgba(255, 255, 255, 0.22)"
                  strokeWidth="15"
                  strokeLinecap="round"
                />
                {showTipEcho && (
                  <path
                    d="M28 154 A122 122 0 0 1 272 154"
                    stroke="url(#heroGrad)"
                    strokeWidth="15"
                    strokeLinecap="round"
                    strokeDasharray={ARC_LENGTH}
                    className="arc-tip-echo"
                  />
                )}
                {showActiveStroke && (
                  <path
                    d="M28 154 A122 122 0 0 1 272 154"
                    stroke="url(#heroGrad)"
                    strokeWidth="15"
                    strokeLinecap="round"
                    strokeDasharray={ARC_LENGTH}
                    strokeDashoffset={animatedOffset}
                    className={arcTransitionClass}
                  />
                )}
                {showWave && (
                  <g mask="url(#arcFillMask)">
                    <path
                      d="M28 154 A122 122 0 0 1 272 154"
                      stroke="rgba(255, 255, 255, 0.36)"
                      strokeWidth="15"
                      strokeLinecap="round"
                      strokeDasharray={ARC_LENGTH}
                      className="arc-wave-transparent"
                    />
                    <path
                      d="M28 154 A122 122 0 0 1 272 154"
                      stroke="url(#heroGrad)"
                      strokeWidth="15.6"
                      strokeLinecap="round"
                      strokeDasharray={ARC_LENGTH}
                      className="arc-wave-color"
                    />
                  </g>
                )}
              </svg>

              <div className="absolute inset-x-0 bottom-0 text-center flex flex-col items-center">
                <div className="text-2xl font-bold tracking-tight leading-tight text-white">
                  {prayerLoadFailed ? 'Jadwal Offline' : nextPrayerName || 'Memuat...'}
                </div>
                {prayerLoadFailed && onRetryPrayer ? (
                  <button
                    type="button"
                    onClick={onRetryPrayer}
                    className="mt-2 px-3.5 py-1 rounded-full bg-white text-[#1A73E8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F8F9FA]"
                  >
                    <RefreshCw size={12} strokeWidth={2} />
                    <span>Muat Ulang</span>
                  </button>
                ) : (
                  <span className="inline-block mt-1.5 px-3 py-0.5 bg-[#0B1220]/35 border border-white/20 backdrop-blur-md rounded-full font-mono text-xs font-semibold tracking-wide tabular-nums text-white">
                    {remainingTime || '--:--:--'}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-2 px-1 flex items-center justify-between text-[11px] leading-tight">
              <div className="flex flex-col items-start">
                <span className="font-medium text-white">{currentPrayerName || '--'}</span>
                <span
                  className="font-mono tabular-nums mt-0.5"
                  style={{ color: activeSky.secondaryTextColor }}
                >
                  {currentPrayerTime || '--:--'}
                </span>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-medium text-white">{nextPrayerName || '--'}</span>
                <span
                  className="font-mono font-semibold tabular-nums mt-0.5"
                  style={{ color: activeSky.accentTextColor }}
                >
                  {nextPrayerTime || '--:--'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 my-3 flex flex-col items-center text-center">
            {hijriData ? (
              <>
                <div className="flex items-baseline justify-center gap-1.5">
                  <span className="text-3xl font-bold leading-none tabular-nums">
                    {hijriData.today.day}
                  </span>
                  <span className="text-base font-medium text-white leading-none">
                    {hijriData.today.monthName}
                  </span>
                  <span
                    className="font-mono text-xs"
                    style={{ color: activeSky.secondaryTextColor }}
                  >
                    {hijriData.today.year} H
                  </span>
                </div>

                {hijriData.weekStrip.length > 0 && (
                  <div className="grid grid-cols-7 gap-1 w-full mt-3">
                    {hijriData.weekStrip.map((d) => {
                      const gregDay = Number(String(d.gregorian || '').split('-')[2]) || d.day
                      return (
                        <div
                          key={d.hijri}
                          className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center justify-center ${
                            d.isToday
                              ? 'bg-white text-[#1A73E8] font-semibold'
                              : 'bg-[#0B1220]/35 backdrop-blur-md text-white border border-white/20'
                          }`}
                        >
                          <span
                            className={`text-[10px] font-medium leading-none ${
                              d.isToday ? 'text-[#1A73E8]' : ''
                            }`}
                            style={d.isToday ? undefined : { color: activeSky.secondaryTextColor }}
                          >
                            {d.weekdayShort}
                          </span>
                          <div className="flex items-baseline justify-center gap-0.5 mt-1 leading-none">
                            <span
                              className={`font-arabic text-[10px] font-medium ${
                                d.isToday ? 'text-[#1A73E8]' : ''
                              }`}
                              style={d.isToday ? undefined : { color: activeSky.secondaryTextColor }}
                            >
                              {toArabicIndic(d.day)}
                            </span>
                            <span className="font-mono text-[11px] font-semibold tabular-nums">
                              {gregDay}
                            </span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="py-4 text-xs text-white/85">Memuat kalender Neo MABIMS...</div>
            )}
          </div>
        )}

        {/* Bottom-left metadata row inside sky frame (DevFest date strip equivalent) */}
        <div className="relative z-10 flex items-center justify-between gap-2 text-xs text-white/95 pt-1">
          <div className="inline-flex items-center gap-1.5 font-mono tabular-nums">
            <Clock size={13} strokeWidth={2} aria-hidden="true" />
            <span>
              {displayCurrentTime}
              {tzLabel ? ` ${tzLabel}` : ''}
            </span>
            <span className="opacity-70" aria-hidden="true">·</span>
            <span className="font-sans text-[11px] opacity-90">Kemenag RI</span>
          </div>
          {ramadan?.isActive && ramadanPhase && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-white/95 tabular-nums">
              <Moon size={12} strokeWidth={2} aria-hidden="true" />
              {ramadanPhase.targetLabel} {ramadanPhase.countdown}
            </span>
          )}
        </div>
      </div>

      {/* Bottom White Editorial Card Body (exact DevFest lower half) */}
      <div className="p-5 flex flex-col bg-white dark:bg-[#181B22]">
        <h3 className="text-lg font-bold text-[#202124] dark:text-[#E8EAED] leading-snug">
          {showHijriFace
            ? hijriData
              ? `${hijriData.today.day} ${hijriData.today.monthName} ${hijriData.today.year} H`
              : 'Kalender Hijriah Neo MABIMS'
            : prayerLoadFailed
              ? 'Jadwal Kemenag RI Offline'
              : `${nextPrayerName || 'Waktu Sholat'} · ${nextPrayerTime || '--:--'}`}
        </h3>

        <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-1.5 leading-relaxed">
          {showHijriFace
            ? hijriData?.nextEvent
              ? `${hijriData.nextEvent.name} · ${
                  hijriData.nextEvent.daysLeft === 0
                    ? 'Hari ini'
                    : `${hijriData.nextEvent.daysLeft} hari lagi`
                }`
              : 'Penanggalan Hijriah resmi Kementerian Agama RI (Neo MABIMS).'
            : ramadan?.isActive && ramadanPhase
              ? `${city} · Imsak ${ramadanPhase.imsakTime} · Berbuka ${ramadanPhase.maghribTime}`
              : `${city} · Suasana langit mengikuti fase waktu sholat saat ini (${activeSky.label}).`}
        </p>

        {/* Footer hairline divider + Explore link */}
        <div className="mt-4 pt-4 border-t border-[#F1F3F4] dark:border-white/[0.07] flex items-center justify-between gap-2">
          <span className="text-[11px] font-mono text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
            {showHijriFace
              ? hijriData
                ? `${hijriData.monthCount} hari · MABIMS`
                : 'Kemenag RI'
              : `${currentPrayerName || '--'} → ${nextPrayerName || '--'}`}
          </span>

          <button
            type="button"
            onClick={() => (showHijriFace ? onOpenCalendar?.() : onOpenPrayerDetail?.())}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:text-[#1557B0] dark:hover:text-[#A8C7FA] transition-colors cursor-pointer"
          >
            <span className="link-underline">
              {showHijriFace ? 'Buka Kalender' : 'Jadwal Lengkap'}
            </span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
