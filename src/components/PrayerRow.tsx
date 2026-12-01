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
    const cls = isNext ? 'text-white/90' : 'text-[#475467] dark:text-[#94A3B8]'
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
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-[#101828] dark:text-[#F1F5F9]">Jadwal Sholat</h2>
        {city && <span className="text-xs font-normal text-[#475467] dark:text-[#94A3B8]">{city}</span>}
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
            className={`flex-1 min-w-[80px] p-3 rounded-2xl flex flex-col items-center justify-center transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer active:scale-[0.97] ${
              p.isNext
                ? 'bg-[#0F50BD] dark:bg-[#2563EB] text-white border border-[#0F50BD] dark:border-[#3B82F6]/40 shadow-[0_4px_12px_rgba(16,24,40,0.12)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.32)]'
                : 'glass-card text-[#101828] dark:text-[#F1F5F9] hover:border-[#101828]/15 dark:hover:border-white/15'
            }`}
          >
            <div className="mb-2">{getIcon(p.id, p.isNext)}</div>
            <span
              className={`text-xs font-medium leading-tight ${
                p.isNext ? 'text-white/85' : 'text-[#475467] dark:text-[#94A3B8]'
              }`}
            >
              {p.name}
            </span>
            <span
              className={`text-sm font-semibold tabular-nums mt-0.5 ${
                p.isNext ? 'text-white' : 'text-[#101828] dark:text-[#F1F5F9]'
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
