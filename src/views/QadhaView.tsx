import React, { useState, useMemo } from 'react'
import {
  ArrowLeft,
  Check,
  Plus,
  Minus,
  Moon,
  Clock,
  History,
  Undo2,
  ChevronDown,
  Calendar,
  ShieldCheck,
  Trash2,
  Sunrise,
  Sun,
  Sunset,
  Utensils,
} from 'lucide-react'
import type { MandatoryPrayerKey, QadhaFastingReason, QadhaState } from '../types'
import type { HijriHeroData } from '../services/hijriService'
import type { RamadanContext } from '../utils/ramadan'
import { SKY_THEMES, type SkyThemeSpec } from '../utils/skyTheme'
import { MosqueSkyline } from '../components/MosqueSkyline'
import { HeroSkyScene } from '../components/HeroSkyScene'
import { formatShortDateId } from '../utils/recapStats'
import {
  QADHA_FASTING_REASONS,
  QADHA_PRAYER_LIST,
  QADHA_PRAYER_PACE_PRESETS,
  formatQadhaHistoryTitle,
  getQadhaSummary,
  getRecommendedQadhaFastingDays,
} from '../utils/qadha'

interface QadhaViewProps {
  qadha: QadhaState
  todayIso: string
  hijriData?: HijriHeroData | null
  ramadan?: RamadanContext
  skyTheme?: SkyThemeSpec
  onAddFasting: (days: number, reason?: QadhaFastingReason) => void
  onPayFasting: (days: number) => void
  onSetFastingRemaining: (nextDays: number) => void
  onAddFidyah: (days: number) => void
  onPayFidyah: (days: number) => void
  onAddPrayer: (prayer: MandatoryPrayerKey, count: number) => void
  onPayPrayer: (prayer: MandatoryPrayerKey, count: number) => void
  onSetPrayerRemaining: (prayer: MandatoryPrayerKey, nextCount: number) => void
  onAddFullDayPrayers: (days: number) => void
  onPayFullDayPrayers: () => void
  onChangePrayerPace: (pace: number) => void
  onUndoHistory: (entryId: string) => void
  onResetAll: () => void
  onBack: () => void
}

type QadhaSubTab = 'puasa' | 'sholat' | 'riwayat'

function renderPrayerIcon(key: MandatoryPrayerKey) {
  switch (key) {
    case 'subuh':
      return <Sunrise size={17} strokeWidth={1.75} aria-hidden="true" />
    case 'dzuhur':
    case 'ashar':
      return <Sun size={17} strokeWidth={1.75} aria-hidden="true" />
    case 'maghrib':
      return <Sunset size={17} strokeWidth={1.75} aria-hidden="true" />
    case 'isya':
    default:
      return <Moon size={17} strokeWidth={1.75} aria-hidden="true" />
  }
}

