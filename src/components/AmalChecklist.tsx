import React, { useState } from 'react'
import { AmalItem, MandatoryPrayerKey, QadhaFastingReason } from '../types'
import {
  diffIsoDays,
  formatChecklistDateTitle,
  shiftIsoDate,
} from '../utils/recapStats'
import {
  Check,
  Plus,
  Minus,
  Sun,
  Moon,
  BookOpen,
  Gift,
  Utensils,
  Heart,
  ChevronLeft,
  ChevronRight,
  History,
  CircleDot,
  Star,
} from 'lucide-react'

import type { RamadanAmalSuggestion, RamadanContext } from '../utils/ramadan'

interface AmalChecklistProps {
  items: AmalItem[]
  selectedDateIso: string
  todayIso: string
  ramadan?: RamadanContext
  ramadanSuggestions?: RamadanAmalSuggestion[]
  isRamadanExcuseLogged?: boolean
  onQuickAddRamadanAmal?: (suggestion: RamadanAmalSuggestion) => void
  onLogRamadanExcuse?: (reason: QadhaFastingReason) => void
  onOpenQadha?: () => void
  onChangeDate: (nextIso: string) => void
  onTogglePrayer: (prayer: MandatoryPrayerKey) => void
  onToggleCheck: (id: string) => void
  onIncrementCounter: (id: string, delta: number) => void
  onUpdateValue: (id: string, value: number) => void
  onOpenAddAmal: () => void
}

const MAX_BACKFILL_DAYS = 30

const MANDATORY_PRAYERS: { key: MandatoryPrayerKey; label: string }[] = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
]

function PrayerDomeIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3c-3.5 2.5-6 5.2-6 8.5V19h12v-7.5C18 8.2 15.5 5.5 12 3Z" />
      <path d="M4 19h16" />
      <path d="M10 19v-3a2 2 0 0 1 4 0v3" />
    </svg>
  )
}

function getTargetStepChips(target: number, unit?: string): number[] {
  const u = (unit || '').toLowerCase()
  if (u.includes('rakaat')) {
    const steps = [2, 4].filter((s) => s < target)
    return steps.length > 0 ? steps : [1]
  }
  if (target <= 5) return [1]
  if (target <= 15) return [1, 2, 5].filter((s) => s < target)
  if (target <= 50) return [1, 5, 10].filter((s) => s < target)
  if (target <= 200) return [10, 25, 50].filter((s) => s < target)
  return [10, 50, 100].filter((s) => s < target)
}

function isItemComplete(item: AmalItem): boolean {
  if (item.type === 'prayers') {
    const checks = item.prayerChecks
    if (!checks) return false
    return MANDATORY_PRAYERS.every((p) => checks[p.key])
  }
  if (item.type === 'checklist') return Boolean(item.done)
  if (item.type === 'target') return (item.value || 0) >= (item.target || 1)
  if (item.type === 'counter' || item.type === 'amount') return (item.value || 0) > 0
  return false
}

function getItemFraction(item: AmalItem): number {
  if (item.type === 'prayers') {
    const checks = item.prayerChecks
    if (!checks) return 0
    const count = MANDATORY_PRAYERS.filter((p) => checks[p.key]).length
    return count / MANDATORY_PRAYERS.length
  }
  if (item.type === 'target') {
    const target = item.target || 1
    return Math.min(1, (item.value || 0) / target)
  }
  return isItemComplete(item) ? 1 : 0
}

