import React from 'react'
import {
  ArrowLeft,
  MapPin,
  AlertCircle,
  BellRing,
  BellOff,
  Volume2,
  VolumeX,
  Send,
  Moon,
  Sunset,
} from 'lucide-react'
import { MandatoryPrayerKey } from '../types'
import { PrayerSchedule } from '../services/prayerService'
import {
  NotificationPermissionState,
  PrayerReminderSettings,
  REMINDER_LEAD_OPTIONS,
  ReminderLeadMinutes,
  ReminderPrayerId,
  countActiveReminderPrayers,
  formatLeadLabel,
} from '../services/reminderService'
import type { RamadanContext, RamadanPhaseInfo } from '../utils/ramadan'
import { HeroSkyScene } from '../components/HeroSkyScene'
import { SKY_THEMES, type SkyThemeSpec } from '../utils/skyTheme'

interface PrayerViewProps {
  city: string
  prayerSchedule?: PrayerSchedule | null
  reminderSettings: PrayerReminderSettings
  notificationPermission: NotificationPermissionState
  ramadan?: RamadanContext
  ramadanPhase?: RamadanPhaseInfo | null
  skyTheme?: SkyThemeSpec
  onToggleMasterReminder: () => void
  onTogglePrayerReminder: (prayerId: ReminderPrayerId) => void
  onChangeLeadMinutes: (minutes: ReminderLeadMinutes) => void
  onToggleReminderSound: () => void
  onTestReminder: () => void
  onBack: () => void
}

const OBLIGATORY_IDS = new Set<string>(['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'])

