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
  city,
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
    const cls = isNext ? 'text-white/90' : 'text-[#5F6368] dark:text-[#9AA0A6]'
    switch (id) {
      case 'subuh':
        return <Sunrise size={18} strokeWidth={1.75} className={cls} aria-hidden="true" />
      case 'terbit':
        return <SunDim size={18} strokeWidth={1.75} className={cls} aria-hidden="true" />
      case 'dzuhur':
      case 'ashar':
        return <Sun size={18} strokeWidth={1.75} className={cls} aria-hidden="true" />
      case 'maghrib':
        return <Sunset size={18} strokeWidth={1.75} className={cls} aria-hidden="true" />
      case 'isya':
      default:
        return <Moon size={18} strokeWidth={1.75} className={cls} aria-hidden="true" />
    }
  }

  return (
    <section aria-label="Jadwal sholat hari ini">
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-lg font-normal tracking-tight text-[#202124] dark:text-[#E8EAED]">
          Jadwal Sholat
        </h2>
        {city && (
          <span className="font-mono text-[11px] font-normal text-[#5F6368] dark:text-[#9AA0A6]">
            {city}
          </span>
        )}
      </div>

      <div
        ref={scrollContainerRef}
        className="flex gap-2 overflow-x-auto pt-1 pb-2 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {prayers.map((p) => (
          <button
            key={p.id}
            ref={(el) => {
              itemRefs.current[p.id] = el
            }}
            type="button"
            onClick={() => onSelectPrayer?.(p)}
            className={`flex-1 min-w-[82px] py-3 px-2.5 rounded-xl flex flex-col items-center justify-center transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer active:scale-[0.97] ${
              p.isNext
                ? 'bg-[#1A73E8] text-white border border-[#1A73E8] shadow-[0_4px_14px_rgba(26,115,232,0.24)] dark:shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
                : 'glass-card-sm text-[#202124] dark:text-[#E8EAED] hover:border-[#DADCE0] dark:hover:border-white/20 hover:-translate-y-0.5'
            }`}
          >
            <div className="mb-2">{getIcon(p.id, p.isNext)}</div>
            <span
              className={`text-xs font-medium leading-tight ${
                p.isNext ? 'text-white/90' : 'text-[#5F6368] dark:text-[#9AA0A6]'
              }`}
            >
              {p.name}
            </span>
            <span
              className={`font-mono text-[13px] font-semibold tabular-nums mt-1 ${
                p.isNext ? 'text-white' : 'text-[#202124] dark:text-[#E8EAED]'
              }`}
            >
              {p.time}
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