export const AmalChecklist: React.FC<AmalChecklistProps> = ({
  items,
  selectedDateIso,
  todayIso,
  ramadan,
  ramadanSuggestions,
  isRamadanExcuseLogged = false,
  onQuickAddRamadanAmal,
  onLogRamadanExcuse,
  onOpenQadha,
  onChangeDate,
  onTogglePrayer,
  onToggleCheck,
  onIncrementCounter,
  onUpdateValue,
  onOpenAddAmal,
}) => {
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null)
  const [showRamadanExcusePicker, setShowRamadanExcusePicker] = useState<boolean>(false)

  const totalCount = items.length
  const progressPercent =
    totalCount > 0
      ? Math.round((items.reduce((sum, item) => sum + getItemFraction(item), 0) / totalCount) * 100)
      : 0

  const prayerItem = items.find((i) => i.type === 'prayers')
  const prayersDone = prayerItem?.prayerChecks
    ? MANDATORY_PRAYERS.filter((p) => prayerItem.prayerChecks?.[p.key]).length
    : 0

  const headerStatusText =
    totalCount === 1 && prayerItem
      ? `${prayersDone}/5 sholat`
      : `${progressPercent}% tercapai`

  const dateMeta = formatChecklistDateTitle(selectedDateIso, todayIso)
  const daysBack = diffIsoDays(selectedDateIso, todayIso)
  const canGoBack = daysBack < MAX_BACKFILL_DAYS
  const canGoForward = daysBack > 0

  const handleShiftDay = (delta: number) => {
    const nextIso = shiftIsoDate(selectedDateIso, delta)
    if (nextIso > todayIso) return
    if (diffIsoDays(nextIso, todayIso) > MAX_BACKFILL_DAYS) return
    setExpandedItemId(null)
    setShowRamadanExcusePicker(false)
    onChangeDate(nextIso)
  }

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'dome':
        return <PrayerDomeIcon />
      case 'sun':
        return <Sun size={18} strokeWidth={1.75} aria-hidden="true" />
      case 'moon':
        return <Moon size={18} strokeWidth={1.75} aria-hidden="true" />
      case 'star':
        return <Star size={18} strokeWidth={1.75} aria-hidden="true" />
      case 'book':
        return <BookOpen size={18} strokeWidth={1.75} aria-hidden="true" />
      case 'gift':
        return <Gift size={18} strokeWidth={1.75} aria-hidden="true" />
      case 'bowl':
        return <Utensils size={18} strokeWidth={1.75} aria-hidden="true" />
      case 'beads':
        return <CircleDot size={18} strokeWidth={1.75} aria-hidden="true" />
      default:
        return <Heart size={18} strokeWidth={1.75} aria-hidden="true" />
    }
  }

  return (
    <section id="checklist-section" className="glass-card overflow-hidden">
      {/* Header with compact date switcher & honest progress */}
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="inline-flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleShiftDay(-1)}
                disabled={!canGoBack}
                className="w-8 h-8 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 hover:bg-[#F1F3F4] dark:hover:bg-[#292A2D] disabled:opacity-30 flex items-center justify-center text-[#202124] dark:text-[#E8EAED] cursor-pointer active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                aria-label="Lihat hari sebelumnya"
                title="Hari sebelumnya"
              >
                <ChevronLeft size={15} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => handleShiftDay(1)}
                disabled={!canGoForward}
                className="w-8 h-8 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 hover:bg-[#F1F3F4] dark:hover:bg-[#292A2D] disabled:opacity-30 flex items-center justify-center text-[#202124] dark:text-[#E8EAED] cursor-pointer active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                aria-label="Lihat hari berikutnya"
                title="Hari berikutnya"
              >
                <ChevronRight size={15} strokeWidth={1.75} />
              </button>
            </div>
            <h2 className="text-lg font-bold tracking-tight text-[#202124] dark:text-[#E8EAED] truncate">
              {dateMeta.title}
            </h2>
          </div>

          <span className="text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] shrink-0 tabular-nums">
            {headerStatusText}
          </span>
        </div>

        {/* Solid Google Blue Progress Bar (GPU-composited scaleX) */}
        <div className="w-full h-1.5 rounded-full bg-[#F1F3F4] dark:bg-[#222630] overflow-hidden mt-3">
          <div
            className="w-full h-full bg-[#4285F4] rounded-full origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `scaleX(${progressPercent / 100})` }}
          />
        </div>

        {/* Calm indicator strip when editing a past date */}
        {dateMeta.isPast && (
          <div className="mt-3 px-3 py-2 rounded-xl bg-[#FEF7E0] dark:bg-[#F9AB00]/15 border border-[#FDE293] dark:border-[#F9AB00]/25 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-normal text-[#8F4B00] dark:text-[#FDD663] min-w-0">
              <History size={16} strokeWidth={1.75} className="shrink-0 text-[#B06000] dark:text-[#FDD663]" aria-hidden="true" />
              <span className="truncate">
                Koreksi riwayat · <strong className="font-semibold">{dateMeta.subtitle}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setExpandedItemId(null)
                setShowRamadanExcusePicker(false)
                onChangeDate(todayIso)
              }}
              className="px-3 py-1.5 rounded-full bg-[#1A73E8] text-white text-[11px] font-semibold hover:bg-[#1557B0] cursor-pointer shrink-0 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              Ke Hari Ini
            </button>
          </div>
        )}
      </div>

      {/* Flat divider-separated list of deeds (GDG Event History editorial rhythm) */}
      <div className="divide-y divide-[#F1F3F4] dark:divide-white/[0.07] border-t border-[#F1F3F4] dark:border-white/[0.07]">
        {items.map((item) => {
          const isDone = isItemComplete(item)

          // Mandatory 5-Prayer Row
          if (item.type === 'prayers') {
            const checks = item.prayerChecks || {
              subuh: false,
              dzuhur: false,
              ashar: false,
              maghrib: false,
              isya: false,
            }
            const prayersDoneCount = MANDATORY_PRAYERS.filter((p) => checks[p.key]).length

            return (
              <div
                key={item.id}
                className={`px-4 py-4 transition-colors duration-150 ${
                  isDone ? 'bg-[#E8F0FE]/45 dark:bg-[#4285F4]/10' : 'bg-white dark:bg-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${
                      isDone
                        ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8]'
                        : 'bg-[#F8F9FA] dark:bg-[#222630] border border-[#F1F3F4] dark:border-white/[0.06] text-[#5F6368] dark:text-[#9AA0A6]'
                    }`}
                  >
                    {renderIcon(item.icon)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold leading-tight ${
                          isDone ? 'text-[#1967D2] dark:text-[#8AB4F8]' : 'text-[#202124] dark:text-[#E8EAED]'
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#222630] text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
                        Wajib
                      </span>
                    </div>
                    {item.note && (
                      <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">{item.note}</p>
                    )}
                  </div>

                  <span
                    className={`text-xs font-semibold shrink-0 tabular-nums ${
                      isDone ? 'text-[#1967D2] dark:text-[#8AB4F8]' : 'text-[#5F6368] dark:text-[#9AA0A6]'
                    }`}
                  >
                    {prayersDoneCount}/5
                  </span>
                </div>

                {/* 5 individual prayer toggle buttons (>= 11px text, solid Google Blue active fill) */}
                <div className="grid grid-cols-5 gap-1.5 mt-3">
                  {MANDATORY_PRAYERS.map((p) => {
                    const checked = Boolean(checks[p.key])
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => onTogglePrayer(p.key)}
                        aria-pressed={checked}
                        className={`min-h-[56px] py-2 px-1 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer active:scale-[0.97] ${
                          checked
                            ? 'bg-[#1A73E8] border-[#1A73E8] text-white'
                            : 'bg-[#F8F9FA] dark:bg-[#222630] border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] hover:border-[#4285F4]/60 dark:hover:border-[#8AB4F8]/50 hover:text-[#202124] dark:hover:text-white'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center ${
                            checked
                              ? 'bg-white/25 text-white'
                              : 'border border-[#BDC1C6] dark:border-white/25 bg-white dark:bg-[#181B22]'
                          }`}
                        >
                          {checked && <Check size={11} strokeWidth={2.5} />}
                        </span>
                        <span
                          className={`text-[11px] leading-none ${
                            checked ? 'font-semibold' : 'font-medium'
                          }`}
                        >
                          {p.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          }

          const targetVal = item.target || 1
          const currentVal = item.value || 0
          const isTargetExpanded =
            item.type === 'target' && expandedItemId === item.id && targetVal > 1
          const isAmountExpanded = item.type === 'amount' && expandedItemId === item.id
          const showTargetMiniBar =
            item.type === 'target' && targetVal > 1 && currentVal > 0 && !isDone

          return (
            <div
              key={item.id}
              className={`px-4 py-4 transition-colors duration-150 ${
                isDone
                  ? 'bg-[#E8F0FE]/45 dark:bg-[#4285F4]/10'
                  : 'bg-white dark:bg-transparent hover:bg-[#F8F9FA]/70 dark:hover:bg-white/[0.02]'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Icon (unified 40×40 column matching Sholat 5 Waktu) */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${
                    isDone
                      ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8]'
                      : 'bg-[#F8F9FA] dark:bg-[#222630] border border-[#F1F3F4] dark:border-white/[0.06] text-[#5F6368] dark:text-[#9AA0A6]'
                  }`}
                >
                  {renderIcon(item.icon)}
                </div>

                {/* Title & Notes */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-semibold leading-tight truncate ${
                        isDone ? 'text-[#1967D2] dark:text-[#8AB4F8]' : 'text-[#202124] dark:text-[#E8EAED]'
                      }`}
                    >
                      {item.name}
                    </span>
                    {item.isLocked && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#222630] text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
                        Wajib
                      </span>
                    )}
                  </div>
                  {item.note && (
                    <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">{item.note}</p>
                  )}
                </div>

                {/* Control based on type */}
                {item.type === 'checklist' && (
                  <button
                    type="button"
                    onClick={() => onToggleCheck(item.id)}
                    aria-pressed={Boolean(item.done)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer shrink-0 active:scale-[0.97] ${
                      item.done
                        ? 'bg-[#1A73E8] text-white'
                        : 'border-2 border-[#DADCE0] dark:border-white/20 bg-white dark:bg-[#222630] hover:border-[#1A73E8] dark:hover:border-[#8AB4F8]'
                    }`}
                    aria-label={`Centang ${item.name}`}
                  >
                    {item.done && <Check size={16} strokeWidth={2.25} />}
                  </button>
                )}

                {item.type === 'counter' && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onIncrementCounter(item.id, -1)}
                      disabled={currentVal <= 0}
                      className="w-9 h-9 rounded-full border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#222630] flex items-center justify-center text-[#5F6368] dark:text-[#BDC1C6] hover:bg-[#F8F9FA] dark:hover:bg-[#292A2D] disabled:opacity-35 cursor-pointer active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      aria-label={`Kurangi ${item.name}`}
                    >
                      <Minus size={15} strokeWidth={1.75} />
                    </button>
                    <span className="text-xs font-semibold min-w-[36px] text-center text-[#202124] dark:text-[#E8EAED] tabular-nums">
                      {currentVal}
                      {item.unit ? (
                        <span className="font-sans text-[11px] text-[#5F6368] dark:text-[#9AA0A6] font-normal ml-0.5">
                          {item.unit}
                        </span>
                      ) : null}
                    </span>
                    <button
                      type="button"
                      onClick={() => onIncrementCounter(item.id, 1)}
                      className="w-9 h-9 rounded-full bg-[#1A73E8] text-white flex items-center justify-center hover:bg-[#1557B0] cursor-pointer active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      aria-label={`Tambah ${item.name}`}
                    >
                      <Plus size={15} strokeWidth={1.75} />
                    </button>
                  </div>
                )}

                {item.type === 'target' && (
                  <div className="flex items-center gap-2 shrink-0">
                    {targetVal > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedItemId((prev) => (prev === item.id ? null : item.id))
                        }
                        aria-expanded={isTargetExpanded}
                        aria-label={`Isi progres ${item.name} (${currentVal} dari ${targetVal})`}
                        className={`min-h-[36px] px-3 py-1 rounded-full border text-xs font-semibold tabular-nums transition-colors duration-150 cursor-pointer ${
                          isTargetExpanded
                            ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 border-[#1A73E8] dark:border-[#8AB4F8] text-[#1967D2] dark:text-[#8AB4F8]'
                            : isDone
                            ? 'bg-white dark:bg-[#222630] border-[#D2E3FC] dark:border-[#8AB4F8]/40 text-[#1967D2] dark:text-[#8AB4F8]'
                            : currentVal > 0
                            ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/15 border-[#D2E3FC] dark:border-[#8AB4F8]/35 text-[#1967D2] dark:text-[#8AB4F8]'
                            : 'bg-white dark:bg-[#222630] border-[#DADCE0] dark:border-white/15 text-[#3C4043] dark:text-[#BDC1C6] hover:border-[#4285F4]/60 dark:hover:border-[#8AB4F8]/50'
                        }`}
                      >
                        {currentVal}/{targetVal}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        onUpdateValue(item.id, isDone ? 0 : targetVal)
                        setExpandedItemId(null)
                      }}
                      aria-pressed={isDone}
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer shrink-0 active:scale-[0.97] ${
                        isDone
                          ? 'bg-[#1A73E8] text-white'
                          : 'border-2 border-[#DADCE0] dark:border-white/20 bg-white dark:bg-[#222630] hover:border-[#1A73E8] dark:hover:border-[#8AB4F8]'
                      }`}
                      aria-label={
                        isDone
                          ? `Batalkan selesai ${item.name}`
                          : `Selesaikan target ${item.name} (${targetVal}${item.unit ? ` ${item.unit}` : ''})`
                      }
                    >
                      {isDone && <Check size={16} strokeWidth={2.25} />}
                    </button>
                  </div>
                )}

                {item.type === 'amount' && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedItemId((prev) => (prev === item.id ? null : item.id))
                      }
                      aria-expanded={isAmountExpanded}
                      className={`min-h-[36px] px-3 py-1 rounded-full border text-xs font-semibold tabular-nums cursor-pointer transition-colors duration-150 ${
                        isAmountExpanded || currentVal > 0
                          ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 border-[#D2E3FC] dark:border-[#8AB4F8]/40 text-[#1967D2] dark:text-[#8AB4F8]'
                          : 'bg-white dark:bg-[#222630] border-[#DADCE0] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] hover:border-[#4285F4]/60 dark:hover:border-[#8AB4F8]/50'
                      }`}
                    >
                      Rp {currentVal.toLocaleString('id-ID')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateValue(item.id, currentVal + 10000)}
                      className="min-h-[36px] px-3 py-1 rounded-full bg-[#1A73E8] text-white text-xs font-semibold hover:bg-[#1557B0] cursor-pointer active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                      aria-label={`Tambah Rp 10.000 untuk ${item.name}`}
                    >
                      +10rb
                    </button>
                  </div>
                )}
              </div>

              {/* Mini progress bar when target is partially completed (GPU scaleX) */}
              {showTargetMiniBar && (
                <div className="mt-3 w-full h-1.5 rounded-full bg-[#F1F3F4] dark:bg-[#222630] overflow-hidden">
                  <div
                    className="w-full h-full bg-[#4285F4] rounded-full origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ transform: `scaleX(${Math.min(1, currentVal / targetVal)})` }}
                  />
                </div>
              )}

              {/* Inline drawer for partial/custom target values */}
              {isTargetExpanded && (
                <div className="mt-3 pt-3 border-t border-[#F1F3F4] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={100000}
                      inputMode="numeric"
                      value={currentVal === 0 ? '' : currentVal}
                      placeholder="0"
                      onChange={(e) => {
                        const raw = e.target.value.trim()
                        if (raw === '') {
                          onUpdateValue(item.id, 0)
                          return
                        }
                        const parsed = Math.max(0, Math.min(100000, Math.floor(Number(raw) || 0)))
                        onUpdateValue(item.id, parsed)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setExpandedItemId(null)
                      }}
                      aria-label={`Jumlah ${item.name}`}
                      className="w-16 px-2 py-2 rounded-xl border border-[#DADCE0] dark:border-white/15 bg-white dark:bg-[#222630] text-center text-xs font-semibold text-[#202124] dark:text-[#E8EAED] tabular-nums focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                    />
                    <span className="text-xs font-normal text-[#5F6368] dark:text-[#9AA0A6]">
                      / {targetVal}
                      {item.unit ? ` ${item.unit}` : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {getTargetStepChips(targetVal, item.unit).map((step) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => onUpdateValue(item.id, currentVal + step)}
                        className="min-h-[36px] px-3 py-1 rounded-full bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8] text-xs font-semibold hover:bg-[#D2E3FC] dark:hover:bg-[#4285F4]/30 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                      >
                        +{step}
                      </button>
                    ))}
                    {currentVal > 0 && (
                      <button
                        type="button"
                        onClick={() => onUpdateValue(item.id, 0)}
                        className="min-h-[36px] px-3 py-1 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#222630] text-[#5F6368] dark:text-[#BDC1C6] text-xs font-medium hover:bg-[#F8F9FA] dark:hover:bg-[#292A2D] cursor-pointer transition-colors duration-150"
                      >
                        Reset
                      </button>
                    )}
                    {!isDone && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateValue(item.id, targetVal)
                          setExpandedItemId(null)
                        }}
                        className="min-h-[36px] px-3.5 py-1 rounded-full bg-[#1A73E8] text-white text-xs font-semibold hover:bg-[#1557B0] active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                      >
                        Penuh
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Inline drawer for custom Rupiah amount */}
              {isAmountExpanded && (
                <div className="mt-3 pt-3 border-t border-[#F1F3F4] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">Rp</span>
                    <input
                      type="number"
                      min={0}
                      max={1000000000}
                      step={1000}
                      inputMode="numeric"
                      value={currentVal === 0 ? '' : currentVal}
                      placeholder="0"
                      onChange={(e) => {
                        const raw = e.target.value.trim()
                        if (raw === '') {
                          onUpdateValue(item.id, 0)
                          return
                        }
                        const parsed = Math.max(0, Math.min(1000000000, Math.floor(Number(raw) || 0)))
                        onUpdateValue(item.id, parsed)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setExpandedItemId(null)
                      }}
                      aria-label={`Nominal ${item.name} dalam Rupiah`}
                      className="w-28 px-3 py-2 rounded-xl border border-[#DADCE0] dark:border-white/15 bg-white dark:bg-[#222630] text-xs font-semibold text-[#202124] dark:text-[#E8EAED] tabular-nums focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[5000, 20000, 50000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => onUpdateValue(item.id, currentVal + amt)}
                        className="min-h-[36px] px-3 py-1 rounded-full bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8] text-xs font-semibold hover:bg-[#D2E3FC] dark:hover:bg-[#4285F4]/30 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                      >
                        +{amt / 1000}rb
                      </button>
                    ))}
                    {currentVal > 0 && (
                      <button
                        type="button"
                        onClick={() => onUpdateValue(item.id, 0)}
                        className="min-h-[36px] px-3 py-1 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#222630] text-[#5F6368] dark:text-[#BDC1C6] text-xs font-medium hover:bg-[#F8F9FA] dark:hover:bg-[#292A2D] cursor-pointer transition-colors duration-150"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              )}
              {/* Optional non-judgmental Ramadan excuse Qadha logging strip */}
              {item.id === 'puasa' && !isDone && onLogRamadanExcuse && (
                <div className="mt-3 pt-2.5 border-t border-[#F1F3F4] dark:border-white/[0.07]">
                  {isRamadanExcuseLogged ? (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10">
                      <div className="flex items-center gap-2 text-xs text-[#3C4043] dark:text-[#BDC1C6] min-w-0">
                        <History
                          size={14}
                          strokeWidth={1.75}
                          className="text-[#1A73E8] dark:text-[#8AB4F8] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate font-medium">Tercatat di Qadha Puasa</span>
                      </div>
                      {onOpenQadha && (
                        <button
                          type="button"
                          onClick={onOpenQadha}
                          className="text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline shrink-0 cursor-pointer"
                        >
                          Lihat
                        </button>
                      )}
                    </div>
                  ) : showRamadanExcusePicker ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
                          Pilih udzur untuk dicatat (+1 hari Qadha):
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowRamadanExcusePicker(false)}
                          className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-white cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            { key: 'haid', label: 'Haid / Nifas' },
                            { key: 'sakit', label: 'Sakit' },
                            { key: 'safar', label: 'Safar' },
                          ] as { key: QadhaFastingReason; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => {
                              onLogRamadanExcuse(opt.key)
                              setShowRamadanExcusePicker(false)
                            }}
                            className="min-h-[34px] px-3 py-1 rounded-full bg-[#E8F0FE] dark:bg-[#4285F4]/20 border border-[#D2E3FC] dark:border-[#8AB4F8]/30 text-xs font-semibold text-[#1967D2] dark:text-[#8AB4F8] hover:bg-[#D2E3FC] dark:hover:bg-[#4285F4]/30 active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                        Sedang berhalangan puasa hari ini?
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowRamadanExcusePicker(true)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] hover:underline cursor-pointer shrink-0"
                      >
                        <History size={13} strokeWidth={1.75} aria-hidden="true" />
                        <span>Catat ke Qadha</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* One-tap Ramadan Amal Suggestions (only shown in Mode Ramadan when unadded suggestions remain) */}
      {ramadan?.isActive &&
        ramadanSuggestions &&
        ramadanSuggestions.length > 0 &&
        onQuickAddRamadanAmal && (
          <div className="p-4 border-t border-[#F1F3F4] dark:border-white/[0.07] bg-[#F8F9FA] dark:bg-[#14171D]">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                <Moon size={14} strokeWidth={1.75} className="text-[#5F6368] dark:text-[#9AA0A6]" aria-hidden="true" />
                <span>
                  {ramadan.isLastTenNights ? 'Amalan 10 Malam Terakhir' : 'Saran Amal Ramadan'}
                </span>
              </div>
              <span className="text-[11px] font-normal text-[#5F6368] dark:text-[#9AA0A6]">Ketuk untuk tambah</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {ramadanSuggestions.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onQuickAddRamadanAmal(s)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                    s.highlightLastTen && ramadan.isLastTenNights
                      ? 'bg-[#1A73E8] border-[#1A73E8] text-white hover:bg-[#1557B0]'
                      : 'bg-white dark:bg-[#222630] border-[#E5E7EB] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] hover:border-[#4285F4]/60 dark:hover:border-[#8AB4F8]/50 hover:text-[#1A73E8] dark:hover:text-[#8AB4F8]'
                  }`}
                >
                  <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>{s.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
        )}

      {/* Add Custom Deed Footer Action — GDG Clean Pill CTA */}
      <div className="px-4 py-3 border-t border-[#F1F3F4] dark:border-white/[0.07] bg-[#F8F9FA] dark:bg-[#14171D]">
        <button
          type="button"
          onClick={onOpenAddAmal}
          className="w-full min-h-[44px] py-2 rounded-full border border-[#DADCE0] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED] text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-[#1A73E8] dark:hover:border-[#8AB4F8] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] hover:bg-[#F8F9FA] dark:hover:bg-[#222630] active:scale-[0.98] cursor-pointer transition-[border-color,color,background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
        >
          <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
          <span>Tambah Amal Harian</span>
        </button>
      </div>
    </section>
  )
}
