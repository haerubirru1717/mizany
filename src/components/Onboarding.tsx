import React, { useState, useEffect } from 'react'
import { MosqueSkyline } from './MosqueSkyline'
import { HeroSkyScene } from './HeroSkyScene'
import { MizanyMark } from './TopBar'
import { SKY_THEMES, type SkyThemeSpec } from '../utils/skyTheme'
import { Scale, BookOpen, Clock, ArrowRight } from 'lucide-react'

interface OnboardingProps {
  skyTheme?: SkyThemeSpec
  onComplete: () => void
}

export const Onboarding: React.FC<OnboardingProps> = ({ skyTheme, onComplete }) => {
  const activeSky = skyTheme || SKY_THEMES.classic
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  const slides = [
    {
      badge: '01 · Ibadah Harian',
      line1: 'Timbang',
      line2: 'amalmu',
      accent: 'hari ini.',
      desc: 'Catat sholat lima waktu, pantau tilawah harian, dan jaga istiqamah ibadahmu sepanjang tahun.',
      icon: Scale,
    },
    {
      badge: '02 · Khatam Mushaf',
      line1: 'Target',
      line2: 'tilawah &',
      accent: 'khatam.',
      desc: 'Atur target halaman atau juz harian untuk menjaga bacaan Al-Qur’an tetap konsisten setiap hari.',
      icon: BookOpen,
    },
    {
      badge: '03 · Kemenag RI',
      line1: 'Jadwal',
      line2: 'sholat resmi',
      accent: 'Indonesia.',
      desc: 'Otomatis menyesuaikan 518 kota di Indonesia lengkap dengan kalender Hijriah resmi Neo MABIMS.',
      icon: Clock,
    },
  ]

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1)
    } else {
      onComplete()
    }
  }

  const slide = slides[currentSlide]
  const SlideIcon = slide.icon

  return (
    <div
      className="fixed inset-0 z-50 bg-white dark:bg-[#111317] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan awal Mizany"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-dots opacity-70 dark:opacity-45"
      />
      <div className="relative z-10 min-h-full max-w-md mx-auto flex flex-col justify-between p-6 pb-[calc(24px+env(safe-area-inset-bottom))]">
        {/* Top Floating Pill Header */}
        <div>
          <div className="flex items-center justify-between px-4 py-2.5 rounded-full bg-white/90 dark:bg-[#181B22]/90 border border-[#E5E7EB] dark:border-white/10 shadow-[0_8px_30px_rgba(32,33,36,0.06)]">
            <div className="flex items-center gap-2">
              <MizanyMark className="w-6 h-5" />
              <span className="text-[15px] font-semibold tracking-tight text-[#202124] dark:text-[#E8EAED]">
                Mizany
              </span>
            </div>
            <span className="font-mono text-xs text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
              {currentSlide + 1} / {slides.length}
            </span>
          </div>

          {/* 3 Progress Segments */}
          <div className="flex items-center gap-2 mt-5" aria-label={`Langkah ${currentSlide + 1} dari 3`}>
            {slides.map((_, idx) => (
              <div
                key={idx}
                className={`flex-1 h-[3px] rounded-full transition-colors duration-300 ${
                  idx <= currentSlide
                    ? 'bg-[#4285F4]'
                    : 'bg-[#F1F3F4] dark:bg-[#222630]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Pure White Editorial Typography + Compact DevFest-Style Living Sky Showcase Card */}
        <div className="my-auto py-8 flex flex-col items-start text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#4285F4]/25 dark:border-[#8AB4F8]/25 bg-white/90 dark:bg-[#181B22]/90 px-3 py-1 text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
            <span className="rounded-full bg-[#1A73E8] px-2 py-0.5 text-[11px] font-bold text-white">
              Mizany
            </span>
            <span>{slide.badge}</span>
          </div>

          <h1 className="text-[42px] sm:text-[46px] font-bold text-[#202124] dark:text-[#E8EAED] leading-[1.03] tracking-[-0.03em] mb-4">
            {slide.line1}
            <br />
            {slide.line2}
            <br />
            <span className="text-[#4285F4] dark:text-[#8AB4F8]">{slide.accent}</span>
          </h1>

          <p className="text-[15px] text-[#5F6368] dark:text-[#9AA0A6] font-light leading-relaxed mb-7">
            {slide.desc}
          </p>

          {/* Compact DevFest-Style Living Sky Highlight Card */}
          <div className="w-full overflow-hidden rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22]">
            <div
              style={{ background: activeSky.gradient }}
              className="relative overflow-hidden text-white p-6 h-36 flex flex-col items-center justify-center text-center"
            >
              <HeroSkyScene theme={activeSky} compact />
              <div className="absolute inset-x-0 bottom-0 z-[3] pointer-events-none opacity-35">
                <MosqueSkyline
                  className="w-full h-auto"
                  windowFill={activeSky.mosqueWindowFill}
                />
              </div>
              <div className="relative z-10 w-12 h-12 rounded-xl bg-white/95 text-[#1A73E8] flex items-center justify-center">
                <SlideIcon size={24} strokeWidth={1.9} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>

        {/* GDG Full Pill Action Buttons */}
        <div className="flex items-center gap-3 pt-4 border-t border-[#F1F3F4] dark:border-white/[0.07]">
          <button
            type="button"
            onClick={onComplete}
            className="flex-1 min-h-[44px] py-3 px-4 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-sm font-medium text-[#202124] dark:text-[#E8EAED] hover:bg-[#F8F9FA] dark:hover:bg-[#222630] cursor-pointer transition-colors"
          >
            Lewati
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex-1 min-h-[44px] py-3 px-6 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium flex items-center justify-center gap-2 cursor-pointer transition-[background-color,transform] active:scale-[0.98]"
          >
            <span>{currentSlide === slides.length - 1 ? 'Mulai' : 'Lanjut'}</span>
            <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
