import React from 'react'
import { TabKey } from '../types'
import { BookOpen, CircleDot, Calendar } from 'lucide-react'
import { AnimatedFlame } from './StreakCelebration'

interface QuickActionsProps {
  streakDays: number
  last7DaysActive: boolean[]
  onNavigate?: (tab: TabKey) => void
  onScrollToChecklist: () => void
  onOpenStreak?: () => void
}

export const QuickActions: React.FC<QuickActionsProps> = ({
  streakDays,
  last7DaysActive,
  onNavigate,
  onScrollToChecklist,
  onOpenStreak,
}) => {
  const isStreakActive = streakDays > 0

  return (
    <div className="space-y-3">
      {/* 3 Quick Action Tiles */}
      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => onNavigate?.('quran')}
          className="glass-card p-4 flex flex-col items-center justify-center gap-2 hover:border-[#101828]/16 transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer group active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#334155] group-hover:bg-[#EFF6FF] group-hover:text-[#0F50BD] flex items-center justify-center transition-[background-color,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <BookOpen size={18} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="text-xs font-medium text-[#101828] leading-tight">Qur&apos;an</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('tasbih')}
          className="glass-card p-4 flex flex-col items-center justify-center gap-2 hover:border-[#101828]/16 transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer group active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#334155] group-hover:bg-[#EFF6FF] group-hover:text-[#0F50BD] flex items-center justify-center transition-[background-color,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <CircleDot size={18} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="text-xs font-medium text-[#101828] leading-tight">Tasbih</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate?.('kalender')}
          className="glass-card p-4 flex flex-col items-center justify-center gap-2 hover:border-[#101828]/16 transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer group active:scale-[0.98]"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#334155] group-hover:bg-[#EFF6FF] group-hover:text-[#0F50BD] flex items-center justify-center transition-[background-color,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]">
            <Calendar size={18} strokeWidth={1.75} aria-hidden="true" />
          </div>
          <span className="text-xs font-medium text-[#101828] leading-tight">Kalender</span>
        </button>
      </div>

      {/* Streak Card */}
      <button
        type="button"
        onClick={() => (isStreakActive && onOpenStreak ? onOpenStreak() : onScrollToChecklist())}
        className="w-full glass-card p-4 flex items-center gap-3 text-left cursor-pointer hover:border-[#101828]/16 active:scale-[0.98] transition-[border-color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
        aria-label={
          isStreakActive
            ? `Streak istiqamah ${streakDays} hari beruntun — ketuk untuk melihat detail`
            : 'Mulai streak hari ini — ketuk menuju checklist amal'
        }
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            isStreakActive ? 'bg-[#FEF3C7]' : 'bg-[#F1F5F9]'
          }`}
        >
          <AnimatedFlame active={isStreakActive} size={24} showEmbers={isStreakActive} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-[#101828] leading-tight">
            {isStreakActive ? `${streakDays} hari beruntun` : 'Mulai hari ini'}
          </div>
          <div className="text-xs text-[#475467] mt-0.5 leading-snug truncate">
            {isStreakActive ? 'Istiqamah tercatat' : 'Catat 1 amal hari ini'}
          </div>
        </div>

        {/* 7 dots for the last 7 real days */}
        <div className="flex items-center gap-1.5 shrink-0" aria-label="7 hari terakhir">
          {last7DaysActive.map((active, idx) => {
            const isTodayDot = idx === last7DaysActive.length - 1
            return (
              <span
                key={idx}
                className={`w-2 h-2 rounded-full transition-colors duration-150 ${
                  active
                    ? isTodayDot
                      ? 'bg-[#0F50BD] ring-2 ring-[#0F50BD]/20'
                      : 'bg-[#0F50BD]'
                    : isTodayDot
                    ? 'bg-[#CBD5E1] ring-2 ring-[#101828]/10'
                    : 'bg-[#E2E8F0]'
                }`}
              />
            )
          })}
        </div>
      </button>
    </div>
  )
}
