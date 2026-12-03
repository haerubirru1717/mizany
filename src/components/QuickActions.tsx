import React from 'react'
import { TabKey } from '../types'
import { BookOpen, CircleDot, Calendar, ArrowUpRight, ArrowRight, LucideIcon } from 'lucide-react'
import { AnimatedFlame } from './StreakCelebration'

interface QuickActionsProps {
  streakDays: number
  last7DaysActive: boolean[]
  pagesReadToday?: number
  dailyQuranTarget?: number
  onNavigate?: (tab: TabKey) => void
  onScrollToChecklist: () => void
  onOpenStreak?: () => void
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  streakDays,
  last7DaysActive,
  pagesReadToday = 0,
  dailyQuranTarget = 20,
  onNavigate,
  onScrollToChecklist,
  onOpenStreak,
}) => {
  const isStreakActive = streakDays > 0

  const tiles: { tab: TabKey; label: string; meta: string; icon: LucideIcon }[] = [
    {
      tab: 'quran',
      label: "Qur'an",
      meta: `${pagesReadToday}/${dailyQuranTarget} hal`,
      icon: BookOpen,
    },
    {
      tab: 'tasbih',
      label: 'Tasbih',
      meta: 'Dzikir',
      icon: CircleDot,
    },
    {
      tab: 'kalender',
      label: 'Kalender',
      meta: 'MABIMS',
      icon: Calendar,
    },
  ]

  return (
    <section
      className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
      aria-label="Akses cepat dan catatan istiqamah"
    >
      {/* GDG "Connect with us" Editorial Header */}
      <div className="mb-7">
        <h2 className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]">
          Akses
          <br />
          Cepat
        </h2>
        <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
          Buka tilawah Al-Qur&apos;an, tasbih layar penuh, atau tinjau kalender Hijriah.
        </p>
      </div>

      {/* 3 Monochrome GDG "Connect with us" Cards (zero shadow at rest) */}
      <div className="grid grid-cols-3 gap-3">
        {tiles.map(({ tab, label, meta, icon: Icon }) => (
          <button
            key={tab}
            type="button"
            onClick={() => onNavigate?.(tab)}
            className="group flex flex-col p-4 bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 rounded-xl gdg-card-interactive text-left cursor-pointer active:scale-[0.98]"
          >
            <div className="flex justify-between items-start mb-6 w-full">
              <div className="p-2 bg-[#F8F9FA] dark:bg-[#222630] rounded-lg text-[#3C4043] dark:text-[#E8EAED] group-hover:bg-[#F1F3F4] dark:group-hover:bg-[#292A2D] transition-colors">
                <Icon size={17} strokeWidth={1.75} aria-hidden={true} />
              </div>
              <ArrowUpRight
                size={15}
                strokeWidth={2}
                aria-hidden="true"
                className="text-[#5F6368] dark:text-[#9AA0A6] group-hover:text-[#1A73E8] dark:group-hover:text-[#8AB4F8] transition-colors"
              />
            </div>
            <div>
              <div className="text-sm font-medium text-[#202124] dark:text-[#E8EAED] leading-tight">
                {label}
              </div>
              <div className="font-mono text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-1 tabular-nums truncate">
                {meta}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Streak Banner — Exact GDG "Become a Partner" Tinted Dot-Grid Editorial Callout */}
      <div className="mt-8 relative overflow-hidden bg-[#F8F9FA] dark:bg-[#181B22] rounded-2xl border border-[#E5E7EB] dark:border-white/10 p-6 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots-card opacity-35 dark:opacity-20"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="w-11 h-11 bg-white dark:bg-[#222630] rounded-xl border border-[#E5E7EB] dark:border-white/10 flex items-center justify-center mb-4">
            <AnimatedFlame active={isStreakActive} size={24} showEmbers={isStreakActive} />
          </div>

          <h3 className="text-base font-medium text-[#202124] dark:text-[#E8EAED]">
            {isStreakActive ? `${streakDays} hari istiqamah beruntun` : 'Mulai catatan istiqamah'}
          </h3>
          <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] max-w-xs mt-1.5 leading-relaxed">
            {isStreakActive
              ? 'Konsistensi harianmu dalam 7 hari terakhir tercatat rapi di perangkat ini.'
              : 'Tandai minimal satu ibadah hari ini untuk menyalakan rangkaian istiqamahmu.'}
          </p>

          {/* 7-day monochrome + blue today dot strip */}
          <div
            className="flex items-center justify-center gap-2 mt-4 mb-5"
            aria-label="Konsistensi 7 hari terakhir"
          >
            {last7DaysActive.map((active, idx) => {
              const isTodayDot = idx === last7DaysActive.length - 1
              return (
                <span
                  key={idx}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    active
                      ? isTodayDot
                        ? 'bg-[#4285F4] ring-2 ring-[#4285F4]/25'
                        : 'bg-[#202124] dark:bg-[#E8EAED]'
                      : isTodayDot
                        ? 'bg-[#BDC1C6] dark:bg-[#5F6368] ring-2 ring-[#202124]/10 dark:ring-white/15'
                        : 'bg-[#DADCE0] dark:bg-[#292A2D]'
                  }`}
                />
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => (isStreakActive && onOpenStreak ? onOpenStreak() : onScrollToChecklist())}
            className="group inline-flex items-center gap-2 bg-[#1A73E8] hover:bg-[#1557B0] text-white px-5 py-2.5 rounded-full text-xs font-medium transition-[background-color,transform] active:scale-[0.98] cursor-pointer"
          >
            <span>{isStreakActive ? 'Lihat Ringkasan' : 'Catat Amal Hari Ini'}</span>
            <ArrowRight
              size={14}
              strokeWidth={2}
              className="group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  )
}
