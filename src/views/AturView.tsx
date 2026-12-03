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
  const iconProps = { size: 17, strokeWidth: 1.75, 'aria-hidden': true as const }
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
    <div className="pb-10">
      {/* Pure White + .bg-dots GDG Editorial Hero */}
      <section className="relative -mx-4 px-4 pt-24 pb-8 overflow-hidden" aria-label="Pengaturan Mizany">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots opacity-70 dark:opacity-45 z-0"
        />

        <div className="relative z-10 flex flex-col items-start text-left">
          <button
            type="button"
            onClick={() => {
              setShowLocationDrawer(true)
              scrollToElement('setting-location')
            }}
            className="mb-7 inline-flex max-w-full items-center gap-2 rounded-full border border-[#4285F4]/25 dark:border-[#8AB4F8]/25 bg-white/90 dark:bg-[#181B22]/90 px-3 py-1.5 text-xs font-medium text-[#202124] dark:text-[#E8EAED] hover:bg-[#4285F4]/5 transition-colors cursor-pointer"
          >
            <span className="rounded-full bg-[#1A73E8] px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0">
              {cityMode === 'auto' ? 'GPS' : 'Manual'}
            </span>
            <span className="truncate">{city} · Kemenag RI</span>
          </button>

          <h1 className="text-[44px] sm:text-[50px] font-bold text-[#202124] dark:text-[#E8EAED] leading-[1.03] tracking-[-0.03em] mb-4">
            Atur
            <br />
            <span className="text-[#4285F4] dark:text-[#8AB4F8]">Mizany.</span>
          </h1>

          <p className="text-[15px] text-[#5F6368] dark:text-[#9AA0A6] font-light leading-relaxed max-w-sm mb-7">
            Sesuaikan lokasi jadwal sholat, pengingat, tampilan, dan daftar amal harianmu.
          </p>

          {/* Compact Monochrome Hairline Quick-Status Strip */}
          <div className="w-full grid grid-cols-3 rounded-xl border border-[#E5E7EB] dark:border-white/10 divide-x divide-[#E5E7EB] dark:divide-white/10 bg-white dark:bg-[#181B22] overflow-hidden">
            <button
              type="button"
              onClick={onOpenPrayerReminders}
              className="p-3.5 text-left hover:bg-[#F8F9FA] dark:hover:bg-[#222630] transition-colors cursor-pointer"
            >
              <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">Pengingat</div>
              <div className="font-mono text-xs font-semibold text-[#202124] dark:text-[#E8EAED] mt-1 tabular-nums truncate">
                {isReminderActive ? `${activeReminderCount} waktu` : 'Nonaktif'}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowTilawahDrawer(true)
                scrollToElement('setting-tilawah')
              }}
              className="p-3.5 text-left hover:bg-[#F8F9FA] dark:hover:bg-[#222630] transition-colors cursor-pointer"
            >
              <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">Tilawah</div>
              <div className="font-mono text-xs font-semibold text-[#202124] dark:text-[#E8EAED] mt-1 tabular-nums truncate">
                {tilawahTarget} hal/hr
              </div>
            </button>

            <button
              type="button"
              onClick={() => scrollToElement('setting-ramadan')}
              className="p-3.5 text-left hover:bg-[#F8F9FA] dark:hover:bg-[#222630] transition-colors cursor-pointer"
            >
              <div className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6]">Ramadan</div>
              <div className="text-xs font-semibold text-[#202124] dark:text-[#E8EAED] mt-1 truncate">
                {ramadan.isRealRamadan
                  ? `Hari ${ramadan.dayOfRamadan}`
                  : ramadan.isPreview
                    ? 'Pratinjau'
                    : 'Otomatis'}
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 1: JADWAL & TAMPILAN (Open White Hairline Rows) */}
      <section
        className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
        aria-labelledby="group-jadwal-heading"
      >
        <div className="mb-6">
          <h2
            id="group-jadwal-heading"
            className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]"
          >
            Jadwal &amp;
            <br />
            Tampilan
          </h2>
          <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
            Pengaturan lokasi sholat, notifikasi, tema gelap, dan suasana langit.
          </p>
        </div>

        <div className="border-t border-[#F1F3F4] dark:border-white/[0.07] divide-y divide-[#F1F3F4] dark:divide-white/[0.07]">
          {/* Row 1A: Lokasi Jadwal Sholat */}
          <div id="setting-location" className="py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                  <MapPin size={17} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                    Lokasi Jadwal Sholat
                  </div>
                  <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
                    {city} · {cityMode === 'auto' ? 'Otomatis' : 'Manual'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowLocationDrawer((v) => !v)}
                aria-expanded={showLocationDrawer}
                aria-controls="location-drawer"
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 hover:border-[#202124] text-xs font-medium text-[#202124] dark:text-[#E8EAED] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
              >
                <span>{showLocationDrawer ? 'Tutup' : 'Ubah'}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${
                    showLocationDrawer ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {locationMessage && !locationError && !showLocationDrawer && (
              <p className="mt-3 text-xs font-medium text-[#137333] dark:text-[#81C995] bg-[#E6F4EA] dark:bg-[#34A853]/15 border border-[#CEEAD6] dark:border-[#34A853]/25 rounded-xl px-3.5 py-2.5">
                {locationMessage}
              </p>
            )}

            {showLocationDrawer && (
              <div
                id="location-drawer"
                className="mt-4 p-4 rounded-xl bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 space-y-3"
              >
                <button
                  type="button"
                  onClick={onDetectLocation}
                  disabled={isLocatingCity}
                  className={`w-full min-h-[42px] py-2.5 px-4 rounded-full text-xs font-medium flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 transition-colors cursor-pointer ${
                    cityMode === 'auto'
                      ? 'border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#222630] text-[#202124] dark:text-[#E8EAED] hover:border-[#202124]'
                      : 'bg-[#1A73E8] text-white hover:bg-[#1557B0]'
                  }`}
                >
                  {isLocatingCity ? (
                    <>
                      <Loader2 size={15} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
                      <span>Mendeteksi lokasi...</span>
                    </>
                  ) : (
                    <>
                      <LocateFixed size={15} strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {cityMode === 'auto'
                          ? 'Perbarui Lokasi Otomatis (GPS)'
                          : 'Gunakan Lokasi Otomatis (GPS)'}
                      </span>
                    </>
                  )}
                </button>

                {locationMessage && !locationError && (
                  <p className="text-xs font-medium text-[#137333] dark:text-[#81C995] bg-[#E6F4EA] dark:bg-[#34A853]/15 border border-[#CEEAD6] dark:border-[#34A853]/25 rounded-xl px-3 py-2">
                    {locationMessage}
                  </p>
                )}

                {locationError && (
                  <p className="text-xs font-medium text-[#C5221F] dark:text-[#F28B82] bg-[#FCE8E6] dark:bg-[#EA4335]/15 border border-[#FAD2CF] dark:border-[#EA4335]/25 rounded-xl px-3 py-2">
                    {locationError}
                  </p>
                )}

                <div className="space-y-2">
                  <div className="relative">
                    <Search
                      size={15}
                      strokeWidth={1.75}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5F6368] dark:text-[#9AA0A6] pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={cityQuery}
                      onChange={(e) => setCityQuery(e.target.value)}
                      placeholder="Cari dari 518 kota/kabupaten..."
                      aria-label="Cari kota atau kabupaten Indonesia"
                      className="w-full min-h-[40px] pl-10 pr-3 py-2 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#111317] text-xs font-medium text-[#202124] dark:text-[#E8EAED] placeholder:text-[#70757A] dark:placeholder:text-[#9AA0A6] focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#8AB4F8]"
                    />
                  </div>

                  <div className="max-h-48 overflow-y-auto divide-y divide-[#F1F3F4] dark:divide-white/[0.07] bg-white dark:bg-[#111317] rounded-xl border border-[#E5E7EB] dark:border-white/10 px-1.5">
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
                            className={`w-full px-2.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors rounded-lg ${
                              selected
                                ? 'bg-[#F8F9FA] dark:bg-[#222630] text-[#1A73E8] dark:text-[#8AB4F8] font-semibold'
                                : 'text-[#202124] dark:text-[#E8EAED] hover:bg-[#F8F9FA] dark:hover:bg-[#181B22] font-medium'
                            }`}
                          >
                            <span className="truncate">{c.label}</span>
                            {selected && <Check size={14} strokeWidth={2.2} className="shrink-0" />}
                          </button>
                        )
                      })
                    ) : (
                      <div className="py-4 text-center text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                        Kota &ldquo;{cityQuery}&rdquo; tidak ditemukan
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Row 1B: Pengingat Waktu Sholat */}
          <div className="py-5 space-y-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                  {isReminderActive ? (
                    <BellRing size={17} strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <BellOff size={17} strokeWidth={1.75} aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                    Pengingat Waktu Sholat
                  </div>
                  <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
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
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                  isReminderActive ? 'bg-[#1A73E8]' : 'bg-[#DADCE0] dark:bg-[#3C4043]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                    isReminderActive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {notificationPermission === 'denied' && (
              <p className="text-xs text-[#A50E0E] dark:text-[#F28B82] bg-[#FCE8E6] dark:bg-[#EA4335]/15 border border-[#FAD2CF] dark:border-[#EA4335]/25 rounded-xl px-3 py-2 leading-relaxed">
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
                      className={`min-h-[36px] px-2 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        selected
                          ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                          : 'bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124]'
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
              className="w-full pt-2 flex items-center justify-between text-xs font-medium text-[#1A73E8] dark:text-[#8AB4F8] hover:text-[#1557B0] cursor-pointer"
            >
              <span className="link-underline">Atur per waktu sholat &amp; uji notifikasi</span>
              <ChevronRight size={15} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>

          {/* Row 1C: Mode Ramadan */}
          <div id="setting-ramadan" className="py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                  <Moon size={17} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                      Mode Ramadan
                    </span>
                    {ramadan.isRealRamadan ? (
                      <span className="px-2 py-0.5 rounded-full border border-[#CEEAD6] dark:border-[#34A853]/30 text-[#137333] dark:text-[#81C995] text-[11px] font-medium">
                        Aktif Otomatis
                      </span>
                    ) : ramadan.isPreview ? (
                      <span className="px-2 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] text-[11px] font-medium">
                        Pratinjau
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 leading-snug">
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
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    ramadan.isPreview ? 'bg-[#1A73E8]' : 'bg-[#DADCE0] dark:bg-[#3C4043]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      ramadan.isPreview ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              )}
            </div>
          </div>

          {/* Row 1D: Tema Langit (Kartu Highlight Living Sky) */}
          <div id="setting-sky-theme" className="py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-white"
                  style={{
                    background:
                      skyThemePref.mode === 'classic'
                        ? SKY_THEMES.classic.swatchGradient
                        : SKY_THEMES[skyThemePref.previewPhase || liveSkyPhase].swatchGradient,
                  }}
                >
                  <CloudSun size={17} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                      Suasana Living Sky
                    </span>
                    {skyThemePref.mode === 'auto' && skyThemePref.previewPhase && (
                      <span className="px-2 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/15 text-[#202124] dark:text-[#E8EAED] text-[11px] font-medium">
                        Pratinjau
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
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
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 hover:border-[#202124] text-xs font-medium text-[#202124] dark:text-[#E8EAED] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
              >
                <span>{showSkyDrawer ? 'Tutup' : 'Ubah'}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${
                    showSkyDrawer ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {showSkyDrawer && (
              <div
                id="sky-theme-drawer"
                className="mt-4 p-4 rounded-xl bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 space-y-3.5"
              >
                {/* Live Mini Living Sky Preview Banner */}
                <div
                  style={{ background: activeSky.gradient }}
                  className="relative overflow-hidden rounded-xl h-24 px-4 py-3 text-white flex flex-col justify-between"
                >
                  <HeroSkyScene theme={activeSky} compact />
                  <div className="absolute inset-x-0 bottom-0 z-[3] pointer-events-none opacity-45">
                    <MosqueSkyline
                      className="w-full h-auto max-h-[60px]"
                      windowFill={activeSky.mosqueWindowFill}
                    />
                  </div>
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#1A73E8] text-[10px] font-bold uppercase tracking-wider">
                      {activeSky.shortLabel}
                    </span>
                    <span className="text-[11px] text-white/90 font-medium">{activeSky.label}</span>
                  </div>
                  <p className="relative z-10 text-[11px] text-white/90 truncate">
                    {activeSky.description}
                  </p>
                </div>

                {/* Mode selector */}
                <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-white dark:bg-[#111317] border border-[#E5E7EB] dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => onChangeSkyThemeMode('auto')}
                    aria-pressed={skyThemePref.mode === 'auto'}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      skyThemePref.mode === 'auto'
                        ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                        : 'text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124]'
                    }`}
                  >
                    Ikuti Waktu
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSkyThemeMode('classic')}
                    aria-pressed={skyThemePref.mode === 'classic'}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      skyThemePref.mode === 'classic'
                        ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                        : 'text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124]'
                    }`}
                  >
                    Biru Klasik
                  </button>
                </div>

                {skyThemePref.mode === 'auto' && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
                        Pratinjau 6 fase langit
                      </span>
                      {skyThemePref.previewPhase && (
                        <button
                          type="button"
                          onClick={() => onSelectSkyPreviewPhase(null)}
                          className="text-[11px] font-medium text-[#1A73E8] dark:text-[#8AB4F8] link-underline cursor-pointer"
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
                            className={`min-h-[36px] px-2.5 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#202124] dark:bg-[#E8EAED] border-[#202124] dark:border-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                                : isLiveNow
                                  ? 'bg-white dark:bg-[#222630] border-[#4285F4] dark:border-[#8AB4F8] text-[#1A73E8] dark:text-[#8AB4F8] font-semibold'
                                  : 'bg-white dark:bg-[#111317] border-[#E5E7EB] dark:border-white/10 text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full shrink-0 border border-white/50"
                              style={{ background: spec.swatchGradient }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{spec.shortLabel}</span>
                          </button>
                        )
                      })}
                    </div>

                    {skyThemePref.previewPhase && onOpenHomePreview && (
                      <button
                        type="button"
                        onClick={onOpenHomePreview}
                        className="w-full min-h-[40px] px-4 py-2 rounded-full bg-white dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/15 text-[#1A73E8] dark:text-[#8AB4F8] text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:border-[#1A73E8] cursor-pointer transition-colors"
                      >
                        <span>
                          Lihat kartu {SKY_THEMES[skyThemePref.previewPhase].shortLabel} di Beranda
                        </span>
                        <ChevronRight size={14} strokeWidth={2} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Row 1E: Tampilan / Mode Gelap */}
          <div id="setting-appearance" className="py-5 space-y-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                {isDark ? (
                  <Moon size={17} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Sun size={17} strokeWidth={1.75} aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                  Tampilan
                </div>
                <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
                  {getAppearanceSubtitle(appearanceMode, isDark)}
                </div>
              </div>
            </div>

            <div
              className="grid grid-cols-4 gap-1 p-1 rounded-full bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10"
              role="group"
              aria-label="Pilih mode tampilan"
            >
              {APPEARANCE_OPTIONS.map((opt) => {
                const selected = appearanceMode === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChangeAppearanceMode(opt.value)}
                    aria-pressed={selected}
                    className={`min-h-[34px] px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                        : 'text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124]'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
              {activeAppearanceOption.desc}.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: IBADAH & TARGET HARIAN */}
      <section
        className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
        aria-labelledby="group-ibadah-heading"
      >
        <div className="mb-6">
          <h2
            id="group-ibadah-heading"
            className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]"
          >
            Ibadah &amp;
            <br />
            Target
          </h2>
          <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
            Kelola target tilawah Al-Qur&apos;an dan daftar amal tambahan di checklist harianmu.
          </p>
        </div>

        <div className="border-t border-[#F1F3F4] dark:border-white/[0.07] divide-y divide-[#F1F3F4] dark:divide-white/[0.07]">
          {/* Row 2A: Target Tilawah Harian */}
          <div id="setting-tilawah" className="py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                  <BookOpen size={17} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                    Target Tilawah Harian
                  </div>
                  <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5 tabular-nums">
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
                className="min-h-[36px] px-3.5 py-1.5 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 hover:border-[#202124] text-xs font-medium text-[#202124] dark:text-[#E8EAED] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
              >
                <span>{showTilawahDrawer ? 'Tutup' : 'Ubah'}</span>
                <ChevronDown
                  size={14}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={`transition-transform duration-200 ${
                    showTilawahDrawer ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {showTilawahDrawer && (
              <div
                id="tilawah-drawer"
                className="mt-4 p-4 rounded-xl bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      onChangeTilawahTarget(Math.max(tilawahStep, tilawahTarget - tilawahStep))
                    }
                    className="w-11 h-11 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#111317] flex items-center justify-center text-[#202124] dark:text-[#E8EAED] hover:border-[#202124] active:scale-[0.97] cursor-pointer"
                    aria-label="Kurangi target tilawah"
                  >
                    <Minus size={17} strokeWidth={1.75} />
                  </button>

                  <div className="text-center">
                    <span className="font-mono text-2xl font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums">
                      {tilawahTarget}
                    </span>
                    <span className="text-xs text-[#5F6368] dark:text-[#9AA0A6] block mt-0.5">
                      {linkedJuzAmal
                        ? `halaman (${linkedJuzAmal.target || 1} juz · ${linkedJuzAmal.name})`
                        : 'halaman per hari'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onChangeTilawahTarget(tilawahTarget + tilawahStep)}
                    className="w-11 h-11 rounded-full bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] flex items-center justify-center active:scale-[0.97] cursor-pointer hover:opacity-90"
                    aria-label="Tambah target tilawah"
                  >
                    <Plus size={17} strokeWidth={2} />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-2 pt-3 border-t border-[#E5E7EB] dark:border-white/10">
                  {[4, 10, 20].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => onChangeTilawahTarget(preset)}
                      aria-pressed={tilawahTarget === preset}
                      className={`min-h-[34px] px-3.5 py-1.5 rounded-full text-xs font-medium tabular-nums whitespace-nowrap cursor-pointer transition-colors ${
                        tilawahTarget === preset
                          ? 'bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                          : 'bg-white dark:bg-[#111317] border border-[#E5E7EB] dark:border-white/15 text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124]'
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
          <div className="py-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                Amal Tambahan Saya
              </div>
              <span className="px-2.5 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] font-mono text-[11px] text-[#5F6368] dark:text-[#9AA0A6] tabular-nums">
                {customAmalItems.length} amal
              </span>
            </div>

            {customAmalItems.length > 0 ? (
              <div className="divide-y divide-[#F1F3F4] dark:divide-white/[0.07] border-t border-[#F1F3F4] dark:border-white/[0.07] mb-5">
                {customAmalItems.map((item) => {
                  const confirming = confirmDeleteId === item.id
                  return (
                    <div
                      key={item.id}
                      className="py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-2.5 hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                          {renderAmalIcon(item.icon)}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-[#202124] dark:text-[#E8EAED] truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6]">
                            {formatAmalSubtitle(item)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {item.type === 'target' && !confirming && (
                          <button
                            type="button"
                            onClick={() => onEditAmal(item)}
                            className="w-9 h-9 rounded-full text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#1A73E8] hover:bg-[#F8F9FA] dark:hover:bg-[#222630] flex items-center justify-center cursor-pointer transition-colors"
                            aria-label={`Ubah target ${item.name}`}
                            title="Ubah target"
                          >
                            <Pencil size={15} strokeWidth={1.75} />
                          </button>
                        )}
                        {confirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="min-h-[34px] px-3 rounded-full bg-white dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/15 text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6] cursor-pointer"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCustomAmal(item.id)
                                setConfirmDeleteId(null)
                              }}
                              className="min-h-[34px] px-3 rounded-full bg-[#D93025] text-white text-xs font-semibold cursor-pointer"
                            >
                              Hapus
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="w-9 h-9 rounded-full text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#C5221F] hover:bg-[#FCE8E6] dark:hover:bg-[#EA4335]/15 flex items-center justify-center cursor-pointer transition-colors"
                            aria-label={`Hapus ${item.name}`}
                          >
                            <Trash2 size={15} strokeWidth={1.75} />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="mb-5 text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                Secara bawaan hanya amalan wajib Sholat 5 waktu (dan Puasa saat Ramadan). Tambahkan kebiasaan ibadahmu di bawah.
              </p>
            )}

            <button
              type="button"
              onClick={onOpenAddAmal}
              className="w-full min-h-[44px] py-3 px-5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-[background-color,transform] cursor-pointer"
            >
              <Plus size={16} strokeWidth={2} aria-hidden="true" />
              <span>Tambah Amal Baru</span>
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 3: APLIKASI & TENTANG */}
      <section
        className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
        aria-labelledby="group-app-heading"
      >
        <div className="mb-6">
          <h2
            id="group-app-heading"
            className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]"
          >
            Tentang
            <br />
            Mizany
          </h2>
          <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
            Panduan aplikasi, pemasangan layar utama, dan prinsip pencatatan ibadah.
          </p>
        </div>

        <div className="border-t border-[#F1F3F4] dark:border-white/[0.07] divide-y divide-[#F1F3F4] dark:divide-white/[0.07]">
          {!isPwaInstalled && (canInstallPwa || isIosBrowser) && (
            <div className="py-5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0 mt-0.5">
                  <Smartphone size={17} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                    Pasang Mizany di HP
                  </div>
                  <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 leading-relaxed">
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
                  className="min-h-[36px] px-4 py-1.5 rounded-full bg-[#1A73E8] text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#1557B0] active:scale-[0.97] cursor-pointer shrink-0"
                >
                  <Download size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>Pasang</span>
                </button>
              )}
            </div>
          )}

          {/* Tentang Streak & Skor */}
          <div>
            <button
              type="button"
              onClick={() => setShowStreakInfo((v) => !v)}
              aria-expanded={showStreakInfo}
              aria-controls="streak-info-panel"
              className="w-full py-5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                  <Info size={17} strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                    Tentang Streak &amp; Skor
                  </div>
                  <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
                    Catatan niat, ikhlas &amp; konsistensi
                  </div>
                </div>
              </div>
              <ChevronDown
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className={`text-[#5F6368] dark:text-[#9AA0A6] shrink-0 transition-transform duration-200 ${
                  showStreakInfo ? 'rotate-180' : ''
                }`}
              />
            </button>

            {showStreakInfo && (
              <div
                id="streak-info-panel"
                className="mb-4 p-4 rounded-xl bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10"
              >
                <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
                  Streak dan skor di Mizany{' '}
                  <strong className="font-semibold text-[#202124] dark:text-[#E8EAED]">
                    hanya alat bantu menjaga konsistensi
                  </strong>{' '}
                  — bukan ukuran nilai amal, apalagi tanda diterimanya amal di sisi Allah. Hari yang terlewat bukan kegagalan; yang terpenting adalah niat, keikhlasan, dan kemauan untuk mulai lagi.
                </p>
              </div>
            )}
          </div>

          {/* Panduan Awal Aplikasi */}
          <button
            type="button"
            onClick={onReplayOnboarding}
            className="w-full py-5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-3 text-left hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] flex items-center justify-center shrink-0">
                <Compass size={17} strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-[#202124] dark:text-[#E8EAED]">
                  Panduan Awal Aplikasi
                </div>
                <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] truncate mt-0.5">
                  Lihat kembali pengenalan singkat Mizany
                </div>
              </div>
            </div>
            <ChevronRight
              size={16}
              strokeWidth={1.75}
              className="text-[#5F6368] dark:text-[#9AA0A6] shrink-0"
              aria-hidden="true"
            />
          </button>
        </div>
      </section>

      <footer className="pt-6 border-t border-[#F1F3F4] dark:border-white/[0.07] font-mono text-[11px] text-center text-[#5F6368] dark:text-[#9AA0A6]">
        Mizany — Timbang Amal Harian · Gratis, tanpa iklan
      </footer>
    </div>
  )
}
