import React from 'react'
import { TabKey } from '../types'
import { BookOpen, CircleDot, History, ArrowUpRight, LucideIcon } from 'lucide-react'
import { AnimatedFlame } from './StreakCelebration'

interface QuickActionsProps {
  streakDays: number
  last7DaysActive: boolean[]
  qadhaRemainingCount?: number
  onNavigate?: (tab: TabKey) => void
  onScrollToChecklist: () => void
  onOpenStreak?: () => void
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  streakDays,
  last7DaysActive,
  qadhaRemainingCount = 0,
  onNavigate,
  onScrollToChecklist,
  onOpenStreak,
}) => {
  const isStreakActive = streakDays > 0

  const tiles: { tab: TabKey; label: string; icon: LucideIcon; badge?: number }[] = [
    { tab: 'quran', label: "Qur'an", icon: BookOpen },
    { tab: 'tasbih', label: 'Tasbih', icon: CircleDot },
    {
      tab: 'qadha',
      label: 'Qadha',
      icon: History,
      badge: qadhaRemainingCount > 0 ? qadhaRemainingCount : undefined,
    },
  ]

  return (
    <div className="space-y-3">
      {/* 3 Quick Action Tiles — GDG "Connect with us" Editorial Card Pattern */}
      <div className="grid grid-cols-3 gap-2.5">
        {tiles.map(({ tab, label, icon: Icon, badge }) => (
          <button
            key={tab}
            type="button"
            onClick={() => onNavigate?.(tab)}
            className="glass-card p-3.5 flex flex-col justify-between gap-3 text-left hover:border-[#DADCE0] dark:hover:border-white/20 hover:-translate-y-0.5 transition-[border-color,background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer group active:scale-[0.98]"
          >
            <div className="flex items-start justify-between w-full gap-1">
              <div className="w-9 h-9 rounded-xl bg-[#F8F9FA] dark:bg-[#222630] border border-[#F1F3F4] dark:border-white/[0.06] text-[#202124] dark:text-[#E8EAED] group-hover:bg-[#E8F0FE] dark:group-hover:bg-[#4285F4]/15 group-hover:text-[#1A73E8] dark:group-hover:text-[#8AB4F8] group-hover:border-[#D2E3FC] dark:group-hover:border-[#4285F4]/30 flex items-center justify-center transition-[background-color,color,border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0">
                <Icon size={17} strokeWidth={1.75} aria-hidden={true} />
              </div>
              {badge !== undefined ? (
                <span
                  className="px-2 py-0.5 rounded-full bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8] text-[10px] font-bold tabular-nums leading-tight"
                  aria-label={`${badge} qadha tersisa`}
                >
                  {badge > 99 ? '99+' : badge}
                </span>
              ) : (
                <ArrowUpRight
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="text-[#9AA0A6] dark:text-[#80868B] group-hover:text-[#1A73E8] dark:group-hover:text-[#8AB4F8] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-[color,transform] duration-150"
                />
              )}
            </div>
            <span className="text-[13px] font-semibold text-[#202124] dark:text-[#E8EAED] leading-tight">
              {label}
            </span>
          </button>
        ))}
      </div>

      {/* Streak Card — GDG "Become a Partner" Tinted Dot-Grid Editorial Strip */}
      <button
        type="button"
        onClick={() => (isStreakActive && onOpenStreak ? onOpenStreak() : onScrollToChecklist())}
        className="relative overflow-hidden w-full rounded-2xl bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 p-4 flex items-center gap-3 text-left cursor-pointer hover:border-[#DADCE0] dark:hover:border-white/20 hover:-translate-y-0.5 active:scale-[0.98] transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
        aria-label={
          isStreakActive
            ? `Streak istiqamah ${streakDays} hari beruntun — ketuk untuk melihat detail`
            : 'Mulai streak hari ini — ketuk menuju checklist amal'
        }
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots-card opacity-35 dark:opacity-25"
        />

        <div
          className={`relative z-10 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isStreakActive
              ? 'bg-[#FEF7E0] dark:bg-[#F9AB00]/15 border border-[#FDE293] dark:border-[#F9AB00]/25'
              : 'bg-white dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10'
          }`}
        >
          <AnimatedFlame active={isStreakActive} size={23} showEmbers={isStreakActive} />
        </div>

        <div className="relative z-10 flex-1 min-w-0">
          <div className="text-sm font-semibold text-[#202124] dark:text-[#E8EAED] leading-tight">
            {isStreakActive ? `${streakDays} hari beruntun` : 'Mulai hari ini'}
          </div>
          <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 leading-snug truncate">
            {isStreakActive ? 'Istiqamah tercatat' : 'Catat 1 amal hari ini'}
          </div>
        </div>

        {/* 7 dots for the last 7 real days */}
        <div className="relative z-10 flex items-center gap-1.5 shrink-0" aria-label="7 hari terakhir">
          {last7DaysActive.map((active, idx) => {
            const isTodayDot = idx === last7DaysActive.length - 1
            return (
              <span
                key={idx}
                className={`w-2 h-2 rounded-full transition-colors duration-150 ${
                  active
                    ? isTodayDot
                      ? 'bg-[#4285F4] ring-2 ring-[#4285F4]/25 dark:ring-[#8AB4F8]/30'
                      : 'bg-[#4285F4]'
                    : isTodayDot
                    ? 'bg-[#BDC1C6] dark:bg-[#5F6368] ring-2 ring-[#202124]/10 dark:ring-white/15'
                    : 'bg-[#DADCE0] dark:bg-[#292A2D]'
                }`}
              />
            )
          })}
        </div>
      </button>
    </div>
  )
}
