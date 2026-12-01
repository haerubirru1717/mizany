import React, { useState, useEffect, useMemo } from 'react'
import { AmalItem } from '../types'
import { MosqueSkyline } from '../components/MosqueSkyline'
import { HeroSkyScene } from '../components/HeroSkyScene'
import {
  fetchAllIndonesianCities,
  IndonesianCityOption,
} from '../services/prayerService'
import {
  MapPin,
  Plus,
  Trash2,
  Minus,
  Info,
  Pencil,
  LocateFixed,
  Search,
  Check,
  Loader2,
  Download,
  Smartphone,
  BellRing,
  BellOff,
  ChevronRight,
  ChevronDown,
  Moon,
  BookOpen,
  Sun,
  Gift,
  CircleDot,
  Star,
  Utensils,
  Heart,
  Compass,
  CloudSun,
} from 'lucide-react'
import {
  NotificationPermissionState,
  PrayerReminderSettings,
  REMINDER_LEAD_OPTIONS,
  ReminderLeadMinutes,
  countActiveReminderPrayers,
  formatLeadLabel,
} from '../services/reminderService'
import type { RamadanContext } from '../utils/ramadan'
import {
  SKY_PHASE_ORDER,
  SKY_THEMES,
  getActiveSkyTheme,
  type SkyPhase,
  type SkyThemeMode,
  type SkyThemePreference,
} from '../utils/skyTheme'
import {
  APPEARANCE_OPTIONS,
  getAppearanceSubtitle,
  type AppearanceMode,
} from '../utils/appearance'

interface AturViewProps {
  city: string
  cityMode: 'auto' | 'manual'
  isLocatingCity: boolean
  locationMessage: string | null
  locationError: string | null
  onDetectLocation: () => void
  onChangeCity: (newCity: string) => void
  reminderSettings: PrayerReminderSettings
  notificationPermission: NotificationPermissionState
  onToggleMasterReminder: () => void
  onChangeReminderLead: (minutes: ReminderLeadMinutes) => void
  onOpenPrayerReminders: () => void
  ramadan: RamadanContext
  onToggleRamadanPreview: () => void
  skyThemePref: SkyThemePreference
  liveSkyPhase: SkyPhase
  onChangeSkyThemeMode: (mode: SkyThemeMode) => void
  onSelectSkyPreviewPhase: (phase: SkyPhase | null) => void
  onOpenHomePreview?: () => void
  appearanceMode: AppearanceMode
  isDark: boolean
  onChangeAppearanceMode: (mode: AppearanceMode) => void
  tilawahTarget: number
  onChangeTilawahTarget: (newTarget: number) => void
  customAmalItems: AmalItem[]
  onOpenAddAmal: () => void
  onEditAmal: (item: AmalItem) => void
  onDeleteCustomAmal: (id: string) => void
  onReplayOnboarding: () => void
  canInstallPwa: boolean
  isPwaInstalled: boolean
  onInstallPwa: () => void
}

const POPULAR_CITIES: IndonesianCityOption[] = [
  { id: '1108', lokasi: 'KOTA TANGERANG', label: 'Kota Tangerang' },
  { id: '1301', lokasi: 'KOTA JAKARTA', label: 'Kota Jakarta' },
  { id: '1221', lokasi: 'KOTA BANDUNG', label: 'Kota Bandung' },
  { id: '1638', lokasi: 'KOTA SURABAYA', label: 'Kota Surabaya' },
  { id: '1433', lokasi: 'KOTA SEMARANG', label: 'Kota Semarang' },
  { id: '1505', lokasi: 'KOTA YOGYAKARTA', label: 'Kota Yogyakarta' },
  { id: '0228', lokasi: 'KOTA MEDAN', label: 'Kota Medan' },
  { id: '2622', lokasi: 'KOTA MAKASSAR', label: 'Kota Makassar' },
  { id: '1709', lokasi: 'KOTA DENPASAR', label: 'Kota Denpasar' },
  { id: '3329', lokasi: 'KOTA JAYAPURA', label: 'Kota Jayapura' },
]

function formatAmalSubtitle(item: AmalItem): string {
  if (item.type === 'target') {
    return `Target: ${item.target || 1}${item.unit ? ` ${item.unit}` : ''}`
  }
  if (item.type === 'counter') {
    return item.unit ? `Hitungan (${item.unit})` : 'Hitungan'
  }
  if (item.type === 'amount') {
    return 'Nominal (Rp)'
  }
  return 'Ceklist'
}

