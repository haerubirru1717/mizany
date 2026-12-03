import React, { useState, useEffect, useRef } from 'react'
import { MosqueSkyline } from './MosqueSkyline'
import { HeroSkyScene } from './HeroSkyScene'
import { HijriHeroData, toArabicIndic } from '../services/hijriService'
import type { RamadanContext, RamadanPhaseInfo } from '../utils/ramadan'
import { SKY_THEMES, type SkyThemeSpec } from '../utils/skyTheme'
import {
  MapPin,
  Clock,
  ChevronRight,
  RotateCw,
  CalendarDays,
  RefreshCw,
  BellRing,
  BellOff,
  Moon,
} from 'lucide-react'

const ARC_LENGTH = 383.27 // Exact semicircle length for r=122 (Math.PI * 122)

interface HeroPrayerProps {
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
}

export const HeroPrayer: React.FC<HeroPrayerProps> = ({
  city,
  gregorianDate,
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
  reminderEnabled = false,
  reminderActiveCount = 0,
  ramadan,
  ramadanPhase,
  skyTheme,
  onToggleReminder,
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
  const [isFlipped, setIsFlipped] = useState(false)
  const [is3dActive, setIs3dActive] = useState(false)
  const [is3dAnimate, setIs3dAnimate] = useState(false)
  const [flipVisual, setFlipVisual] = useState(false)
  const [isPageHidden, setIsPageHidden] = useState(false)
  const latestTargetOffsetRef = useRef(targetOffset)
  latestTargetOffsetRef.current = targetOffset
  const flipTimerRef = useRef<number | null>(null)
  const flipRafRef = useRef<number | null>(null)

  const handleFlip = (nextFlipped: boolean) => {
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
    if (flipRafRef.current) window.cancelAnimationFrame(flipRafRef.current)

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced) {
      setIsFlipped(nextFlipped)
      setFlipVisual(nextFlipped)
      setIs3dActive(false)
      setIs3dAnimate(false)
      return
    }

    // Frame 0: lock starting 3D angle without transition so there is zero jump
    setIs3dAnimate(false)
    setFlipVisual(isFlipped)
    setIs3dActive(true)

    // Frame 1 -> 2: enable transition and rotate to target face
    flipRafRef.current = window.requestAnimationFrame(() => {
      flipRafRef.current = window.requestAnimationFrame(() => {
        setIs3dAnimate(true)
        setIsFlipped(nextFlipped)
        setFlipVisual(nextFlipped)
      })
    })

    // Settle back to flat resting face after 550ms transition so backdrop-filter renders cleanly
    flipTimerRef.current = window.setTimeout(() => {
      setIs3dActive(false)
      setIs3dAnimate(false)
    }, 580)
  }

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current)
      if (flipRafRef.current) window.cancelAnimationFrame(flipRafRef.current)
    }
  }, [])

  useEffect(() => {
    const onVisibility = () => setIsPageHidden(document.visibilityState === 'hidden')
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  // One-shot initial entrance sweep & settle timer (React StrictMode-safe)
  useEffect(() => {
    if (!hasRealProgress) return

    const startTimer = setTimeout(() => {
      setAnimatedOffset(latestTargetOffsetRef.current)
    }, 80)
    const settleTimer = setTimeout(() => {
      setIsSettled(true)
    }, 1480)

    return () => {
      clearTimeout(startTimer)
      clearTimeout(settleTimer)
    }
  }, [hasRealProgress])

  // Continuous live tracking after initial sweep completes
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
  const fallbackTodayGreg = now.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const fallbackTodayWeekday = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const hasHijriDate = Boolean(hijriData?.formattedDate)
  const displayHijriDate = hijriData?.formattedDate || fallbackTodayWeekday
  const displayGregorianDate = hijriData?.today?.gregorianLabel || gregorianDate || fallbackTodayGreg
  const displayCurrentTime =
    currentTime ||
    `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  return (
    <section
      className={`-mx-4 -mt-[calc(12px+env(safe-area-inset-top))] hero-flip-scene ${is3dActive ? 'is-3d' : ''}`}
      aria-label="Ringkasan waktu sholat dan kalender Hijriah"
    >
      <div
        className={`hero-flip-inner ${is3dActive ? 'is-3d' : ''} ${
          is3dAnimate ? 'is-3d-animate' : ''
        } ${flipVisual ? 'is-flipped' : ''}`}
      >
        {/* ================= FRONT FACE: PRAYER HERO ================= */}
        <div
          aria-hidden={isFlipped}
          style={{
            background: activeSky.gradient,
            boxShadow: activeSky.shadow,
          }}
          className={`hero-flip-face group relative overflow-hidden text-white pt-[calc(20px+env(safe-area-inset-top))] px-5 pb-5 rounded-b-[28px] transition-[box-shadow] duration-700 flex flex-col justify-between ${
            isFlipped ? 'pointer-events-none' : ''
          } ${!is3dActive && isFlipped ? 'is-resting-hidden' : ''}`}
        >
          {/* Full-card flip trigger (sibling to inner action buttons — entire card surface flips cleanly) */}
          <button
            type="button"
            tabIndex={isFlipped ? -1 : 0}
            onClick={() => handleFlip(true)}
            aria-label="Ketuk kartu untuk melihat ringkasan Kalender Hijriah"
            className="absolute inset-0 z-0 w-full h-full cursor-pointer rounded-b-[28px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
          />

          {/* Living Sky Atmosphere (Horizon glow, drifting clouds, twinkling stars, flying birds) */}
          <HeroSkyScene theme={activeSky} paused={isFlipped || isPageHidden} />

          {/* Top row: Date/Location, Reminder Bell & Hijri Flip Indicator */}
          <div className="flex items-start justify-between gap-2 relative z-10 pointer-events-none">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white leading-tight truncate">
                {displayHijriDate}
              </div>
              <div
                className="flex items-center gap-1.5 text-xs font-normal leading-tight mt-1"
                style={{ color: activeSky.secondaryTextColor }}
              >
                {hasHijriDate && (
                  <>
                    <span className="shrink-0">{displayGregorianDate}</span>
                    <span aria-hidden="true">·</span>
                  </>
                )}
                <span className="inline-flex items-center gap-1 min-w-0">
                  <MapPin size={14} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{city}</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onToggleReminder && (
                <button
                  type="button"
                  tabIndex={isFlipped ? -1 : 0}
                  onClick={(e) => {
                    e.stopPropagation()
                    onToggleReminder()
                  }}
                  aria-pressed={reminderEnabled && reminderActiveCount > 0}
                  aria-label={
                    reminderEnabled && reminderActiveCount > 0
                      ? `Pengingat sholat aktif (${reminderActiveCount} waktu). Ketuk untuk mematikan`
                      : 'Aktifkan pengingat waktu sholat'
                  }
                  className={`relative z-20 min-w-[36px] min-h-[36px] rounded-full border backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] inline-flex items-center justify-center active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                    isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
                  } ${
                    reminderEnabled && reminderActiveCount > 0
                      ? 'bg-[#0B1220]/40 border-white/35 text-white hover:bg-[#0B1220]/50'
                      : 'bg-[#0B1220]/25 border-white/20 text-[#E8F0FE] hover:bg-[#0B1220]/40 hover:text-white'
                  }`}
                >
                  {reminderEnabled && reminderActiveCount > 0 ? (
                    <>
                      <BellRing size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span
                        className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#81C995]"
                        aria-hidden="true"
                      />
                    </>
                  ) : (
                    <BellOff size={16} strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
              )}

              <span
                aria-hidden="true"
                className="shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#0B1220]/30 border border-white/20 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-white text-xs font-medium inline-flex items-center gap-1.5 group-hover:bg-[#0B1220]/40 transition-colors duration-150"
              >
                <CalendarDays size={15} strokeWidth={1.75} />
                <span>Hijriah</span>
              </span>
            </div>
          </div>

          {/* Mosque Skyline Horizon */}
          <div className={`absolute inset-x-0 bottom-0 z-[3] pointer-events-none ${activeSky.mosqueOpacityClass}`}>
            <MosqueSkyline
              className="w-full h-auto max-h-[135px]"
              windowFill={activeSky.mosqueWindowFill}
            />
          </div>

          {/* Wide Lush Semicircular Arc Gauge */}
          <div className="relative z-10 mt-1 max-w-[304px] mx-auto w-full pointer-events-none">
            <div className="relative">
              <svg
                viewBox="0 0 300 168"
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
                      d="M28 156 A122 122 0 0 1 272 156"
                      stroke="#FFFFFF"
                      strokeWidth="17"
                      strokeLinecap="round"
                      strokeDasharray={ARC_LENGTH}
                      strokeDashoffset={animatedOffset}
                      className={arcTransitionClass}
                    />
                  </mask>
                </defs>
                {/* Base empty track */}
                <path
                  d="M28 156 A122 122 0 0 1 272 156"
                  stroke="rgba(255, 255, 255, 0.22)"
                  strokeWidth="17"
                  strokeLinecap="round"
                />
                {/* One-way forward-dissolving echo behind tip — pushes forward into empty track and fades out */}
                {showTipEcho && (
                  <path
                    d="M28 156 A122 122 0 0 1 272 156"
                    stroke="url(#heroGrad)"
                    strokeWidth="17"
                    strokeLinecap="round"
                    strokeDasharray={ARC_LENGTH}
                    className="arc-tip-echo"
                  />
                )}
                {/* Stationary active progress track synced to real elapsed time */}
                {showActiveStroke && (
                  <path
                    d="M28 156 A122 122 0 0 1 272 156"
                    stroke="url(#heroGrad)"
                    strokeWidth="17"
                    strokeLinecap="round"
                    strokeDasharray={ARC_LENGTH}
                    strokeDashoffset={animatedOffset}
                    className={arcTransitionClass}
                  />
                )}
                {/* Synchronized 2-layer dual-wipe: translucent wash leads, exact heroGrad sweeps right behind */}
                {showWave && (
                  <g mask="url(#arcFillMask)">
                    <path
                      d="M28 156 A122 122 0 0 1 272 156"
                      stroke="rgba(255, 255, 255, 0.36)"
                      strokeWidth="17"
                      strokeLinecap="round"
                      strokeDasharray={ARC_LENGTH}
                      className="arc-wave-transparent"
                    />
                    <path
                      d="M28 156 A122 122 0 0 1 272 156"
                      stroke="url(#heroGrad)"
                      strokeWidth="17.6"
                      strokeLinecap="round"
                      strokeDasharray={ARC_LENGTH}
                      className="arc-wave-color"
                    />
                  </g>
                )}
              </svg>

              {/* Text inside arc */}
              <div className="absolute inset-x-0 bottom-1 text-center pointer-events-none flex flex-col items-center">
                <div className="text-3xl font-bold tracking-[-0.025em] leading-tight text-white">
                  {prayerLoadFailed ? 'Jadwal Offline' : nextPrayerName || 'Memuat...'}
                </div>
                <div
                  className="text-xs font-normal mt-0.5 tabular-nums"
                  style={{ color: activeSky.secondaryTextColor }}
                >
                  {prayerLoadFailed ? (
                    'Gagal terhubung ke Kemenag RI'
                  ) : (
                    <>
                      Sisa waktu · pukul{' '}
                      <span className="font-mono font-semibold text-white">{nextPrayerTime || '--:--'}</span>
                    </>
                  )}
                </div>
                {prayerLoadFailed && onRetryPrayer ? (
                  <button
                    type="button"
                    tabIndex={isFlipped ? -1 : 0}
                    onClick={onRetryPrayer}
                    className={`relative z-20 mt-2 px-4 py-1.5 rounded-full bg-white text-[#1A73E8] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F8F9FA] active:scale-[0.97] transition-[background-color,transform] duration-150 ${
                      isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
                    }`}
                  >
                    <RefreshCw size={14} strokeWidth={1.75} />
                    <span>Muat Ulang</span>
                  </button>
                ) : (
                  <span className="inline-block mt-2 px-4 py-1 bg-[#0B1220]/30 border border-white/20 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] rounded-full font-mono text-xs font-semibold tracking-[0.04em] tabular-nums text-white">
                    {remainingTime || '--:--:--'}
                  </span>
                )}
              </div>
            </div>

            {/* Start -> End cycle endpoints */}
            <div className="mt-2 px-2 flex items-center justify-between text-[11px] leading-tight">
              <div className="flex flex-col items-start">
                <span className="font-medium text-white">{currentPrayerName || '--'}</span>
                <span
                  className="font-mono font-normal tabular-nums mt-0.5"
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

          {/* Ramadan Highlight Strip: Day badge + Imsak & Berbuka + live phase countdown */}
          {ramadan?.isActive && (
            <div className="relative z-10 mt-3 rounded-2xl bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] px-4 py-3 pointer-events-none">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 min-w-0">
                  <Moon size={14} strokeWidth={1.75} className="text-[#81C995] shrink-0" aria-hidden="true" />
                  <span className="text-xs font-semibold text-white whitespace-nowrap">
                    {ramadan.isLastTenNights
                      ? `10 Malam · Hari ${ramadan.dayOfRamadan}`
                      : `Ramadan Hari ${ramadan.dayOfRamadan}`}
                  </span>
                  {ramadan.isPreview && (
                    <span
                      className="text-[11px] font-normal shrink-0"
                      style={{ color: activeSky.secondaryTextColor }}
                    >
                      (Pratinjau)
                    </span>
                  )}
                </div>
                {ramadanPhase && (
                  <span
                    className="font-mono text-[11px] font-semibold tabular-nums shrink-0 whitespace-nowrap"
                    style={{ color: activeSky.accentTextColor }}
                  >
                    {ramadanPhase.targetLabel} · {ramadanPhase.countdown}
                  </span>
                )}
              </div>

              {ramadanPhase && (
                <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-white/15 text-xs">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-normal" style={{ color: activeSky.secondaryTextColor }}>
                      Imsak
                    </span>
                    <span className="font-mono font-semibold text-white tabular-nums">{ramadanPhase.imsakTime}</span>
                  </div>
                  <div className="flex items-center justify-between gap-1 pl-2 border-l border-white/15">
                    <span className="font-normal" style={{ color: activeSky.secondaryTextColor }}>
                      Berbuka
                    </span>
                    <span
                      className="font-mono font-semibold tabular-nums"
                      style={{ color: activeSky.accentTextColor }}
                    >
                      {ramadanPhase.maghribTime}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Live Clock Strip & Full Schedule Link */}
          <div className="relative z-10 mt-3 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-white pointer-events-none">
            <div className="flex items-center gap-1.5 tabular-nums">
              <Clock size={15} strokeWidth={1.75} style={{ color: activeSky.secondaryTextColor }} aria-hidden="true" />
              <span className="font-mono font-medium">
                {displayCurrentTime}
                {tzLabel ? ` ${tzLabel}` : ''}
              </span>
              <span style={{ color: activeSky.secondaryTextColor, opacity: 0.7 }} aria-hidden="true">
                ·
              </span>
              <span style={{ color: activeSky.secondaryTextColor }}>Kemenag RI</span>
            </div>
            <button
              type="button"
              tabIndex={isFlipped ? -1 : 0}
              onClick={() => onOpenPrayerDetail?.()}
              className={`relative z-20 inline-flex items-center gap-1 -mr-2 px-2.5 py-1.5 rounded-full text-xs font-medium text-white hover:bg-white/15 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                isFlipped ? 'pointer-events-none' : 'pointer-events-auto'
              }`}
            >
              <span className="link-underline">Jadwal Lengkap</span>
              <ChevronRight size={14} strokeWidth={1.75} style={{ color: activeSky.secondaryTextColor }} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ================= BACK FACE: KALENDER HIJRIAH (MABIMS) ================= */}
        <div
          aria-hidden={!isFlipped}
          style={{
            background: activeSky.gradient,
            boxShadow: activeSky.shadow,
          }}
          className={`hero-flip-face hero-flip-back group relative overflow-hidden text-white pt-[calc(20px+env(safe-area-inset-top))] px-5 pb-5 rounded-b-[28px] transition-[box-shadow] duration-700 flex flex-col justify-between ${
            !isFlipped ? 'pointer-events-none' : ''
          } ${!is3dActive && !isFlipped ? 'is-resting-hidden' : ''}`}
        >
          {/* Full-card flip-back trigger */}
          <button
            type="button"
            tabIndex={isFlipped ? 0 : -1}
            onClick={() => handleFlip(false)}
            aria-label="Ketuk kartu untuk kembali ke hitung mundur waktu sholat"
            className="absolute inset-0 z-0 w-full h-full cursor-pointer rounded-b-[28px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80"
          />

          {/* Top row: Hijri Header & Flip Back Indicator */}
          <div className="flex items-start justify-between gap-2 relative z-10 pointer-events-none">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white leading-tight">
                Kalender Hijriah
              </div>
              <div
                className="text-xs font-normal leading-tight mt-1 truncate"
                style={{ color: activeSky.secondaryTextColor }}
              >
                {hijriData
                  ? `${hijriData.today.monthName} ${hijriData.today.year} H · ${hijriData.monthCount} hari`
                  : displayHijriDate}
              </div>
            </div>

            <span
              aria-hidden="true"
              className="shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#0B1220]/30 border border-white/20 backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-white text-xs font-medium inline-flex items-center gap-1.5 group-hover:bg-[#0B1220]/40 transition-colors duration-150"
            >
              <RotateCw size={15} strokeWidth={1.75} />
              <span>Jadwal</span>
            </span>
          </div>

          {/* Mosque Skyline Horizon */}
          <div className="absolute inset-x-0 bottom-0 pointer-events-none opacity-25">
            <MosqueSkyline
              className="w-full h-auto max-h-[135px]"
              windowFill={activeSky.mosqueWindowFill}
            />
          </div>

          {/* Center: Today Hijri Highlight + 7-Day MABIMS Strip + Next Event */}
          <div className="relative z-10 my-auto py-3 flex flex-col items-center text-center pointer-events-none">
            {hijriData ? (
              <>
                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-4xl font-bold tracking-[-0.025em] leading-none tabular-nums">
                    {hijriData.today.day}
                  </span>
                  <span className="text-lg font-medium text-white leading-none">
                    {hijriData.today.monthName}
                  </span>
                  <span
                    className="font-mono text-xs font-medium"
                    style={{ color: activeSky.secondaryTextColor }}
                  >
                    {hijriData.today.year} H
                  </span>
                </div>
                <div
                  className="text-xs font-normal mt-1.5"
                  style={{ color: activeSky.secondaryTextColor }}
                >
                  {hijriData.today.weekday ? `${hijriData.today.weekday}, ` : ''}
                  {hijriData.today.gregorianLabel}
                </div>

                {/* 7-Day Week Strip (Big Masehi + Arabic-Indic Hijri >=11px) */}
                {hijriData.weekStrip.length > 0 && (
                  <div className="grid grid-cols-7 gap-1 w-full max-w-[330px] mt-4">
                    {hijriData.weekStrip.map((d) => {
                      const gregDay = Number(String(d.gregorian || '').split('-')[2]) || d.day
                      return (
                        <div
                          key={d.hijri}
                          className={`py-2 px-0.5 rounded-xl flex flex-col items-center justify-center ${
                            d.isToday
                              ? 'bg-white text-[#1A73E8] font-semibold'
                              : 'bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 text-white border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]'
                          }`}
                        >
                          <span
                            className={`text-[11px] font-medium leading-none ${
                              d.isToday ? 'text-[#1A73E8]' : ''
                            }`}
                            style={d.isToday ? undefined : { color: activeSky.secondaryTextColor }}
                          >
                            {d.weekdayShort}
                          </span>
                          <div className="flex items-baseline justify-center gap-0.5 mt-1 leading-none">
                            <span
                              className={`font-arabic text-[11px] font-medium ${
                                d.isToday ? 'text-[#1A73E8]' : ''
                              }`}
                              style={d.isToday ? undefined : { color: activeSky.secondaryTextColor }}
                            >
                              {toArabicIndic(d.day)}
                            </span>
                            <span className="font-mono text-xs font-semibold tabular-nums">{gregDay}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Nearest Islamic Event */}
                {hijriData.nextEvent && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-xs font-medium text-white">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: activeSky.accentTextColor }}
                      aria-hidden="true"
                    />
                    <span>{hijriData.nextEvent.name}</span>
                    <span style={{ color: activeSky.secondaryTextColor }} aria-hidden="true">·</span>
                    <span
                      className="font-semibold"
                      style={{ color: activeSky.accentTextColor }}
                    >
                      {hijriData.nextEvent.daysLeft === 0
                        ? 'Hari ini'
                        : `${hijriData.nextEvent.daysLeft} hari lagi`}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div className="py-6 text-center">
                <div className="text-2xl font-semibold">{displayHijriDate}</div>
                <div className="text-xs text-[#E8F0FE] mt-1">Memuat kalender Neo MABIMS...</div>
              </div>
            )}
          </div>

          {/* Bottom Strip */}
          <div className="relative z-10 mt-2 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-white pointer-events-none">
            <div className="flex items-center gap-1.5 text-[#E8F0FE]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#81C995]" aria-hidden="true" />
              <span>Neo MABIMS · Kemenag RI</span>
            </div>
            <button
              type="button"
              tabIndex={isFlipped ? 0 : -1}
              onClick={() => onOpenCalendar?.()}
              className={`relative z-20 inline-flex items-center gap-1 -mr-2 px-2.5 py-1.5 rounded-full text-xs font-medium text-white hover:bg-white/15 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                isFlipped ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <span className="link-underline">Buka Kalender</span>
              <ChevronRight size={14} strokeWidth={1.75} className="text-[#E8F0FE]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