export const PrayerView: React.FC<PrayerViewProps> = ({
  city,
  prayerSchedule,
  reminderSettings,
  notificationPermission,
  ramadan,
  ramadanPhase,
  skyTheme,
  onToggleMasterReminder,
  onTogglePrayerReminder,
  onChangeLeadMinutes,
  onToggleReminderSound,
  onTestReminder,
  onBack,
}) => {
  const activeSky = skyTheme || SKY_THEMES.classic
  const t = prayerSchedule?.timings
  const nextId = prayerSchedule?.nextPrayer?.id
  const includeImsak = Boolean(ramadan?.isActive)
  const activeCount = countActiveReminderPrayers(reminderSettings, includeImsak)
  const totalReminderSlots = includeImsak ? 6 : 5
  const isMasterActive = reminderSettings.enabled && activeCount > 0

  const prayerDetails = [
    { id: 'imsak', name: 'Imsak', time: t?.imsak || '--:--', note: '10 menit sebelum Subuh' },
    { id: 'subuh', name: 'Subuh', time: t?.subuh || '--:--', note: 'Mulai waktu fajar' },
    { id: 'terbit', name: 'Terbit', time: t?.terbit || '--:--', note: 'Matahari terbit (syuruq)', forbidden: true },
    { id: 'dhuha', name: 'Dhuha', time: t?.dhuha || '--:--', note: 'Mulai waktu sholat Dhuha' },
    { id: 'dzuhur', name: 'Dzuhur', time: t?.dzuhur || '--:--', note: 'Matahari tergelincir' },
    { id: 'ashar', name: 'Ashar', time: t?.ashar || '--:--', note: 'Bayangan sama panjang' },
    { id: 'maghrib', name: 'Maghrib', time: t?.maghrib || '--:--', note: 'Matahari terbenam' },
    { id: 'isya', name: 'Isya', time: t?.isya || '--:--', note: 'Hilangnya syafaq merah' },
  ]

  const nextName = prayerSchedule?.nextPrayer?.name || 'Memuat...'
  const nextTime = prayerSchedule?.nextPrayer?.time || '--:--'
  const nextRemaining = prayerSchedule?.nextPrayer?.remainingLabel || 'Mengambil jadwal Kemenag RI...'

  return (
    <div className="space-y-5 pb-28">
      {/* Header with back button */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-10 h-10 rounded-xl glass-card flex items-center justify-center text-[#101828] dark:text-[#F1F5F9] hover:border-[#101828]/15 dark:hover:border-white/15 cursor-pointer active:scale-[0.97] transition-[border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0"
          aria-label="Kembali ke Beranda"
        >
          <ArrowLeft size={18} strokeWidth={1.75} />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg font-semibold text-[#101828] dark:text-[#F1F5F9] tracking-[-0.01em]">
            Jadwal Sholat Lengkap
          </h1>
          <div className="flex items-center gap-1.5 text-xs text-[#475467] dark:text-[#94A3B8] mt-0.5 truncate">
            <MapPin size={14} strokeWidth={1.75} className="text-[#475467] dark:text-[#94A3B8] shrink-0" aria-hidden="true" />
            <span className="truncate">{city}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">Kemenag RI</span>
          </div>
        </div>
      </div>

      {/* Rich Living-Sky Next Prayer Highlight Card */}
      <div
        style={{ background: activeSky.gradient, boxShadow: activeSky.shadow }}
        className="relative overflow-hidden text-white p-5 rounded-[22px] transition-[box-shadow] duration-500 flex items-center justify-between gap-3"
      >
        <HeroSkyScene theme={activeSky} compact />
        <div className="relative z-10">
          <span className="inline-block px-3 py-1 rounded-full bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-white text-xs font-semibold">
            {nextName} berikutnya
          </span>
          <p
            className="text-xs font-normal mt-2"
            style={{ color: activeSky.secondaryTextColor }}
          >
            {nextRemaining}
          </p>
        </div>
        <div className="relative z-10 text-3xl font-semibold text-white tabular-nums tracking-[-0.015em] shrink-0">
          {nextTime}
        </div>
      </div>

      {/* Ramadan Imsak & Berbuka Highlight Tiles */}
      {ramadan?.isActive && (
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-card-sm p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#475467] dark:text-[#94A3B8]">
              <span className="w-8 h-8 rounded-lg bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8] flex items-center justify-center shrink-0">
                <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>Imsak</span>
            </div>
            <div className="text-2xl font-semibold text-[#101828] dark:text-[#F1F5F9] tabular-nums mt-2">
              {t?.imsak || '--:--'}
            </div>
            <p className="text-[11px] font-normal text-[#475467] dark:text-[#94A3B8] mt-0.5 tabular-nums">
              {ramadanPhase?.phase === 'sahur'
                ? `Menuju Imsak · ${ramadanPhase.countdown}`
                : 'Batas akhir sahur'}
            </p>
          </div>
          <div className="glass-card-sm p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#475467] dark:text-[#94A3B8]">
              <span className="w-8 h-8 rounded-lg bg-[#F0FDFA] dark:bg-[#14B8A6]/15 text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center shrink-0">
                <Sunset size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>Berbuka</span>
            </div>
            <div className="text-2xl font-semibold text-[#0F766E] dark:text-[#2DD4BF] tabular-nums mt-2">
              {t?.maghrib || '--:--'}
            </div>
            <p className="text-[11px] font-normal text-[#475467] dark:text-[#94A3B8] mt-0.5 tabular-nums">
              {ramadanPhase?.phase === 'puasa'
                ? `Menuju berbuka · ${ramadanPhase.countdown}`
                : 'Maghrib · waktu berbuka'}
            </p>
          </div>
        </div>
      )}

      {/* Detailed Prayer List with Per-Prayer Reminder Bell */}
      <div className="glass-card divide-y divide-[#EEF2F6] dark:divide-white/[0.07] overflow-hidden">
        {prayerDetails.map((item) => {
          const isNext = item.id === nextId
          const isObligatory = OBLIGATORY_IDS.has(item.id)
          const isRamadanImsak = includeImsak && item.id === 'imsak'
          const hasBell = isObligatory || isRamadanImsak
          const reminderId = item.id as ReminderPrayerId
          const bellOn =
            hasBell &&
            reminderSettings.enabled &&
            (isRamadanImsak
              ? Boolean(reminderSettings.imsak)
              : Boolean(reminderSettings.prayers[item.id as MandatoryPrayerKey]))

          return (
            <div
              key={item.id}
              className={`px-4 py-4 flex items-center justify-between gap-2 transition-colors duration-150 ${
                isNext ? 'bg-[#F5F9FF] dark:bg-[#2563EB]/15' : ''
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-sm font-semibold ${
                      isNext
                        ? 'text-[#0F50BD] dark:text-[#60A5FA]'
                        : 'text-[#101828] dark:text-[#F1F5F9]'
                    }`}
                  >
                    {item.name}
                  </span>
                  {isNext && (
                    <span className="px-2 py-0.5 rounded-md bg-[#0F50BD] dark:bg-[#2563EB] text-white text-[11px] font-medium">
                      Berikutnya
                    </span>
                  )}
                  {isRamadanImsak && (
                    <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#93C5FD] text-[11px] font-medium">
                      Sahur
                    </span>
                  )}
                  {ramadan?.isActive && item.id === 'maghrib' && (
                    <span className="px-2 py-0.5 rounded-md bg-[#F0FDFA] dark:bg-[#14B8A6]/15 text-[#0F766E] dark:text-[#2DD4BF] text-[11px] font-medium">
                      Berbuka
                    </span>
                  )}
                  {item.forbidden && (
                    <span className="px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/25 text-red-700 dark:text-[#FCA5A5] text-[11px] font-medium">
                      Larangan Sholat
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#475467] dark:text-[#94A3B8] mt-0.5">{item.note}</div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className={`text-base font-semibold tabular-nums ${
                    isNext
                      ? 'text-[#0F50BD] dark:text-[#60A5FA]'
                      : 'text-[#101828] dark:text-[#F1F5F9]'
                  }`}
                >
                  {item.time}
                </div>
                {hasBell && (
                  <button
                    type="button"
                    onClick={() => onTogglePrayerReminder(reminderId)}
                    aria-pressed={bellOn}
                    aria-label={
                      bellOn ? `Matikan pengingat ${item.name}` : `Aktifkan pengingat ${item.name}`
                    }
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer active:scale-[0.97] ${
                      bellOn
                        ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#60A5FA] hover:bg-[#DBEAFE] dark:hover:bg-[#2563EB]/30'
                        : 'bg-[#F8FAFC] dark:bg-[#1B2336] text-[#667085] dark:text-[#94A3B8] hover:bg-[#EEF2F6] dark:hover:bg-[#242F47] hover:text-[#334155] dark:hover:text-[#F1F5F9]'
                    }`}
                  >
                    {bellOn ? (
                      <BellRing size={16} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <BellOff size={16} strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Pengingat Waktu Sholat Control Card */}
      <section className="glass-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-150 ${
                isMasterActive
                  ? 'bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#60A5FA]'
                  : 'bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8]'
              }`}
            >
              {isMasterActive ? (
                <BellRing size={18} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <BellOff size={18} strokeWidth={1.75} aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#101828] dark:text-[#F1F5F9]">Pengingat Waktu Sholat</h2>
              <p className="text-xs text-[#475467] dark:text-[#94A3B8] mt-0.5 truncate">
                {isMasterActive
                  ? `${activeCount} dari ${totalReminderSlots} waktu aktif · ${formatLeadLabel(reminderSettings.leadMinutes)}`
                  : 'Ketuk tombol atau ikon lonceng di jadwal'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isMasterActive}
            aria-label="Aktifkan pengingat waktu sholat"
            onClick={onToggleMasterReminder}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F50BD]/40 ${
              isMasterActive ? 'bg-[#0F50BD] dark:bg-[#2563EB]' : 'bg-[#CBD5E1] dark:bg-[#334155]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isMasterActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Permission notice */}
        {notificationPermission === 'denied' && (
          <div className="rounded-xl bg-[#FEF2F2] dark:bg-red-500/15 border border-[#FECACA] dark:border-red-500/25 px-3 py-2.5 text-xs text-[#991B1B] dark:text-[#FCA5A5] leading-relaxed">
            Izin notifikasi diblokir oleh browser. Aktifkan izin notifikasi di pengaturan situs browser agar pengingat muncul di layar; notifikasi di dalam aplikasi tetap berjalan.
          </div>
        )}
        {notificationPermission === 'unsupported' && (
          <div className="rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/15 border border-[#DBEAFE] dark:border-[#60A5FA]/25 px-3 py-2.5 text-xs text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
            Browser ini belum mendukung notifikasi sistem. Pengingat tetap tampil di dalam aplikasi saat Mizany terbuka.
          </div>
        )}

        {/* Lead time chips */}
        <div className="pt-3 border-t border-[#EEF2F6] dark:border-white/[0.07] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#475467] dark:text-[#94A3B8]">Waktu pengingat</span>
            <span className="text-[11px] font-semibold text-[#0F50BD] dark:text-[#60A5FA]">
              {formatLeadLabel(reminderSettings.leadMinutes)}
            </span>
          </div>
          <div className="grid grid-cols-[1.5fr_1fr_1fr_1fr] gap-1.5">
            {REMINDER_LEAD_OPTIONS.map((opt) => {
              const selected = reminderSettings.leadMinutes === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeLeadMinutes(opt.value)}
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
        </div>

        {/* Sound toggle & Test reminder */}
        <div className="pt-3 border-t border-[#EEF2F6] dark:border-white/[0.07] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleReminderSound}
            aria-pressed={reminderSettings.sound}
            className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
              reminderSettings.sound
                ? 'bg-[#F0FDFA] dark:bg-[#14B8A6]/15 text-[#0F766E] dark:text-[#2DD4BF] border border-[#CCFBF1] dark:border-[#14B8A6]/30'
                : 'bg-[#F1F5F9] dark:bg-[#1B2336] text-[#475467] dark:text-[#94A3B8] border border-transparent hover:bg-[#E2E8F0] dark:hover:bg-[#242F47]'
            }`}
          >
            {reminderSettings.sound ? (
              <Volume2 size={14} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <VolumeX size={14} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{reminderSettings.sound ? 'Bunyi lembut: Aktif' : 'Bunyi: Senyap'}</span>
          </button>

          <button
            type="button"
            onClick={onTestReminder}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#EFF6FF] dark:bg-[#2563EB]/20 text-[#0F50BD] dark:text-[#93C5FD] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#DBEAFE] dark:hover:bg-[#2563EB]/30 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
          >
            <Send size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Uji Pengingat</span>
          </button>
        </div>

        <p className="text-[11px] text-[#475467] dark:text-[#94A3B8] leading-relaxed">
          Pengingat berjalan lokal selama Mizany terbuka di browser atau latar belakang tab.
        </p>
      </section>

      {/* Note Waktu Tahrim */}
      <div className="rounded-2xl p-4 flex items-start gap-2.5 bg-[#FFFBEB] dark:bg-[#F59E0B]/10 border border-[#FDE68A] dark:border-[#F59E0B]/25">
        <AlertCircle size={18} strokeWidth={1.75} className="text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-[#475467] dark:text-[#CBD5E1] leading-relaxed">
          <strong className="font-semibold text-[#101828] dark:text-[#F1F5F9]">Waktu Terlarang Sholat (Tahrim):</strong> Saat matahari tepat terbit hingga naik setinggi tombak (sekitar 15–20 menit setelah terbit), saat matahari tepat di puncaknya (istiwak), dan saat matahari tenggelam hingga sempurna.
        </p>
      </div>
    </div>
  )
}