function renderAmalIcon(iconName: string) {
  const iconProps = { size: 18, strokeWidth: 1.75, 'aria-hidden': true as const }
  switch (iconName) {
    case 'sun':
      return <Sun {...iconProps} />
    case 'moon':
      return <Moon {...iconProps} />
    case 'star':
      return <Star {...iconProps} />
    case 'book':
      return <BookOpen {...iconProps} />
    case 'gift':
      return <Gift {...iconProps} />
    case 'bowl':
      return <Utensils {...iconProps} />
    case 'beads':
      return <CircleDot {...iconProps} />
    default:
      return <Heart {...iconProps} />
  }
}

export const AturView: React.FC<AturViewProps> = ({
  city,
  cityMode,
  isLocatingCity,
  locationMessage,
  locationError,
  onDetectLocation,
  onChangeCity,
  reminderSettings,
  notificationPermission,
  onToggleMasterReminder,
  onChangeReminderLead,
  onOpenPrayerReminders,
  ramadan,
  onToggleRamadanPreview,
  skyThemePref,
  liveSkyPhase,
  onChangeSkyThemeMode,
  onSelectSkyPreviewPhase,
  onOpenHomePreview,
  appearanceMode,
  isDark,
  onChangeAppearanceMode,
  tilawahTarget,
  onChangeTilawahTarget,
  customAmalItems,
  onOpenAddAmal,
  onEditAmal,
  onDeleteCustomAmal,
  onReplayOnboarding,
  canInstallPwa,
  isPwaInstalled,
  onInstallPwa,
}) => {
  const [allCities, setAllCities] = useState<IndonesianCityOption[]>(POPULAR_CITIES)
  const [cityQuery, setCityQuery] = useState('')
  const [showLocationDrawer, setShowLocationDrawer] = useState(false)
  const [showSkyDrawer, setShowSkyDrawer] = useState(false)
  const [showTilawahDrawer, setShowTilawahDrawer] = useState(false)
  const [showStreakInfo, setShowStreakInfo] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchAllIndonesianCities().then((list) => {
      if (active && list.length > 0) {
        setAllCities(list)
      }
    })
    return () => {
      active = false
    }
  }, [])

  // Keep location drawer visible when GPS returns a fresh status or error
  useEffect(() => {
    if (locationError) {
      setShowLocationDrawer(true)
    }
  }, [locationError])

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase()
    if (!q) return POPULAR_CITIES
    return allCities
      .filter((c) => c.label.toLowerCase().includes(q) || c.lokasi.toLowerCase().includes(q))
      .slice(0, 30)
  }, [allCities, cityQuery])

  const isIosBrowser =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !isPwaInstalled

  const linkedJuzAmal = customAmalItems.find(
    (item) =>
      item.type === 'target' &&
      /qur|tilawah|tadarus|mushaf|ngaji|mengaji/i.test(item.name) &&
      /juz/i.test(item.unit || '')
  )
  const tilawahStep = linkedJuzAmal ? 20 : 1

  const activeReminderCount = countActiveReminderPrayers(reminderSettings, ramadan.isActive)
  const isReminderActive = reminderSettings.enabled && activeReminderCount > 0

  const scrollToElement = (id: string) => {
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 60)
  }

  const activeSky = getActiveSkyTheme(skyThemePref, liveSkyPhase)
  const activeAppearanceOption =
    APPEARANCE_OPTIONS.find((opt) => opt.value === appearanceMode) || APPEARANCE_OPTIONS[0]

  return (
    <div className="space-y-5 pb-28">
      {/* Page Title */}
      <div className="px-0.5">
        <h1 className="text-xl font-semibold text-[#101828] dark:text-[#F1F5F9] tracking-[-0.015em]">
          Pengaturan
        </h1>
        <p className="text-xs text-[#475467] dark:text-[#94A3B8] mt-0.5">
          Sesuaikan Mizany dengan kebiasaan ibadahmu
        </p>
      </div>

      {/* Compact Living-Sky Setup Summary Banner */}
      <section
        aria-label="Ringkasan pengaturan aktif"
        style={{ background: activeSky.gradient, boxShadow: activeSky.shadow }}
        className="relative overflow-hidden text-white p-5 rounded-[22px] transition-[box-shadow] duration-500"
      >
        <HeroSkyScene theme={activeSky} compact />
        <div className="absolute inset-x-0 bottom-0 z-[3] pointer-events-none opacity-45">
          <MosqueSkyline
            className="w-full h-auto max-h-[76px]"
            windowFill={activeSky.mosqueWindowFill}
          />
        </div>

        <div className="relative z-10">
          {/* Active City Header */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] flex items-center justify-center shrink-0">
                <MapPin size={18} strokeWidth={1.75} className="text-white" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-base font-semibold text-white leading-tight truncate">
                  {city}
                </div>
                <div
                  className="text-xs font-medium mt-0.5 truncate"
                  style={{ color: activeSky.secondaryTextColor }}
                >
                  Jadwal Bimas Islam Kemenag RI
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowLocationDrawer(true)
                scrollToElement('setting-location')
              }}
              className="shrink-0 min-h-[32px] px-2.5 py-1 rounded-full bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-white text-[11px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#0B1220]/45 active:scale-[0.97] transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{
                  backgroundColor:
                    cityMode === 'auto' ? activeSky.accentTextColor : activeSky.secondaryTextColor,
                }}
                aria-hidden="true"
              />
              <span>{cityMode === 'auto' ? 'GPS' : 'Manual'}</span>
            </button>
          </div>

          {/* 3 Quick-Status Tiles — frosted glass over skyline */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <button
              type="button"
              onClick={onOpenPrayerReminders}
              className="rounded-2xl bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] px-3 py-2.5 text-left hover:bg-[#0B1220]/45 active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              <div
                className="text-[11px] font-medium"
                style={{ color: activeSky.secondaryTextColor }}
              >
                Pengingat
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white tabular-nums">
                {isReminderActive && (
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: activeSky.accentTextColor }}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">
                  {isReminderActive ? `${activeReminderCount} waktu` : 'Nonaktif'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowTilawahDrawer(true)
                scrollToElement('setting-tilawah')
              }}
              className="rounded-2xl bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] px-3 py-2.5 text-left hover:bg-[#0B1220]/45 active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              <div
                className="text-[11px] font-medium"
                style={{ color: activeSky.secondaryTextColor }}
              >
                Tilawah
              </div>
              <div className="text-xs font-semibold text-white mt-0.5 tabular-nums truncate">
                {tilawahTarget} hal/hr
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToElement('setting-ramadan')}
              className="rounded-2xl bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] px-3 py-2.5 text-left hover:bg-[#0B1220]/45 active:scale-[0.98] transition-[background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              <div
                className="text-[11px] font-medium"
                style={{ color: activeSky.secondaryTextColor }}
              >
                Ramadan
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-white">
                {ramadan.isActive && (
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: activeSky.accentTextColor }}
                    aria-hidden="true"
                  />
                )}
                <span className="truncate">
                  {ramadan.isRealRamadan
                    ? `Hari ${ramadan.dayOfRamadan}`
                    : ramadan.isPreview
                      ? 'Pratinjau'
                      : 'Otomatis'}
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* GROUP 1: JADWAL & TAMPILAN */}
      <section aria-labelledby="group-jadwal-heading">
        <h2
          id="group-jadwal-heading"
          className="text-[13px] font-semibold text-[#334155] dark:text-[#94A3B8] px-1 mb-2"
        >
          Jadwal &amp; Tampilan
        </h2>

        <div className="glass-card overflow-hidden divide-y divide-[#EEF2F6] dark:divide-white/[0.07]">
          {/* Row 1A: Lokasi Jadwal Sholat (Expandable Drawer) */}
          <div id="setting-location">
            <div className="px-4 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8] flex items-center justify-center shrink-0">
                  <MapPin size={18} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                    Lokasi Jadwal Sholat
                  </div>
                  <div className="text-xs text-[#475467] dark:text-[#94A3B8] truncate mt-0.5">
                    {city} · {cityMode === 'auto' ? 'Otomatis' : 'Manual'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowLocationDrawer((v) => !v)}
                aria-expanded={showLocationDrawer}
                aria-controls="location-drawer"
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] hover:bg-[#EFF6FF] dark:hover:bg-[#242F47] text-xs font-semibold text-[#0F50BD] dark:text-[#60A5FA] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors duration-150"
              >
                <span>{showLocationDrawer ? 'Tutup' : 'Ubah'}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    showLocationDrawer ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {locationMessage && !locationError && !showLocationDrawer && (
              <div className="px-4 pb-4">
                <p className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] bg-[#F0FDFA] dark:bg-[#14B8A6]/15 border border-[#CCFBF1] dark:border-[#14B8A6]/25 rounded-xl px-3 py-2">
                  {locationMessage}
                </p>
              </div>
            )}

            {showLocationDrawer && (
              <div
                id="location-drawer"
                className="px-4 pb-4 pt-3 bg-[#F8FAFC] dark:bg-[#0E1422] border-t border-[#EEF2F6] dark:border-white/[0.07] space-y-3"
              >
                <button
                  type="button"
                  onClick={onDetectLocation}
                  disabled={isLocatingCity}
                  className={`w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                    cityMode === 'auto'
                      ? 'border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-[#1B2336] text-[#101828] dark:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#242F47]'
                      : 'bg-[#0F50BD] dark:bg-[#2563EB] text-white hover:bg-[#1941B5] dark:hover:bg-[#1D4ED8]'
                  }`}
                >
                  {isLocatingCity ? (
                    <>
                      <Loader2 size={16} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
                      <span>Mendeteksi lokasi...</span>
                    </>
                  ) : (
                    <>
                      <LocateFixed size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {cityMode === 'auto'
                          ? 'Perbarui Lokasi Otomatis (GPS)'
                          : 'Gunakan Lokasi Otomatis (GPS)'}
                      </span>
                    </>
                  )}
                </button>

                {locationMessage && !locationError && (
                  <p className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF] bg-[#F0FDFA] dark:bg-[#14B8A6]/15 border border-[#CCFBF1] dark:border-[#14B8A6]/25 rounded-xl px-3 py-2">
                    {locationMessage}
                  </p>
                )}

                {locationError && (
                  <p className="text-xs font-medium text-red-700 dark:text-[#FCA5A5] bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/25 rounded-xl px-3 py-2">
                    {locationError}
                  </p>
                )}

                <div className="space-y-2">
                  <div className="relative">
                    <Search
                      size={16}
                      strokeWidth={1.75}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#475467] dark:text-[#94A3B8] pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      placeholder="Cari dari 518 kota/kabupaten..."
                      aria-label="Cari kota atau kabupaten Indonesia"
                      className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-[#1B2336] text-xs font-medium text-[#101828] dark:text-[#F1F5F9] placeholder:text-[#667085] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#0F50BD] dark:focus:border-[#60A5FA] focus:ring-2 focus:ring-[#0F50BD]/20"
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto divide-y divide-[#EEF2F6] dark:divide-white/[0.07] bg-white dark:bg-[#121826] rounded-xl border border-[#E2E8F0] dark:border-white/10 px-1.5">
                    {filteredCities.length > 0 ? (
                      filteredCities.map((c) => {
                        const selected = c.label.toLowerCase() === city.toLowerCase()
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              onChangeCity(c.label)
                              setShowLocationDrawer(false)
                              setCityQuery('')
                            }}
                            className={`w-full px-2.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors duration-150 rounded-lg ${
                              selected
                                ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#93C5FD] font-semibold'
                                : 'text-[#101828] dark:text-[#F1F5F9] hover:bg-[#F8FAFC] dark:hover:bg-[#1B2336] font-medium'
                            }`}
                          >
                            <span className="truncate">{c.label}</span>
                            {selected && <Check size={14} strokeWidth={2.2} className="shrink-0" />}
                          </button>
                        )
                      })
                    ) : (
                      <div className="py-4 text-center text-xs text-[#475467] dark:text-[#94A3B8]">
                        Kota &ldquo;{cityQuery}&rdquo; tidak ditemukan
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Row 1B: Pengingat Waktu Sholat */}
          <div className="px-4 py-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${
                    isReminderActive
                      ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#60A5FA]'
                      : 'bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8]'
                  }`}
                >
                  {isReminderActive ? (
                    <BellRing size={18} strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <BellOff size={18} strokeWidth={1.75} aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                    Pengingat Waktu Sholat
                  </div>
                  <div className="text-xs text-[#475467] dark:text-[#94A3B8] truncate mt-0.5">
                    {isReminderActive
                      ? `${activeReminderCount} waktu aktif · ${formatLeadLabel(reminderSettings.leadMinutes)}`
                      : 'Nonaktif'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isReminderActive}
                aria-label="Aktifkan pengingat waktu sholat"
                onClick={onToggleMasterReminder}
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F50BD]/40 ${
                  isReminderActive
                    ? 'bg-[#0F50BD] dark:bg-[#2563EB]'
                    : 'bg-[#CBD5E1] dark:bg-[#334155]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isReminderActive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {notificationPermission === 'denied' && (
              <p className="text-xs text-[#991B1B] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-red-500/15 border border-[#FECACA] dark:border-red-500/25 rounded-xl px-3 py-2 leading-relaxed">
                Izin notifikasi diblokir browser. Buka pengaturan situs untuk mengizinkan notifikasi.
              </p>
            )}

            {isReminderActive && (
              <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-1.5">
                {REMINDER_LEAD_OPTIONS.map((opt) => {
                  const selected = reminderSettings.leadMinutes === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onChangeReminderLead(opt.value)}
                      aria-pressed={selected}
                      className={`min-h-[36px] px-2 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                        selected
                          ? 'bg-[#0F50BD] dark:bg-[#2563EB] text-white'
                          : 'bg-[#F1F5F9] dark:bg-[#1B2336] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#E2E8F0] dark:hover:bg-[#242F47]'
                      }`}
                    >
                      {opt.shortLabel}
                    </button>
                  )
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onOpenPrayerReminders}
              className="w-full pt-3 border-t border-[#EEF2F6] dark:border-white/[0.07] flex items-center justify-between text-xs font-semibold text-[#0F50BD] dark:text-[#60A5FA] hover:text-[#1941B5] dark:hover:text-[#93C5FD] transition-colors duration-150 cursor-pointer"
            >
              <span>Atur per waktu sholat &amp; uji notifikasi</span>
              <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          {/* Row 1C: Mode Ramadan */}
          <div id="setting-ramadan" className="px-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${
                    ramadan.isActive
                      ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#60A5FA]'
                      : 'bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8]'
                  }`}
                >
                  <Moon size={18} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                      Mode Ramadan
                    </span>
                    {ramadan.isRealRamadan ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#F0FDFA] dark:bg-[#14B8A6]/15 text-[#0F766E] dark:text-[#2DD4BF] text-[11px] font-semibold">
                        Aktif Otomatis
                      </span>
                    ) : ramadan.isPreview ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#93C5FD] text-[11px] font-semibold">
                        Pratinjau
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-[#475467] dark:text-[#94A3B8] mt-0.5 leading-snug">
                    {ramadan.isRealRamadan
                      ? `Hari ke-${ramadan.dayOfRamadan} dari ${ramadan.totalDays} · Imsak, Berbuka & target khatam aktif`
                      : ramadan.isPreview
                        ? 'Aktif sementara: Imsak, Berbuka, Puasa & target khatam 30 hari'
                        : 'Otomatis saat Ramadan · ketuk saklar untuk pratinjau'}
                  </p>
                </div>
              </div>

              {!ramadan.isRealRamadan && (
                <button
                  type="button"
                  role="switch"
                  aria-checked={ramadan.isPreview}
                  aria-label="Aktifkan pratinjau Mode Ramadan"
                  onClick={onToggleRamadanPreview}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F50BD]/40 ${
                    ramadan.isPreview
                      ? 'bg-[#0F50BD] dark:bg-[#2563EB]'
                      : 'bg-[#CBD5E1] dark:bg-[#334155]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      ramadan.isPreview ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              )}
            </div>
          </div>

          {/* Row 1D: Tema Langit Hero (Otomatis ikut waktu sholat + Pratinjau 6 fase) */}
          <div id="setting-sky-theme">
            <div className="px-4 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-white shadow-sm"
                  style={{
                    background:
                      skyThemePref.mode === 'classic'
                        ? SKY_THEMES.classic.swatchGradient
                        : SKY_THEMES[skyThemePref.previewPhase || liveSkyPhase].swatchGradient,
                  }}
                >
                  <CloudSun size={18} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                      Tema Langit
                    </span>
                    {skyThemePref.mode === 'auto' && skyThemePref.previewPhase && (
                      <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#93C5FD] text-[11px] font-semibold">
                        Pratinjau
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#475467] dark:text-[#94A3B8] truncate mt-0.5">
                    {skyThemePref.mode === 'classic'
                      ? 'Biru Klasik Mizany'
                      : skyThemePref.previewPhase
                        ? `${SKY_THEMES[skyThemePref.previewPhase].label} · pratinjau aktif`
                        : `Otomatis · ${SKY_THEMES[liveSkyPhase].label}`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowSkyDrawer((v) => !v)}
                aria-expanded={showSkyDrawer}
                aria-controls="sky-theme-drawer"
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] hover:bg-[#EFF6FF] dark:hover:bg-[#242F47] text-xs font-semibold text-[#0F50BD] dark:text-[#60A5FA] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors duration-150"
              >
                <span>{showSkyDrawer ? 'Tutup' : 'Ubah'}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    showSkyDrawer ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {showSkyDrawer && (
              <div
                id="sky-theme-drawer"
                className="px-4 pb-4 pt-3 bg-[#F8FAFC] dark:bg-[#0E1422] border-t border-[#EEF2F6] dark:border-white/[0.07] space-y-3"
              >
                {/* Mode selector: Otomatis vs Biru Klasik */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeSkyThemeMode('auto')}
                    aria-pressed={skyThemePref.mode === 'auto'}
                    className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                      skyThemePref.mode === 'auto'
                        ? 'bg-[#0F50BD] dark:bg-[#2563EB] text-white'
                        : 'bg-white dark:bg-[#1B2336] border border-[#E2E8F0] dark:border-white/10 text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#242F47]'
                    }`}
                  >
                    Ikuti Waktu
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSkyThemeMode('classic')}
                    aria-pressed={skyThemePref.mode === 'classic'}
                    className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                      skyThemePref.mode === 'classic'
                        ? 'bg-[#0F50BD] dark:bg-[#2563EB] text-white'
                        : 'bg-white dark:bg-[#1B2336] border border-[#E2E8F0] dark:border-white/10 text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#242F47]'
                    }`}
                  >
                    Biru Klasik
                  </button>
                </div>

                {/* 6-Phase Preview Swatches (shown when Otomatis is active) */}
                {skyThemePref.mode === 'auto' && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#475467] dark:text-[#94A3B8]">
                        Pratinjau suasana langit
                      </span>
                      {skyThemePref.previewPhase && (
                        <button
                          type="button"
                          onClick={() => onSelectSkyPreviewPhase(null)}
                          className="text-[11px] font-semibold text-[#0F50BD] dark:text-[#60A5FA] hover:underline cursor-pointer"
                        >
                          Ikuti waktu asli
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {SKY_PHASE_ORDER.map((phase) => {
                        const spec = SKY_THEMES[phase]
                        const isSelected = skyThemePref.previewPhase === phase
                        const isLiveNow = !skyThemePref.previewPhase && liveSkyPhase === phase
                        return (
                          <button
                            key={phase}
                            type="button"
                            onClick={() => onSelectSkyPreviewPhase(isSelected ? null : phase)}
                            aria-pressed={isSelected}
                            className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
                              isSelected
                                ? 'bg-[#0F50BD] dark:bg-[#2563EB] border-[#0F50BD] dark:border-[#2563EB] text-white'
                                : isLiveNow
                                  ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 border-[#BFDBFE] dark:border-[#60A5FA]/40 text-[#0F50BD] dark:text-[#93C5FD]'
                                  : 'bg-white dark:bg-[#1B2336] border-[#E2E8F0] dark:border-white/10 text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#242F47]'
                            }`}
                          >
                            <span
                              className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/50 shadow-sm"
                              style={{ background: spec.swatchGradient }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{spec.shortLabel}</span>
                          </button>
                        )
                      })}
                    </div>

                    <p className="text-[11px] text-[#475467] dark:text-[#94A3B8] leading-relaxed">
                      {SKY_THEMES[skyThemePref.previewPhase || liveSkyPhase].description}.
                    </p>

                    {skyThemePref.previewPhase && onOpenHomePreview && (
                      <button
                        type="button"
                        onClick={onOpenHomePreview}
                        className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#93C5FD] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#DBEAFE] dark:hover:bg-[#2563EB]/30 active:scale-[0.98] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                      >
                        <span>
                          Lihat langit {SKY_THEMES[skyThemePref.previewPhase].shortLabel} di Beranda
                        </span>
                        <ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Row 1E: Tampilan / Mode Gelap (Langit · Sistem · Terang · Gelap) */}
          <div id="setting-appearance" className="px-4 py-4 space-y-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${
                  isDark
                    ? 'bg-[#2563EB]/20 text-[#60A5FA]'
                    : 'bg-[#EFF6FF] text-[#0F50BD]'
                }`}
              >
                {isDark ? (
                  <Moon size={18} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Sun size={18} strokeWidth={1.75} aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                  Tampilan
                </div>
                <div className="text-xs text-[#475467] dark:text-[#94A3B8] truncate mt-0.5">
                  {getAppearanceSubtitle(appearanceMode, isDark)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Pilih mode tampilan">
              {APPEARANCE_OPTIONS.map((opt) => {
                const selected = appearanceMode === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeAppearanceMode(opt.value)}
                    aria-pressed={selected}
                    className={`min-h-[36px] px-2 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                      selected
                        ? 'bg-[#0F50BD] dark:bg-[#2563EB] text-white'
                        : 'bg-[#F1F5F9] dark:bg-[#1B2336] text-[#334155] dark:text-[#CBD5E1] hover:bg-[#E2E8F0] dark:hover:bg-[#242F47]'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            <p className="text-[11px] text-[#475467] dark:text-[#94A3B8] leading-relaxed">
              {activeAppearanceOption.desc}.
            </p>
          </div>
        </div>
      </section>

      {/* GROUP 2: IBADAH & TARGET HARIAN */}
      <section aria-labelledby="group-ibadah-heading">
        <h2
          id="group-ibadah-heading"
          className="text-[13px] font-semibold text-[#334155] dark:text-[#94A3B8] px-1 mb-2"
        >
          Ibadah &amp; Target Harian
        </h2>

        <div className="glass-card overflow-hidden divide-y divide-[#EEF2F6] dark:divide-white/[0.07]">
          {/* Row 2A: Target Tilawah Harian (Expandable Drawer) */}
          <div id="setting-tilawah">
            <div className="px-4 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8] flex items-center justify-center shrink-0">
                  <BookOpen size={18} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                    Target Tilawah Harian
                  </div>
                  <div className="text-xs text-[#475467] dark:text-[#94A3B8] truncate mt-0.5 tabular-nums">
                    {linkedJuzAmal
                      ? `${tilawahTarget} hal/hari (${linkedJuzAmal.target || 1} juz · ${linkedJuzAmal.name})`
                      : `${tilawahTarget} halaman per hari`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowTilawahDrawer((v) => !v)}
                aria-expanded={showTilawahDrawer}
                aria-controls="tilawah-drawer"
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] hover:bg-[#EFF6FF] dark:hover:bg-[#242F47] text-xs font-semibold text-[#0F50BD] dark:text-[#60A5FA] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors duration-150"
              >
                <span>{showTilawahDrawer ? 'Tutup' : 'Ubah'}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    showTilawahDrawer ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {showTilawahDrawer && (
              <div
                id="tilawah-drawer"
                className="px-4 pb-4 pt-3.5 bg-[#F8FAFC] dark:bg-[#0E1422] border-t border-[#EEF2F6] dark:border-white/[0.07] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeTilawahTarget(Math.max(tilawahStep, tilawahTarget - tilawahStep))
                    }
                    className="w-11 h-11 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white dark:bg-[#1B2336] flex items-center justify-center text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#242F47] active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                    aria-label="Kurangi target tilawah"
                  >
                    <Minus size={18} strokeWidth={1.75} />
                  </button>

                  <div className="text-center">
                    <span className="text-2xl font-semibold text-[#0F50BD] dark:text-[#60A5FA] tabular-nums">
                      {tilawahTarget}
                    </span>
                    <span className="text-xs text-[#475467] dark:text-[#94A3B8] block font-medium mt-0.5">
                      {linkedJuzAmal
                        ? `halaman (${linkedJuzAmal.target || 1} juz · ${linkedJuzAmal.name})`
                        : 'halaman per hari'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onChangeTilawahTarget(tilawahTarget + tilawahStep)}
                    className="w-11 h-11 rounded-xl bg-[#0F50BD] dark:bg-[#2563EB] text-white flex items-center justify-center active:scale-[0.97] cursor-pointer hover:bg-[#1941B5] dark:hover:bg-[#1D4ED8] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    aria-label="Tambah target tilawah"
                  >
                    <Plus size={18} strokeWidth={1.75} />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-2 pt-3 border-t border-[#E2E8F0] dark:border-white/[0.07]">
                  {[4, 10, 20].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChangeTilawahTarget(preset)}
                      aria-pressed={tilawahTarget === preset}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold tabular-nums whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                        tilawahTarget === preset
                          ? 'bg-[#0F50BD] dark:bg-[#2563EB] text-white'
                          : 'bg-white dark:bg-[#1B2336] border border-[#E2E8F0] dark:border-white/10 text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5F9] dark:hover:bg-[#242F47]'
                      }`}
                    >
                      {preset} hal
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Row 2B: Amal Tambahan Saya */}
          <div>
            <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2">
              <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                Amal Tambahan Saya
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F1F5F9] dark:bg-[#1B2336] text-[11px] font-semibold text-[#475467] dark:text-[#94A3B8] tabular-nums">
                {customAmalItems.length} amal
              </span>
            </div>

            {customAmalItems.length > 0 ? (
              <div className="divide-y divide-[#EEF2F6] dark:divide-white/[0.07] border-t border-[#EEF2F6] dark:border-white/[0.07]">
                {customAmalItems.map((item) => {
                  const confirming = confirmDeleteId === item.id
                  return (
                    <div
                      key={item.id}
                      className="px-4 py-4 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8] flex items-center justify-center shrink-0">
                          {renderAmalIcon(item.icon)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9] truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#475467] dark:text-[#94A3B8]">
                            {formatAmalSubtitle(item)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.type === 'target' && !confirming && (
                          <button
                            type="button"
                            onClick={() => onEditAmal(item)}
                            className="w-9 h-9 rounded-xl text-[#0F50BD] dark:text-[#60A5FA] hover:bg-[#EFF6FF] dark:hover:bg-[#2563EB]/20 flex items-center justify-center cursor-pointer transition-colors duration-150"
                            aria-label={`Ubah target ${item.name}`}
                            title="Ubah target"
                          >
                            <Pencil size={16} strokeWidth={1.75} />
                          </button>
                        )}
                        {confirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[36px] px-2.5 rounded-lg bg-[#F1F5F9] dark:bg-[#1B2336] text-xs font-semibold text-[#334155] dark:text-[#CBD5E1] cursor-pointer"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCustomAmal(item.id)
                                setConfirmDeleteId(null)
                              }}
                              className="min-h-[36px] px-2.5 rounded-lg bg-red-600 text-white text-xs font-semibold cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="w-9 h-9 rounded-xl text-red-700 dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-500/15 flex items-center justify-center cursor-pointer transition-colors duration-150"
                            aria-label={`Hapus ${item.name}`}
                          >
                            <Trash2 size={16} strokeWidth={1.75} />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="px-4 pb-4 text-xs text-[#475467] dark:text-[#94A3B8] leading-relaxed">
                Secara bawaan hanya amalan wajib Sholat 5 waktu (dan Puasa saat Ramadan). Tambahkan kebiasaan ibadahmu di bawah.
              </p>
            )}

            <div className="px-4 py-3 border-t border-[#EEF2F6] dark:border-white/[0.07] bg-[#F8FAFC] dark:bg-[#0E1422]">
              <button
                type="button"
                onClick={onOpenAddAmal}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#0F50BD] dark:bg-[#2563EB] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#1941B5] dark:hover:bg-[#1D4ED8] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
              >
                <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Tambah Amal Baru</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* GROUP 3: APLIKASI & TENTANG */}
      <section aria-labelledby="group-app-heading">
        <h2
          id="group-app-heading"
          className="text-[13px] font-semibold text-[#334155] dark:text-[#94A3B8] px-1 mb-2"
        >
          Aplikasi &amp; Tentang
        </h2>

        <div className="glass-card overflow-hidden divide-y divide-[#EEF2F6] dark:divide-white/[0.07]">
          {/* Row 3A: Pasang Aplikasi (PWA) */}
          {!isPwaInstalled && (canInstallPwa || isIosBrowser) && (
            <div className="px-4 py-4 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8] flex items-center justify-center shrink-0 mt-0.5">
                  <Smartphone size={18} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                    Pasang Mizany di HP
                  </div>
                  <p className="text-xs text-[#475467] dark:text-[#94A3B8] mt-0.5 leading-relaxed">
                    {canInstallPwa
                      ? 'Akses cepat layar penuh dari beranda HP dan tetap terbuka saat offline.'
                      : 'Di Safari iPhone/iPad: ketuk Bagikan lalu pilih "Tambahkan ke Layar Utama".'}
                  </p>
                </div>
              </div>

              {canInstallPwa && (
                <button
                  type="button"
                  onClick={onInstallPwa}
                  className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0F50BD] dark:bg-[#2563EB] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#1941B5] dark:hover:bg-[#1D4ED8] active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer shrink-0"
                >
                  <Download size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>Pasang</span>
                </button>
              )}
            </div>
          )}

          {/* Row 3B: Tentang Streak & Skor (Accordion) */}
          <div>
            <button
              type="button"
              onClick={() => setShowStreakInfo((v) => !v)}
              aria-expanded={showStreakInfo}
              aria-controls="streak-info-panel"
              className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#1B2336]/60 transition-colors duration-150 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8] flex items-center justify-center shrink-0">
                  <Info size={18} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                    Tentang Streak &amp; Skor
                  </div>
                  <div className="text-xs text-[#475467] dark:text-[#94A3B8] truncate mt-0.5">
                    Catatan niat, ikhlas &amp; konsistensi
                  </div>
                </div>
              </div>
              <ChevronDown
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className={`text-[#475467] dark:text-[#94A3B8] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showStreakInfo ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showStreakInfo && (
              <div
                id="streak-info-panel"
                className="px-4 py-3.5 bg-[#F5F9FF] dark:bg-[#0E1422] border-t border-[#EEF2F6] dark:border-white/[0.07]"
              >
                <p className="text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                  Streak dan skor di Mizany{' '}
                  <strong className="font-semibold text-[#101828] dark:text-[#F1F5F9]">
                    hanya alat bantu menjaga konsistensi
                  </strong>{' '}
                  — bukan ukuran nilai amal, apalagi tanda diterimanya amal di sisi Allah. Hari yang terlewat bukan kegagalan; yang terpenting adalah niat, keikhlasan, dan kemauan untuk mulai lagi.
                </p>
              </div>
            )}
          </div>

          {/* Row 3C: Panduan Awal Aplikasi */}
          <button
            type="button"
            onClick={onReplayOnboarding}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFC] dark:hover:bg-[#1B2336]/60 transition-colors duration-150 cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8] flex items-center justify-center shrink-0">
                <Compass size={18} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">
                  Panduan Awal Aplikasi
                </div>
                <div className="text-xs text-[#475467] dark:text-[#94A3B8] truncate mt-0.5">
                  Lihat kembali pengenalan singkat Mizany
                </div>
              </div>
            </div>
            <ChevronRight
              size={16}
              strokeWidth={1.75}
              className="text-[#475467] dark:text-[#94A3B8] shrink-0"
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      <p className="text-xs text-center text-[#475467] dark:text-[#94A3B8] pt-1 pb-2">
        Mizany — Timbang Amal Harian · Gratis, tanpa iklan
      </p>
    </div>
  )
}