export const QadhaView: React.FC<QadhaViewProps> = ({
  qadha,
  todayIso,
  hijriData,
  ramadan,
  skyTheme,
  onAddFasting,
  onPayFasting,
  onSetFastingRemaining,
  onAddFidyah,
  onPayFidyah,
  onAddPrayer,
  onPayPrayer,
  onSetPrayerRemaining,
  onAddFullDayPrayers,
  onPayFullDayPrayers,
  onChangePrayerPace,
  onUndoHistory,
  onResetAll,
  onBack,
}) => {
  const activeSky = skyTheme || SKY_THEMES.classic
  const summary = useMemo(() => getQadhaSummary(qadha), [qadha])
  const recommendedDays = useMemo(
    () => getRecommendedQadhaFastingDays(todayIso, hijriData, 4),
    [todayIso, hijriData]
  )

  const [activeSubTab, setActiveSubTab] = useState<QadhaSubTab>(() =>
    summary.fastingRemaining === 0 && summary.prayersRemaining > 0 ? 'sholat' : 'puasa'
  )

  // Inline editing state for fasting remaining count
  const [editingFasting, setEditingFasting] = useState(false)
  const [fastingDraft, setFastingDraft] = useState('')

  // Inline editing state for a specific prayer remaining count
  const [editingPrayerKey, setEditingPrayerKey] = useState<MandatoryPrayerKey | null>(null)
  const [prayerDraft, setPrayerDraft] = useState('')

  // Optional Fidyah accordion & 2-tap reset confirmation
  const [showFidyah, setShowFidyah] = useState(
    qadha.fasting.fidyahRemainingDays > 0 || qadha.fasting.fidyahCompletedDays > 0
  )
  const [confirmReset, setConfirmReset] = useState(false)

  const commitFastingDraft = () => {
    if (fastingDraft.trim() !== '') {
      const parsed = Number(fastingDraft)
      if (Number.isFinite(parsed) && parsed >= 0) {
        onSetFastingRemaining(Math.floor(parsed))
      }
    }
    setEditingFasting(false)
  }

  const startEditPrayer = (key: MandatoryPrayerKey) => {
    setEditingPrayerKey(key)
    setPrayerDraft(String(qadha.prayers.remaining[key]))
  }

  const commitPrayerDraft = (key: MandatoryPrayerKey) => {
    if (prayerDraft.trim() !== '') {
      const parsed = Number(prayerDraft)
      if (Number.isFinite(parsed) && parsed >= 0) {
        onSetPrayerRemaining(key, Math.floor(parsed))
      }
    }
    setEditingPrayerKey(null)
  }

  const hasAnyRecord =
    summary.totalRemaining > 0 ||
    summary.totalCompleted > 0 ||
    summary.fidyahRemaining > 0 ||
    summary.fidyahCompleted > 0 ||
    qadha.history.length > 0

  return (
    <div className="space-y-5 pb-28">
      {/* Top Bar with Back Button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-[#202124] dark:text-[#E8EAED] hover:border-[#DADCE0] dark:hover:border-white/20 cursor-pointer active:scale-[0.97] transition-[border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0"
          aria-label="Kembali ke Beranda"
        >
          <ArrowLeft size={18} strokeWidth={1.75} />
        </button>
        <div className="min-w-0">
          <h1 className="text-xl font-bold text-[#202124] dark:text-[#E8EAED] tracking-tight">
            Hutang Ibadah (Qadha)
          </h1>
          <p className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 truncate">
            Catatan privat sholat &amp; puasa · tersimpan di perangkat
          </p>
        </div>
      </div>

      {/* Living-Sky Hero Summary Card + Frosted Glass Sub-Info */}
      <section
        aria-label="Ringkasan hutang ibadah"
        style={{ background: activeSky.gradient, boxShadow: activeSky.shadow }}
        className="relative overflow-hidden text-white p-5 rounded-2xl transition-[box-shadow] duration-500"
      >
        <HeroSkyScene theme={activeSky} compact />
        <div className="absolute inset-x-0 bottom-0 z-[3] pointer-events-none opacity-45">
          <MosqueSkyline
            className="w-full h-auto max-h-[84px]"
            windowFill={activeSky.mosqueWindowFill}
          />
        </div>

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-2xl font-bold text-white tracking-[-0.02em] leading-tight tabular-nums">
                {summary.totalRemaining === 0
                  ? summary.totalCompleted > 0
                    ? 'Alhamdulillah, Lunas'
                    : 'Belum Ada Catatan'
                  : `${summary.fastingRemaining} hr · ${summary.prayersRemaining} wkt`}
              </div>
              <p
                className="text-xs font-medium mt-1 tabular-nums"
                style={{ color: activeSky.secondaryTextColor }}
              >
                {summary.totalRemaining === 0
                  ? summary.totalCompleted > 0
                    ? `${summary.totalCompleted} qadha ibadah telah tertunaikan`
                    : 'Catat qadha puasa atau sholat yang ingin kamu cicil'
                  : summary.totalCompleted > 0
                    ? `${summary.totalCompleted} qadha sudah terbayar · teruskan perlahan`
                    : 'Tunaikan perlahan sesuai kemampuan dengan tenang'}
              </p>
            </div>

            {(summary.totalRemaining > 0 || summary.totalCompleted > 0) && (
              <span className="px-3 py-1 rounded-full bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-white text-xs font-semibold tabular-nums shrink-0">
                {summary.overallPercent}% lunas
              </span>
            )}
          </div>

          {/* Progress Bar */}
          <div
            className="w-full h-2 rounded-full bg-white/20 overflow-hidden mt-4"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={summary.overallPercent}
            aria-label="Progres pelunasan qadha ibadah"
          >
            <div
              className="w-full h-full bg-[#81C995] rounded-full origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `scaleX(${summary.overallPercent / 100})` }}
            />
          </div>

          {/* 2 Frosted Glass Summary Tiles */}
          <div className="grid grid-cols-2 gap-2.5 mt-4">
            <button
              type="button"
              onClick={() => setActiveSubTab('puasa')}
              className="rounded-2xl bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] px-3.5 py-3 text-left hover:bg-[#0B1220]/45 active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer"
            >
              <div
                className="text-[11px] font-medium"
                style={{ color: activeSky.secondaryTextColor }}
              >
                Hutang Puasa
              </div>
              <div className="text-base font-bold text-white mt-0.5 tabular-nums">
                {summary.fastingRemaining} hari
              </div>
              <div
                className="text-[11px] font-medium mt-0.5 tabular-nums truncate"
                style={{ color: activeSky.secondaryTextColor }}
              >
                {summary.fastingCompleted > 0
                  ? `${summary.fastingCompleted} hari terbayar`
                  : summary.fidyahRemaining > 0
                    ? `+ ${summary.fidyahRemaining} hr fidyah`
                    : 'Puasa Ramadan'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('sholat')}
              className="rounded-2xl bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] px-3.5 py-3 text-left hover:bg-[#0B1220]/45 active:scale-[0.98] transition-[background-color,transform] duration-150 cursor-pointer"
            >
              <div
                className="text-[11px] font-medium"
                style={{ color: activeSky.secondaryTextColor }}
              >
                Hutang Sholat
              </div>
              <div className="text-base font-bold text-white mt-0.5 tabular-nums">
                {summary.prayersRemaining} waktu
              </div>
              <div
                className="text-[11px] font-medium mt-0.5 tabular-nums truncate"
                style={{ color: activeSky.secondaryTextColor }}
              >
                {summary.estimatedPrayerDays !== null
                  ? `± ${summary.estimatedPrayerDays} hr (${qadha.dailyPrayerPace} wkt/hr)`
                  : summary.prayersCompleted > 0
                    ? `${summary.prayersCompleted} waktu terbayar`
                    : '5 waktu fardhu'}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Main 3-Tab Card: Puasa | Sholat 5 Waktu | Riwayat */}
      <div className="glass-card overflow-hidden">
        <div
          className="grid grid-cols-3 border-b border-[#F1F3F4] dark:border-white/[0.07] bg-white dark:bg-transparent"
          role="tablist"
          aria-label="Kategori catatan qadha"
        >
          {(
            [
              { id: 'puasa', label: 'Puasa', count: summary.fastingRemaining },
              { id: 'sholat', label: 'Sholat', count: summary.prayersRemaining },
              { id: 'riwayat', label: 'Riwayat', count: qadha.history.length },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeSubTab === tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`min-h-[46px] py-3 px-2 text-xs font-semibold transition-colors duration-150 cursor-pointer relative inline-flex items-center justify-center gap-1.5 ${
                activeSubTab === tab.id
                  ? 'text-[#1A73E8] dark:text-[#8AB4F8]'
                  : 'text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums leading-none ${
                    activeSubTab === tab.id
                      ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8]'
                      : 'bg-[#F1F3F4] dark:bg-[#222630] text-[#5F6368] dark:text-[#9AA0A6]'
                  }`}
                >
                  {tab.count}
                </span>
              )}
              {activeSubTab === tab.id && (
                <span className="absolute bottom-0 inset-x-4 h-[2px] rounded-full bg-[#4285F4]" />
              )}
            </button>
          ))}
        </div>

        {/* ================= TAB 1: QADHA PUASA ================= */}
        {activeSubTab === 'puasa' && (
          <div className="p-5 space-y-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight text-[#202124] dark:text-[#E8EAED]">
                Qadha Puasa Ramadan
              </h2>
              <span className="text-xs font-semibold text-[#137333] dark:text-[#81C995] tabular-nums">
                {summary.fastingCompleted} terbayar
              </span>
            </div>

            {/* Center Editable Stepper */}
            <div className="flex items-center justify-center gap-6 pt-2 pb-1">
              <button
                type="button"
                onClick={() => onPayFasting(1)}
                disabled={summary.fastingRemaining <= 0}
                className="w-12 h-12 rounded-full border border-[#E5E7EB] dark:border-white/10 bg-[#F8F9FA] dark:bg-[#222630] flex items-center justify-center text-[#3C4043] dark:text-[#BDC1C6] hover:bg-[#F1F3F4] dark:hover:bg-[#292A2D] disabled:opacity-35 active:scale-[0.97] transition-[background-color,transform] duration-150 cursor-pointer"
                aria-label="Kurangi 1 hari hutang puasa (bayar)"
              >
                <Minus size={18} strokeWidth={1.75} />
              </button>

              <div className="text-center min-w-[116px]">
                {editingFasting ? (
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={fastingDraft}
                    onChange={(e) => setFastingDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    onBlur={commitFastingDraft}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitFastingDraft()
                      if (e.key === 'Escape') setEditingFasting(false)
                    }}
                    aria-label="Jumlah sisa hari hutang puasa"
                    className="w-[96px] text-4xl font-bold text-[#1A73E8] dark:text-[#8AB4F8] tabular-nums leading-none text-center bg-[#E8F0FE] dark:bg-[#222630] rounded-xl py-1 border border-[#D2E3FC] dark:border-[#8AB4F8]/40 focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/30"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setFastingDraft(String(summary.fastingRemaining))
                      setEditingFasting(true)
                    }}
                    className="text-4xl font-bold text-[#1A73E8] dark:text-[#8AB4F8] tabular-nums leading-none px-3 py-1 rounded-xl hover:bg-[#E8F0FE]/60 dark:hover:bg-[#222630] cursor-text transition-colors duration-150"
                    aria-label={`Sisa ${summary.fastingRemaining} hari hutang puasa. Ketuk untuk mengetik angka langsung`}
                  >
                    {summary.fastingRemaining}
                  </button>
                )}
                <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-1.5">
                  {editingFasting ? 'ketik lalu Enter' : 'hari tersisa · ketuk angka untuk ubah'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAddFasting(1)}
                className="w-12 h-12 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-[#202124] dark:text-[#E8EAED] flex items-center justify-center hover:bg-[#E8F0FE] dark:hover:bg-[#292A2D] hover:border-[#D2E3FC] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-150 cursor-pointer"
                aria-label="Tambah 1 hari hutang puasa"
              >
                <Plus size={18} strokeWidth={1.75} />
              </button>
            </div>

            {/* Primary Pay 1 Day CTA */}
            <button
              type="button"
              onClick={() => onPayFasting(1)}
              disabled={summary.fastingRemaining <= 0}
              className={`w-full min-h-[46px] py-3 px-5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                summary.fastingRemaining > 0
                  ? 'bg-[#1A73E8] text-white hover:bg-[#1557B0] active:scale-[0.98] cursor-pointer'
                  : 'bg-[#E6F4EA] dark:bg-[#34A853]/15 text-[#137333] dark:text-[#81C995] cursor-default'
              }`}
            >
              <Check size={16} strokeWidth={2.25} aria-hidden="true" />
              <span>
                {summary.fastingRemaining > 0
                  ? 'Bayar 1 Hari Puasa Hari Ini'
                  : 'Tidak Ada Hutang Puasa'}
              </span>
            </button>

            {/* Quick Add by Reason Chips */}
            <div className="pt-4 border-t border-[#F1F3F4] dark:border-white/[0.07] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                  Tambah dengan alasan
                </span>
                <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">+1 hari</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QADHA_FASTING_REASONS.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => onAddFasting(1, r.key)}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-xs font-semibold text-[#202124] dark:text-[#E8EAED] hover:border-[#4285F4]/60 dark:hover:border-[#8AB4F8]/50 hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] active:scale-[0.97] inline-flex items-center gap-1 transition-colors duration-150 cursor-pointer"
                  >
                    <Plus size={13} strokeWidth={2} aria-hidden="true" />
                    <span>{r.shortLabel}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Recommended Upcoming Qadha Fasting Days */}
            <div className="pt-4 border-t border-[#F1F3F4] dark:border-white/[0.07] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                  <Calendar size={14} strokeWidth={1.75} className="text-[#1A73E8] dark:text-[#8AB4F8]" aria-hidden="true" />
                  <span>Rekomendasi Hari Bayar Puasa</span>
                </div>
                <span className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                  {ramadan?.isRealRamadan ? 'Setelah Ramadan' : 'Terdekat'}
                </span>
              </div>

              {recommendedDays.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {recommendedDays.map((day) => (
                    <div
                      key={day.iso}
                      className="rounded-xl bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                          {day.isToday ? 'Hari ini' : day.weekday}, {day.dateLabel}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 truncate">
                        {day.tags.join(' · ')}
                        {day.hijriLabel ? ` · ${day.hijriLabel}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                  Saat ini sedang bulan Ramadan. Jadwal rekomendasi qadha muncul otomatis setelah Idul Fitri (mulai 2 Syawal).
                </p>
              )}
              <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                Otomatis melewati hari yang diharamkan berpuasa (1 Syawal, 10–13 Dzulhijjah).
              </p>
            </div>

            {/* Collapsible Optional Fidyah Panel */}
            <div className="pt-4 border-t border-[#F1F3F4] dark:border-white/[0.07]">
              <button
                type="button"
                onClick={() => setShowFidyah((v) => !v)}
                aria-expanded={showFidyah}
                aria-controls="fidyah-panel"
                className="w-full flex items-center justify-between gap-2 text-left cursor-pointer py-1"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#FEF7E0] dark:bg-[#F9AB00]/15 text-[#B06000] dark:text-[#FDD663] flex items-center justify-center shrink-0">
                    <Utensils size={15} strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                      Catatan Fidyah (Opsional)
                    </div>
                    <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] truncate">
                      {summary.fidyahRemaining > 0
                        ? `Sisa ${summary.fidyahRemaining} hari · ${summary.fidyahCompleted} tertunaikan`
                        : summary.fidyahCompleted > 0
                          ? `${summary.fidyahCompleted} hari fidyah tertunaikan`
                          : 'Khusus udzur syar’i yang tidak mampu berpuasa'}
                    </div>
                  </div>
                </div>
                <ChevronDown
                  size={16}
                  strokeWidth={1.75}
                  className={`text-[#5F6368] dark:text-[#9AA0A6] shrink-0 transition-transform duration-200 ${
                    showFidyah ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {showFidyah && (
                <div
                  id="fidyah-panel"
                  className="mt-3 p-3.5 rounded-xl bg-[#F8F9FA] dark:bg-[#14171D] border border-[#E5E7EB] dark:border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-base font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums">
                        {summary.fidyahRemaining} hari fidyah
                      </div>
                      <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">
                        {summary.fidyahCompleted} hari sudah ditunaikan
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onAddFidyah(1)}
                        className="min-h-[36px] px-3 py-1 rounded-full bg-white dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/15 text-xs font-semibold text-[#202124] dark:text-[#E8EAED] hover:border-[#4285F4]/60 cursor-pointer active:scale-[0.97]"
                      >
                        +1 Hr
                      </button>
                      <button
                        type="button"
                        onClick={() => onPayFidyah(1)}
                        disabled={summary.fidyahRemaining <= 0}
                        className="min-h-[36px] px-3.5 py-1 rounded-full bg-[#1A73E8] text-white text-xs font-semibold hover:bg-[#1557B0] disabled:opacity-35 cursor-pointer active:scale-[0.97]"
                      >
                        Tunaikan 1
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                    Fidyah (memberi makan 1 orang miskin per hari) berlaku bagi lansia renta, sakit menahun tanpa harapan sembuh, atau kondisi syar&apos;i tertentu sesuai panduan ulama.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: QADHA SHOLAT 5 WAKTU ================= */}
        {activeSubTab === 'sholat' && (
          <div className="divide-y divide-[#F1F3F4] dark:divide-white/[0.07]">
            {/* Bulk 1-Day Full Actions Header */}
            <div className="p-4 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold tracking-tight text-[#202124] dark:text-[#E8EAED]">
                  Qadha Sholat 5 Waktu
                </h2>
                <span className="text-xs font-semibold text-[#137333] dark:text-[#81C995] tabular-nums">
                  {summary.prayersCompleted} terbayar
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onAddFullDayPrayers(1)}
                  className="min-h-[42px] px-3 py-2 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-xs font-semibold text-[#202124] dark:text-[#E8EAED] hover:bg-[#F1F3F4] dark:hover:bg-[#292A2D] inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-colors cursor-pointer"
                >
                  <Plus size={14} strokeWidth={2} aria-hidden="true" />
                  <span>1 Hari (5 Waktu)</span>
                </button>

                <button
                  type="button"
                  onClick={onPayFullDayPrayers}
                  disabled={summary.payablePrayerSlotsCount === 0}
                  className="min-h-[42px] px-3 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-semibold hover:bg-[#1557B0] disabled:opacity-40 inline-flex items-center justify-center gap-1.5 active:scale-[0.97] transition-colors cursor-pointer"
                >
                  <Check size={14} strokeWidth={2.25} aria-hidden="true" />
                  <span>
                    {summary.payablePrayerSlotsCount === 5 || summary.payablePrayerSlotsCount === 0
                      ? 'Bayar 1 Hari Penuh'
                      : `Bayar ${summary.payablePrayerSlotsCount} Waktu`}
                  </span>
                </button>
              </div>
            </div>

            {/* 5 Mandatory Prayer Rows */}
            {QADHA_PRAYER_LIST.map((p) => {
              const rem = qadha.prayers.remaining[p.key]
              const comp = qadha.prayers.completed[p.key]
              const isEditingThis = editingPrayerKey === p.key

              return (
                <div
                  key={p.key}
                  className="px-4 py-3.5 flex items-center justify-between gap-2.5 hover:bg-[#F8F9FA]/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        rem > 0
                          ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8]'
                          : 'bg-[#F8F9FA] dark:bg-[#222630] border border-[#F1F3F4] dark:border-white/[0.06] text-[#5F6368] dark:text-[#9AA0A6]'
                      }`}
                    >
                      {renderPrayerIcon(p.key)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#202124] dark:text-[#E8EAED] leading-tight">
                        {p.label}
                      </div>
                      <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 tabular-nums truncate">
                        {comp > 0 ? `${p.rakaat} rkt · ${comp} lunas` : `${p.rakaat} rakaat`}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPayPrayer(p.key, 1)}
                      disabled={rem <= 0}
                      className={`min-h-[36px] px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition-colors active:scale-[0.97] ${
                        rem > 0
                          ? 'bg-[#E6F4EA] dark:bg-[#34A853]/15 text-[#137333] dark:text-[#81C995] hover:bg-[#CEEAD6] dark:hover:bg-[#34A853]/25 cursor-pointer'
                          : 'bg-[#F8F9FA] dark:bg-[#222630] text-[#9AA0A6] dark:text-[#5F6368] cursor-default opacity-50'
                      }`}
                      aria-label={`Bayar 1 kali qadha ${p.label}`}
                    >
                      <Check size={13} strokeWidth={2.25} aria-hidden="true" />
                      <span>Bayar</span>
                    </button>

                    {isEditingThis ? (
                      <input
                        type="text"
                        inputMode="numeric"
                        autoFocus
                        value={prayerDraft}
                        onChange={(e) => setPrayerDraft(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        onBlur={() => commitPrayerDraft(p.key)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') commitPrayerDraft(p.key)
                          if (e.key === 'Escape') setEditingPrayerKey(null)
                        }}
                        aria-label={`Sisa hutang sholat ${p.label}`}
                        className="w-11 min-h-[36px] px-1.5 rounded-full bg-[#E8F0FE] dark:bg-[#222630] border border-[#1A73E8] dark:border-[#8AB4F8] text-center text-xs font-bold text-[#1967D2] dark:text-[#8AB4F8] tabular-nums focus:outline-none"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEditPrayer(p.key)}
                        className={`min-w-[40px] min-h-[36px] px-2 rounded-full border text-xs font-bold tabular-nums cursor-text transition-colors ${
                          rem > 0
                            ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 border-[#D2E3FC] dark:border-[#8AB4F8]/35 text-[#1967D2] dark:text-[#8AB4F8]'
                            : 'bg-white dark:bg-[#222630] border-[#E5E7EB] dark:border-white/10 text-[#5F6368] dark:text-[#9AA0A6]'
                        }`}
                        aria-label={`Sisa ${rem} kali qadha ${p.label}. Ketuk untuk ubah angka`}
                      >
                        {rem}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onAddPrayer(p.key, 1)}
                      className="w-9 h-9 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-[#202124] dark:text-[#E8EAED] hover:border-[#4285F4]/60 hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] flex items-center justify-center cursor-pointer active:scale-[0.97] transition-colors"
                      aria-label={`Tambah 1 kali hutang ${p.label}`}
                    >
                      <Plus size={14} strokeWidth={2} />
                    </button>
                  </div>
                </div>
              )
            })}

            {/* Daily Installment Pace Calculator */}
            <div className="p-4 bg-[#F8F9FA] dark:bg-[#14171D] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#202124] dark:text-[#E8EAED]">
                  <Clock size={14} strokeWidth={1.75} className="text-[#5F6368] dark:text-[#9AA0A6]" aria-hidden="true" />
                  <span>Target cicilan harian</span>
                </div>
                <span className="text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8] tabular-nums">
                  {summary.estimatedPrayerDays !== null
                    ? `± ${summary.estimatedPrayerDays} hari lagi`
                    : 'Selesai'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {QADHA_PRAYER_PACE_PRESETS.map((pace) => {
                  const selected = qadha.dailyPrayerPace === pace
                  return (
                    <button
                      key={pace}
                      type="button"
                      onClick={() => onChangePrayerPace(pace)}
                      aria-pressed={selected}
                      className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1A73E8] text-white'
                          : 'bg-white dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] hover:bg-[#F1F3F4] dark:hover:bg-[#292A2D]'
                      }`}
                    >
                      {pace} waktu/hr
                    </button>
                  )
                })}
              </div>
              <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                Ketuk angka sisa di setiap baris untuk langsung mengetik jumlah hutang sholat masa lalu (mis. 30).
              </p>
            </div>
          </div>
        )}

        {/* ================= TAB 3: RIWAYAT & UNDO ================= */}
        {activeSubTab === 'riwayat' && (
          <div className="p-4 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold tracking-tight text-[#202124] dark:text-[#E8EAED]">
                Riwayat Catatan
              </h2>
              <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                {qadha.history.length} aktivitas
              </span>
            </div>

            {qadha.history.length > 0 ? (
              <div className="divide-y divide-[#F1F3F4] dark:divide-white/[0.07] border-t border-[#F1F3F4] dark:border-white/[0.07]">
                {qadha.history.map((entry) => {
                  const { weekdayShort, dayMonth } = formatShortDateId(entry.dateIso)
                  const isPay = entry.action === 'pay'
                  return (
                    <div
                      key={entry.id}
                      className="py-3 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                            isPay
                              ? 'bg-[#E6F4EA] dark:bg-[#34A853]/15 text-[#137333] dark:text-[#81C995]'
                              : entry.action === 'add'
                                ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8]'
                                : 'bg-[#F8F9FA] dark:bg-[#222630] text-[#5F6368] dark:text-[#9AA0A6]'
                          }`}
                        >
                          {isPay ? (
                            <Check size={14} strokeWidth={2.25} aria-hidden="true" />
                          ) : entry.action === 'add' ? (
                            <Plus size={14} strokeWidth={2} aria-hidden="true" />
                          ) : (
                            <History size={14} strokeWidth={1.75} aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] leading-snug">
                            {formatQadhaHistoryTitle(entry)}
                          </div>
                          <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                            {weekdayShort}, {dayMonth}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onUndoHistory(entry.id)}
                        className="min-h-[32px] px-2.5 py-1 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-[11px] font-semibold text-[#5F6368] dark:text-[#BDC1C6] hover:text-[#1A73E8] dark:hover:text-[#8AB4F8] hover:border-[#D2E3FC] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                        aria-label={`Batalkan catatan: ${formatQadhaHistoryTitle(entry)}`}
                      >
                        <Undo2 size={12} strokeWidth={2} aria-hidden="true" />
                        <span>Batal</span>
                      </button>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="py-8 text-center space-y-1.5">
                <p className="text-sm font-semibold text-[#202124] dark:text-[#E8EAED]">
                  Belum ada riwayat
                </p>
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                  Setiap penambahan atau pembayaran qadha puasa dan sholat akan tercatat di sini dan bisa dibatalkan kapan saja.
                </p>
              </div>
            )}

            {hasAnyRecord && (
              <div className="pt-3 border-t border-[#F1F3F4] dark:border-white/[0.07] flex justify-end">
                {confirmReset ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-xs font-semibold text-[#3C4043] dark:text-[#BDC1C6] cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll()
                        setConfirmReset(false)
                      }}
                      className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-[#D93025] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
                      <span>Yakin Reset Semua?</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#C5221F] dark:text-[#F28B82] hover:bg-[#FCE8E6] dark:hover:bg-[#EA4335]/15 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Trash2 size={13} strokeWidth={1.75} aria-hidden="true" />
                    <span>Reset Catatan</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Calm Fiqh & Privacy Note */}
      <div className="rounded-2xl p-4 flex items-start gap-2.5 bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10">
        <ShieldCheck
          size={18}
          strokeWidth={1.75}
          className="text-[#1A73E8] dark:text-[#8AB4F8] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
          <strong className="font-semibold text-[#202124] dark:text-[#E8EAED]">
            Privat &amp; sesuai fiqh:
          </strong>{' '}
          Mizany tidak otomatis menambah hutang saat checklist terlewat. Saat haid/nifas, sholat wajib gugur (tidak perlu di-qadha), sedangkan puasa Ramadan wajib diganti di hari lain.
        </p>
      </div>
    </div>
  )
}
