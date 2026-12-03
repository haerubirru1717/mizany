import React, { useEffect, useRef } from 'react'
import { Sunrise, Sun, Sunset, Moon, SunDim } from 'lucide-react'

interface PrayerItem {
  id: string
  name: string
  time: string
  isNext?: boolean
  isPassed?: boolean
}

interface PrayerRowProps {
  prayers?: PrayerItem[]
  city?: string
  onSelectPrayer?: (prayer: PrayerItem) => void
}

const LOADING_PRAYERS: PrayerItem[] = [
  { id: 'subuh', name: 'Subuh', time: '--:--' },
  { id: 'terbit', name: 'Terbit', time: '--:--' },
  { id: 'dzuhur', name: 'Dzuhur', time: '--:--' },
  { id: 'ashar', name: 'Ashar', time: '--:--' },
  { id: 'maghrib', name: 'Maghrib', time: '--:--' },
  { id: 'isya', name: 'Isya', time: '--:--' },
]

export const PrayerRow: React.FC<PrayerRowProps> = ({
  prayers = LOADING_PRAYERS,
  onSelectPrayer,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const nextPrayerId = prayers.find((p) => p.isNext)?.id

  useEffect(() => {
    if (!nextPrayerId) return
    const container = scrollContainerRef.current
    const activeEl = itemRefs.current[nextPrayerId]
    if (!container || !activeEl) return

    const rafId = requestAnimationFrame(() => {
      const containerRect = container.getBoundingClientRect()
      const itemRect = activeEl.getBoundingClientRect()
      const itemCenter = itemRect.left - containerRect.left + itemRect.width / 2
      const desiredLeft = container.scrollLeft + itemCenter - containerRect.width / 2
      const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth)
      const clampedLeft = Math.max(0, Math.min(maxLeft, desiredLeft))

      container.scrollTo({
        left: clampedLeft,
        behavior: 'smooth',
      })
    })

    return () => cancelAnimationFrame(rafId)
  }, [nextPrayerId])

  const getIcon = (id: string, isNext?: boolean) => {
    const cls = isNext
      ? 'text-[#1A73E8] dark:text-[#8AB4F8]'
      : 'text-[#5F6368] dark:text-[#9AA0A6]'
    switch (id) {
      case 'subuh':
        return <Sunrise size={16} strokeWidth={1.75} className={cls} aria-hidden="true" />
      case 'terbit':
        return <SunDim size={16} strokeWidth={1.75} className={cls} aria-hidden="true" />
      case 'dzuhur':
      case 'ashar':
        return <Sun size={16} strokeWidth={1.75} className={cls} aria-hidden="true" />
      case 'maghrib':
        return <Sunset size={16} strokeWidth={1.75} className={cls} aria-hidden="true" />
      case 'isya':
      default:
        return <Moon size={16} strokeWidth={1.75} className={cls} aria-hidden="true" />
    }
  }

  return (
    <div
      ref={scrollContainerRef}
      aria-label="Ringkasan jadwal sholat hari ini"
      className="flex gap-2 overflow-x-auto pt-1 pb-1 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0"
    >
      {prayers.map((p) => (
        <button
          key={p.id}
          ref={(el) => {
            itemRefs.current[p.id] = el
          }}
          type="button"
          onClick={() => onSelectPrayer?.(p)}
          className={`flex-1 min-w-[78px] py-3 px-2 rounded-xl border flex flex-col items-center justify-center transition-[background-color,border-color,color,transform] duration-150 cursor-pointer active:scale-[0.97] ${
            p.isNext
              ? 'border-[#4285F4] dark:border-[#8AB4F8] bg-[#4285F4]/5 dark:bg-[#4285F4]/15 text-[#1A73E8] dark:text-[#8AB4F8]'
              : 'border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED] hover:border-[#D1D5DB] dark:hover:border-white/20'
          }`}
        >
          <div className="mb-1.5">{getIcon(p.id, p.isNext)}</div>
          <span
            className={`text-[11px] font-medium leading-tight ${
              p.isNext
                ? 'text-[#1A73E8] dark:text-[#8AB4F8] font-semibold'
                : 'text-[#5F6368] dark:text-[#9AA0A6]'
            }`}
          >
            {p.name}
          </span>
          <span
            className={`font-mono text-xs font-semibold tabular-nums mt-1 ${
              p.isNext
                ? 'text-[#1A73E8] dark:text-[#8AB4F8]'
                : 'text-[#202124] dark:text-[#E8EAED]'
            }`}
          >
            {p.time}
          </span>
        </button>
      ))}
    </div>
  )
}
