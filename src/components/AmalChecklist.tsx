import React, { useState } from 'react'
import { AmalItem, MandatoryPrayerKey } from '../types'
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
  onQuickAddRamadanAmal?: (suggestion: RamadanAmalSuggestion) => void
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
      width="17"
      height="17"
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
  onQuickAddRamadanAmal,
  onChangeDate,
  onTogglePrayer,
  onToggleCheck,
  onIncrementCounter,
  onUpdateValue,
  onOpenAddAmal,
}) => {
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null)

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
    onChangeDate(nextIso)
  }

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'dome':
        return <PrayerDomeIcon />
      case 'sun':
        return <Sun size={17} strokeWidth={1.75} aria-hidden="true" />
      case 'moon':
        return <Moon size={17} strokeWidth={1.75} aria-hidden="true" />
      case 'star':
        return <Star size={17} strokeWidth={1.75} aria-hidden="true" />
      case 'book':
        return <BookOpen size={17} strokeWidth={1.75} aria-hidden="true" />
      case 'gift':
        return <Gift size={17} strokeWidth={1.75} aria-hidden="true" />
      case 'bowl':
        return <Utensils size={17} strokeWidth={1.75} aria-hidden="true" />
      case 'beads':
        return <CircleDot size={17} strokeWidth={1.75} aria-hidden="true" />
      default:
        return <Heart size={17} strokeWidth={1.75} aria-hidden="true" />
    }
  }

  return (
    <section
      id="checklist-section"
      className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
      aria-label="Checklist amal harian"
    >
      {/* GDG Event History Editorial Section Header */}
      <div className="mb-6">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]">
            {dateMeta.isPast ? (
              dateMeta.title
            ) : (
              <>
                Amal
                <br />
                Hari Ini
              </>
            )}
          </h2>

          {/* Date switcher + honest mono progress */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleShiftDay(-1)}
                disabled={!canGoBack}
                className="w-8 h-8 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 hover:border-[#202124] dark:hover:border-white/30 disabled:opacity-30 flex items-center justify-center text-[#202124] dark:text-[#E8EAED] cursor-pointer active:scale-[0.97] transition-colors"
                aria-label="Lihat hari sebelumnya"
                title="Hari sebelumnya"
              >
                <ChevronLeft size={15} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => handleShiftDay(1)}
                disabled={!canGoForward}
                className="w-8 h-8 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 hover:border-[#202124] dark:hover:border-white/30 disabled:opacity-30 flex items-center justify-center text-[#202124] dark:text-[#E8EAED] cursor-pointer active:scale-[0.97] transition-colors"
                aria-label="Lihat hari berikutnya"
                title="Hari berikutnya"
              >
                <ChevronRight size={15} strokeWidth={1.75} />
              </button>
            </div>
            <span className="font-mono text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
              {headerStatusText}
            </span>
          </div>
        </div>

        <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
          {dateMeta.isPast
            ? `Catatan ibadah untuk ${dateMeta.subtitle}.`
            : 'Tandai sholat wajib dan kebiasaan ibadah harianmu dengan tenang.'}
        </p>

        {/* Crisp 2px editorial progress bar */}
        <div className="w-full h-[3px] rounded-full bg-[#F1F3F4] dark:bg-[#222630] overflow-hidden mt-5">
          <div
            className="w-full h-full bg-[#4285F4] rounded-full origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `scaleX(${progressPercent / 100})` }}
          />
        </div>

        {/* Calm indicator strip when editing a past date */}
        {dateMeta.isPast && (
          <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#FEF7E0] dark:bg-[#F9AB00]/15 border border-[#FDE293] dark:border-[#F9AB00]/25 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-normal text-[#8F4B00] dark:text-[#FDD663] min-w-0">
              <History
                size={15}
                strokeWidth={1.75}
                className="shrink-0 text-[#B06000] dark:text-[#FDD663]"
                aria-hidden="true"
              />
              <span className="truncate">
                Koreksi riwayat · <strong className="font-semibold">{dateMeta.subtitle}</strong>
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setExpandedItemId(null)
                onChangeDate(todayIso)
              }}
              className="px-3 py-1 rounded-full bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] text-[11px] font-semibold cursor-pointer shrink-0 active:scale-[0.97] transition-transform"
            >
              Ke Hari Ini
            </button>
          </div>
        )}
      </div>

      {/* Open White Flat Hairline List (Exact GDG Event History Row Pattern) */}
      <div className="border-t border-[#F1F3F4] dark:border-white/[0.07] divide-y divide-[#F1F3F4] dark:divide-white/[0.07]">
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
              <div key={item.id} className="py-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                    {renderIcon(item.icon)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED] leading-tight">
                        {item.name}
                      </span>
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
                        Wajib
                      </span>
                    </div>
                    {item.note && (
                      <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
                        {item.note}
                      </p>
                    )}
                  </div>

                  <span className="font-mono text-xs font-semibold text-[#202124] dark:text-[#E8EAED] shrink-0 tabular-nums">
                    {prayersDoneCount}/5
                  </span>
                </div>

                {/* 5 individual prayer toggles — monochrome ink restraint (#202124 checked) */}
                <div className="grid grid-cols-5 gap-1.5 mt-3.5">
                  {MANDATORY_PRAYERS.map((p) => {
                    const checked = Boolean(checks[p.key])
                    return (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => onTogglePrayer(p.key)}
                        aria-pressed={checked}
                        className={`min-h-[54px] py-2 px-1 rounded-xl border text-center flex flex-col items-center justify-center gap-1.5 transition-[background-color,border-color,color,transform] duration-150 cursor-pointer active:scale-[0.97] ${
                          checked
                            ? 'bg-[#202124] dark:bg-[#E8EAED] border-[#202124] dark:border-[#E8EAED] text-white dark:text-[#111317]'
                            : 'bg-white dark:bg-[#181B22] border-[#E5E7EB] dark:border-white/10 text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124]/40 dark:hover:border-white/30 hover:text-[#202124] dark:hover:text-white'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center ${
                            checked
                              ? 'bg-white/20 dark:bg-black/15 text-white dark:text-[#111317]'
                              : 'border border-[#D1D5DB] dark:border-white/25 bg-white dark:bg-[#111317]'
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
              className="py-5 px-3 -mx-3 rounded-xl hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] transition-colors duration-150"
            >
              <div className="flex items-center gap-3">
                {/* Monochrome icon tile */}
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors duration-150 ${
                    isDone
                      ? 'bg-[#202124] dark:bg-[#E8EAED] border-[#202124] dark:border-[#E8EAED] text-white dark:text-[#111317]'
                      : 'bg-[#F8F9FA] dark:bg-[#181B22] border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6]'
                  }`}
                >
                  {renderIcon(item.icon)}
                </div>

                {/* Title & Notes */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED] leading-tight truncate">
                      {item.name}
                    </span>
                    {item.isLocked && (
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
                        Wajib
                      </span>
                    )}
                  </div>
                  {item.note && (
                    <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
                      {item.note}
                    </p>
                  )}
                </div>

                {/* Controls based on type — monochrome ink restraint */}
                {item.type === 'checklist' && (
                  <button
                    type="button"
                    onClick={() => onToggleCheck(item.id)}
                    aria-pressed={Boolean(item.done)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-[background-color,border-color,color,transform] duration-150 cursor-pointer shrink-0 active:scale-[0.97] ${
                      item.done
                        ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317]'
                        : 'border border-[#D1D5DB] dark:border-white/20 bg-white dark:bg-[#181B22] hover:border-[#202124] dark:hover:border-white/50'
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
                      className="w-8 h-8 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] flex items-center justify-center text-[#5F6368] dark:text-[#BDC1C6] hover:border-[#202124] disabled:opacity-35 cursor-pointer active:scale-[0.97]"
                      aria-label={`Kurangi ${item.name}`}
                    >
                      <Minus size={14} strokeWidth={1.75} />
                    </button>
                    <span className="font-mono text-xs font-semibold min-w-[34px] text-center text-[#202124] dark:text-[#E8EAED] tabular-nums">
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
                      className="w-8 h-8 rounded-full bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] flex items-center justify-center hover:opacity-90 cursor-pointer active:scale-[0.97]"
                      aria-label={`Tambah ${item.name}`}
                    >
                      <Plus size={14} strokeWidth={2} />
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
                        className={`min-h-[34px] px-3 py-1 rounded-full border font-mono text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                          isTargetExpanded
                            ? 'border-[#202124] dark:border-[#E8EAED] bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317]'
                            : 'bg-white dark:bg-[#181B22] border-[#E5E7EB] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] hover:border-[#202124]/50'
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
                      className={`w-9 h-9 rounded-full flex items-center justify-center transition-[background-color,border-color,color,transform] duration-150 cursor-pointer shrink-0 active:scale-[0.97] ${
                        isDone
                          ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317]'
                          : 'border border-[#D1D5DB] dark:border-white/20 bg-white dark:bg-[#181B22] hover:border-[#202124] dark:hover:border-white/50'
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
                      className={`min-h-[34px] px-3 py-1 rounded-full border font-mono text-xs font-medium tabular-nums cursor-pointer transition-colors ${
                        isAmountExpanded
                          ? 'border-[#202124] dark:border-[#E8EAED] bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317]'
                          : 'bg-white dark:bg-[#181B22] border-[#E5E7EB] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] hover:border-[#202124]/50'
                      }`}
                    >
                      Rp {currentVal.toLocaleString('id-ID')}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateValue(item.id, currentVal + 10000)}
                      className="min-h-[34px] px-3 py-1 rounded-full bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] text-xs font-medium hover:opacity-90 cursor-pointer active:scale-[0.97] transition-transform"
                      aria-label={`Tambah Rp 10.000 untuk ${item.name}`}
                    >
                      +10rb
                    </button>
                  </div>
                )}
              </div>

              {/* Subtle slim progress bar when target is partially completed */}
              {showTargetMiniBar && (
                <div className="mt-3 w-full h-[3px] rounded-full bg-[#F1F3F4] dark:bg-[#222630] overflow-hidden">
                  <div
                    className="w-full h-full bg-[#4285F4] rounded-full origin-left transition-transform duration-300"
                    style={{ transform: `scaleX(${Math.min(1, currentVal / targetVal)})` }}
                  />
                </div>
              )}

              {/* Inline drawer for partial/custom target values */}
              {isTargetExpanded && (
                <div className="mt-3.5 pt-3.5 border-t border-[#F1F3F4] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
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
                      className="w-16 px-2 py-2 rounded-xl border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-center font-mono text-xs font-semibold text-[#202124] dark:text-[#E8EAED] tabular-nums focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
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
                        className="min-h-[34px] px-3 py-1 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] text-xs font-medium hover:border-[#202124] active:scale-[0.97] transition-colors cursor-pointer"
                      >
                        +{step}
                      </button>
                    ))}
                    {currentVal > 0 && (
                      <button
                        type="button"
                        onClick={() => onUpdateValue(item.id, 0)}
                        className="min-h-[34px] px-3 py-1 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#5F6368] dark:text-[#9AA0A6] text-xs font-medium hover:text-[#202124] cursor-pointer"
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
                        className="min-h-[34px] px-3.5 py-1 rounded-full bg-[#1A73E8] text-white text-xs font-medium hover:bg-[#1557B0] active:scale-[0.97] cursor-pointer"
                      >
                        Penuh
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Inline drawer for custom Rupiah amount */}
              {isAmountExpanded && (
                <div className="mt-3.5 pt-3.5 border-t border-[#F1F3F4] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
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
                      className="w-28 px-3 py-2 rounded-xl border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] font-mono text-xs font-semibold text-[#202124] dark:text-[#E8EAED] tabular-nums focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[5000, 20000, 50000].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => onUpdateValue(item.id, currentVal + amt)}
                        className="min-h-[34px] px-3 py-1 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] text-xs font-medium hover:border-[#202124] active:scale-[0.97] cursor-pointer"
                      >
                        +{amt / 1000}rb
                      </button>
                    ))}
                    {currentVal > 0 && (
                      <button
                        type="button"
                        onClick={() => onUpdateValue(item.id, 0)}
                        className="min-h-[34px] px-3 py-1 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#5F6368] dark:text-[#9AA0A6] text-xs font-medium hover:text-[#202124] cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* One-tap Ramadan Amal Suggestions */}
      {ramadan?.isActive &&
        ramadanSuggestions &&
        ramadanSuggestions.length > 0 &&
        onQuickAddRamadanAmal && (
          <div className="mt-5 pt-5 border-t border-[#F1F3F4] dark:border-white/[0.07]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                <Moon size={14} strokeWidth={1.75} className="text-[#5F6368] dark:text-[#9AA0A6]" aria-hidden="true" />
                <span>
                  {ramadan.isLastTenNights ? 'Amalan 10 Malam Terakhir' : 'Saran Amal Ramadan'}
                </span>
              </div>
              <span className="text-[11px] font-normal text-[#5F6368] dark:text-[#9AA0A6]">
                Ketuk untuk tambah
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {ramadanSuggestions.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onQuickAddRamadanAmal(s)}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.97] transition-colors cursor-pointer ${
                    s.highlightLastTen && ramadan.isLastTenNights
                      ? 'bg-[#1A73E8] border-[#1A73E8] text-white hover:bg-[#1557B0]'
                      : 'bg-white dark:bg-[#181B22] border-[#E5E7EB] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] hover:border-[#202124]'
                  }`}
                >
                  <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>{s.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>
        )}

      {/* Clean GDG Secondary Pill CTA */}
      <div className="mt-6">
        <button
          type="button"
          onClick={onOpenAddAmal}
          className="w-full min-h-[44px] py-3 px-6 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED] text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-[#F8F9FA] dark:hover:bg-[#222630] hover:border-[#D1D5DB] active:scale-[0.98] cursor-pointer transition-colors"
        >
          <Plus size={15} strokeWidth={2} aria-hidden="true" />
          <span>Tambah Amal Harian</span>
        </button>
      </div>
    </section>
  )
}
