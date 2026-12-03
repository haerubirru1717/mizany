import React, { useEffect, useState } from 'react'
import { ArrowLeft, BellOff, BellRing, MapPin } from 'lucide-react'
import { TabKey } from '../types'

interface TopBarProps {
  activeTab: TabKey
  city: string
  reminderEnabled?: boolean
  reminderActiveCount?: number
  onSelectTab: (tab: TabKey) => void
  onToggleReminder?: () => void
  onBack?: () => void
}

/**
 * Minimal geometric Mizany balance mark inspired by GDG Cloud Jakarta's crisp
 * 4-accent bracket badge — compact, legible at 20px, and grounded in Mizany's
 * "Timbang Amal" (balance) identity.
 */
export const MizanyMark: React.FC<{ className?: string }> = ({ className = 'w-6 h-5' }) => (
  <svg
    viewBox="0 0 28 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="2" y="9" width="24" height="2.4" rx="1.2" fill="#202124" className="dark:fill-[#E8EAED]" />
    <circle cx="7" cy="5.5" r="2.75" fill="#4285F4" />
    <circle cx="21" cy="5.5" r="2.75" fill="#34A853" />
    <circle cx="14" cy="15.2" r="2.5" fill="#F9AB00" />
  </svg>
)

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  city,
  reminderEnabled = false,
  reminderActiveCount = 0,
  onSelectTab,
  onToggleReminder,
  onBack,
}) => {
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isReminderOn = reminderEnabled && reminderActiveCount > 0

  return (
    <header className="fixed top-[calc(12px+env(safe-area-inset-top))] left-0 right-0 z-40 px-4 pointer-events-none">
      <div className="max-w-md mx-auto">
        <div
          className={`pointer-events-auto flex items-center justify-between gap-2 px-4 py-2.5 rounded-full border transition-[background-color,border-color,box-shadow] duration-200 ${
            isScrolled
              ? 'bg-white/95 dark:bg-[#181B22]/95 backdrop-blur-xl border-[#E5E7EB] dark:border-white/15 shadow-sm'
              : 'bg-white/90 dark:bg-[#181B22]/90 backdrop-blur-xl border-[#E5E7EB]/80 dark:border-white/10 shadow-[0_8px_30px_rgba(32,33,36,0.08)]'
          }`}
        >
          {/* Left: Back (on Prayer detail) or Brand Logo */}
          {activeTab === 'prayer' && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#202124] dark:text-[#E8EAED] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] transition-colors cursor-pointer"
              aria-label="Kembali ke Beranda"
            >
              <ArrowLeft size={17} strokeWidth={2} aria-hidden="true" />
              <span>Beranda</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectTab('beranda')}
              className="inline-flex items-center gap-2 cursor-pointer group"
              aria-label="Mizany Beranda"
            >
              <MizanyMark className="w-6 h-5 shrink-0" />
              <span className="text-[15px] font-semibold tracking-tight text-[#202124] dark:text-[#E8EAED]">
                Mizany
              </span>
            </button>
          )}

          {/* Right: Contextual City Pill + Reminder Bell */}
          <div className="flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('atur')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8F9FA] dark:hover:bg-[#222630] hover:text-[#202124] dark:hover:text-[#E8EAED] transition-colors cursor-pointer max-w-[148px]"
              aria-label={`Lokasi aktif ${city}. Ketuk untuk ubah di Pengaturan`}
            >
              <MapPin size={13} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{city.replace(/^Kota\s+/i, '')}</span>
            </button>

            {onToggleReminder && (
              <button
                type="button"
                onClick={onToggleReminder}
                aria-pressed={isReminderOn}
                aria-label={
                  isReminderOn
                    ? `Pengingat sholat aktif (${reminderActiveCount} waktu). Ketuk untuk mematikan`
                    : 'Aktifkan pengingat waktu sholat'
                }
                className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer active:scale-[0.97] shrink-0 ${
                  isReminderOn
                    ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317]'
                    : 'text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8F9FA] dark:hover:bg-[#222630] hover:text-[#202124] dark:hover:text-[#E8EAED]'
                }`}
              >
                {isReminderOn ? (
                  <>
                    <BellRing size={15} strokeWidth={1.9} aria-hidden="true" />
                    <span
                      className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#4285F4]"
                      aria-hidden="true"
                    />
                  </>
                ) : (
                  <BellOff size={15} strokeWidth={1.75} aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
