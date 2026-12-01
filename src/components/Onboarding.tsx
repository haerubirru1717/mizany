import React, { useState, useEffect } from 'react'
import { MosqueSkyline } from './MosqueSkyline'
import { HeroSkyScene } from './HeroSkyScene'
import { SKY_THEMES, type SkyThemeSpec } from '../utils/skyTheme'
import { Scale, BookOpen, Clock, ArrowRight } from 'lucide-react'

interface OnboardingProps {
  skyTheme?: SkyThemeSpec
  onComplete: () => void
}

export const Onboarding: React.FC<OnboardingProps> = ({ skyTheme, onComplete }) => {
  const activeSky = skyTheme || SKY_THEMES.classic
  const [currentSlide, setCurrentSlide] = useState(0)

  // Lock background scroll while onboarding is visible so Beranda never bleeds through
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  const slides = [
    {
      title: 'Timbang amalmu hari ini',
      desc: 'Catat sholat lima waktu, pantau tilawah harian, dan jaga istiqamah ibadahmu sepanjang tahun.',
      icon: Scale,
    },
    {
      title: 'Target tilawah & khatam',
      desc: 'Atur target halaman atau juz harian untuk menjaga bacaan Al-Qur’an tetap konsisten setiap hari.',
      icon: BookOpen,
    },
    {
      title: 'Jadwal sholat resmi Kemenag',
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

  const SlideIcon = slides[currentSlide].icon

  return (
    <div
      className="fixed inset-0 z-50 bg-white dark:bg-[#0B0F1A] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan awal Mizany"
    >
      <div className="min-h-full max-w-md mx-auto flex flex-col justify-between p-6 pb-[calc(24px+env(safe-area-inset-bottom))]">
        {/* Top Header */}
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#0F50BD] dark:bg-[#2563EB] text-white flex items-center justify-center font-semibold text-sm">
                M
              </div>
              <span className="text-lg font-semibold text-[#101828] dark:text-[#F1F5F9]">Mizany</span>
            </div>
            <span className="text-xs font-medium text-[#475467] dark:text-[#94A3B8]">Timbang Amal</span>
          </div>

          {/* 3 Progress Segments */}
          <div className="flex items-center gap-2 mt-6" aria-label={`Langkah ${currentSlide + 1} dari 3`}>
            {slides.map((_, idx) => (
              <div
                key={idx}
                className={`flex-1 h-1.5 rounded-full transition-colors duration-300 ${
                  idx <= currentSlide
                    ? 'bg-[#0F50BD] dark:bg-[#3B82F6]'
                    : 'bg-[#E2E8F0] dark:bg-[#1E293B]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Rich Living-Sky Visual Hero + Editorial Copy */}
        <div className="my-auto py-6">
          <div
            style={{ background: activeSky.gradient, boxShadow: activeSky.shadow }}
            className="relative overflow-hidden text-white p-8 rounded-[28px] transition-[box-shadow] duration-500 flex flex-col items-center justify-center text-center min-h-[216px]"
          >
            <HeroSkyScene theme={activeSky} compact />
            <div className="absolute inset-x-0 bottom-0 z-[3] pointer-events-none opacity-35">
              <MosqueSkyline
                className="w-full h-auto"
                windowFill={activeSky.mosqueWindowFill}
              />
            </div>

            <div className="w-16 h-16 rounded-2xl bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center text-white mb-3 relative z-10">
              <SlideIcon size={30} strokeWidth={1.75} aria-hidden="true" />
            </div>

            <span
              className="text-xs font-medium relative z-10"
              style={{ color: activeSky.secondaryTextColor }}
            >
              Langkah {currentSlide + 1} dari 3
            </span>
          </div>

          <div className="mt-8 text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#101828] dark:text-[#F1F5F9] leading-tight">
              {slides[currentSlide].title}
            </h1>
            <p className="text-sm text-[#475467] dark:text-[#94A3B8] mt-3 leading-relaxed">
              {slides[currentSlide].desc}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-4 border-t border-[#EEF2F6] dark:border-white/[0.07]">
          <button
            type="button"
            onClick={onComplete}
            className="flex-1 min-h-[44px] py-3 px-4 rounded-xl border border-[#CBD5E1] dark:border-white/15 text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1B2336] cursor-pointer transition-colors duration-150"
          >
            Lewati
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex-1 min-h-[44px] py-3 px-6 rounded-xl bg-[#0F50BD] dark:bg-[#2563EB] text-white text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#1941B5] dark:hover:bg-[#1D4ED8] cursor-pointer transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
          >
            <span>{currentSlide === slides.length - 1 ? 'Mulai Sekarang' : 'Lanjut'}</span>
            <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
