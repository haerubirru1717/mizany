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
          className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-[#202124] dark:text-[#E8EAED] hover:border-[#DADCE0] dark:hover:border-white/20 cursor-pointer active:scale-[0.97] transition-[border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0"
          aria-label="Kembali ke Beranda"
        >
          <ArrowLeft size={18} strokeWidth={1.75} />
        </button>
        <div className="min-w-0">
          <h1 className="text-xl font-normal text-[#202124] dark:text-[#E8EAED] tracking-tight">
            Jadwal Sholat Lengkap
          </h1>
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 truncate">
            <MapPin size={13} strokeWidth={1.75} className="text-[#5F6368] dark:text-[#9AA0A6] shrink-0" aria-hidden="true" />
            <span className="truncate">{city}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">Kemenag RI</span>
          </div>
        </div>
      </div>

      {/* Rich Living-Sky Next Prayer Highlight Card */}
      <div
        style={{ background: activeSky.gradient, boxShadow: activeSky.shadow }}
        className="relative overflow-hidden text-white p-5 rounded-2xl transition-[box-shadow] duration-500 flex items-center justify-between gap-3"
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
        <div className="relative z-10 font-mono text-3xl font-bold text-white tabular-nums tracking-[-0.025em] shrink-0">
          {nextTime}
        </div>
      </div>

      {/* Ramadan Imsak & Berbuka Highlight Tiles */}
      {ramadan?.isActive && (
        <div className="grid grid-cols-2 gap-3">
          <div className="glass-card-sm p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
              <span className="w-8 h-8 rounded-lg bg-[#F8F9FA] dark:bg-[#222630] text-[#5F6368] dark:text-[#9AA0A6] flex items-center justify-center shrink-0">
                <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>Imsak</span>
            </div>
            <div className="font-mono text-2xl font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums mt-2">
              {t?.imsak || '--:--'}
            </div>
            <p className="text-[11px] font-normal text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 tabular-nums">
              {ramadanPhase?.phase === 'sahur'
                ? `Menuju Imsak · ${ramadanPhase.countdown}`
                : 'Batas akhir sahur'}
            </p>
          </div>
          <div className="glass-card-sm p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
              <span className="w-8 h-8 rounded-lg bg-[#E6F4EA] dark:bg-[#34A853]/15 text-[#137333] dark:text-[#81C995] flex items-center justify-center shrink-0">
                <Sunset size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>Berbuka</span>
            </div>
            <div className="font-mono text-2xl font-bold text-[#137333] dark:text-[#81C995] tabular-nums mt-2">
              {t?.maghrib || '--:--'}
            </div>
            <p className="text-[11px] font-normal text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 tabular-nums">
              {ramadanPhase?.phase === 'puasa'
                ? `Menuju berbuka · ${ramadanPhase.countdown}`
                : 'Maghrib · waktu berbuka'}
            </p>
          </div>
        </div>
      )}

      {/* Detailed Prayer List — GDG Event History Editorial Rows */}
      <div className="glass-card divide-y divide-[#F1F3F4] dark:divide-white/[0.07] overflow-hidden">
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
                isNext
                  ? 'bg-[#E8F0FE]/55 dark:bg-[#4285F4]/15'
                  : 'hover:bg-[#F8F9FA]/80 dark:hover:bg-white/[0.02]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-sm font-medium ${
                      isNext
                        ? 'text-[#1967D2] dark:text-[#8AB4F8] font-semibold'
                        : 'text-[#202124] dark:text-[#E8EAED]'
                    }`}
                  >
                    {item.name}
                  </span>
                  {isNext && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#1A73E8] text-white text-[11px] font-medium">
                      Berikutnya
                    </span>
                  )}
                  {isRamadanImsak && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8] text-[11px] font-medium">
                      Sahur
                    </span>
                  )}
                  {ramadan?.isActive && item.id === 'maghrib' && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E6F4EA] dark:bg-[#34A853]/15 text-[#137333] dark:text-[#81C995] text-[11px] font-medium">
                      Berbuka
                    </span>
                  )}
                  {item.forbidden && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FCE8E6] dark:bg-[#EA4335]/15 border border-[#FAD2CF] dark:border-[#EA4335]/25 text-[#C5221F] dark:text-[#F28B82] text-[11px] font-medium">
                      Larangan Sholat
                    </span>
                  )}
                </div>
                <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">{item.note}</div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className={`font-mono text-[15px] font-semibold tabular-nums ${
                    isNext
                      ? 'text-[#1967D2] dark:text-[#8AB4F8]'
                      : 'text-[#202124] dark:text-[#E8EAED]'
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
                    className={`w-9 h-9 rounded-full border flex items-center justify-center transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer active:scale-[0.97] ${
                      bellOn
                        ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 border-[#D2E3FC] dark:border-[#8AB4F8]/35 text-[#1967D2] dark:text-[#8AB4F8] hover:bg-[#D2E3FC] dark:hover:bg-[#4285F4]/30'
                        : 'bg-white dark:bg-[#222630] border-[#E5E7EB] dark:border-white/10 text-[#5F6368] dark:text-[#9AA0A6] hover:bg-[#F8F9FA] dark:hover:bg-[#292A2D] hover:text-[#202124] dark:hover:text-[#E8EAED]'
                    }`}
                  >
                    {bellOn ? (
                      <BellRing size={15} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <BellOff size={15} strokeWidth={1.75} aria-hidden="true" />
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
                  ? 'bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8]'
                  : 'bg-[#F8F9FA] dark:bg-[#222630] border border-[#F1F3F4] dark:border-white/[0.06] text-[#5F6368] dark:text-[#9AA0A6]'
              }`}
            >
              {isMasterActive ? (
                <BellRing size={18} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <BellOff size={18} strokeWidth={1.75} aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-medium text-[#202124] dark:text-[#E8EAED]">Pengingat Waktu Sholat</h2>
              <p className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 truncate">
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
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]/40 ${
              isMasterActive ? 'bg-[#1A73E8]' : 'bg-[#DADCE0] dark:bg-[#3C4043]'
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
          <div className="rounded-xl bg-[#FCE8E6] dark:bg-[#EA4335]/15 border border-[#FAD2CF] dark:border-[#EA4335]/25 px-3 py-2.5 text-xs text-[#A50E0E] dark:text-[#F28B82] leading-relaxed">
            Izin notifikasi diblokir oleh browser. Aktifkan izin notifikasi di pengaturan situs browser agar pengingat muncul di layar; notifikasi di dalam aplikasi tetap berjalan.
          </div>
        )}
        {notificationPermission === 'unsupported' && (
          <div className="rounded-xl bg-[#E8F0FE] dark:bg-[#4285F4]/15 border border-[#D2E3FC] dark:border-[#8AB4F8]/25 px-3 py-2.5 text-xs text-[#3C4043] dark:text-[#BDC1C6] leading-relaxed">
            Browser ini belum mendukung notifikasi sistem. Pengingat tetap tampil di dalam aplikasi saat Mizany terbuka.
          </div>
        )}

        {/* Lead time chips — GDG full pills */}
        <div className="pt-3 border-t border-[#F1F3F4] dark:border-white/[0.07] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">Waktu pengingat</span>
            <span className="text-[11px] font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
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
                  className={`min-h-[36px] px-2 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors duration-150 ${
                    selected
                      ? 'bg-[#1A73E8] text-white font-semibold'
                      : 'bg-[#F8F9FA] dark:bg-[#222630] border border-[#E5E7EB] dark:border-white/10 text-[#3C4043] dark:text-[#BDC1C6] hover:bg-[#F1F3F4] dark:hover:bg-[#292A2D]'
                  }`}
                >
                  {opt.shortLabel}
                </button>
              )
            })}
          </div>
        </div>

        {/* Sound toggle & Test reminder */}
        <div className="pt-3 border-t border-[#F1F3F4] dark:border-white/[0.07] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleReminderSound}
            aria-pressed={reminderSettings.sound}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer ${
              reminderSettings.sound
                ? 'bg-[#E6F4EA] dark:bg-[#34A853]/15 text-[#137333] dark:text-[#81C995] border border-[#CEEAD6] dark:border-[#34A853]/30'
                : 'bg-[#F8F9FA] dark:bg-[#222630] text-[#5F6368] dark:text-[#9AA0A6] border border-[#E5E7EB] dark:border-white/10 hover:bg-[#F1F3F4] dark:hover:bg-[#292A2D]'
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
            className="min-h-[40px] px-4 py-1.5 rounded-full bg-[#E8F0FE] dark:bg-[#4285F4]/20 text-[#1967D2] dark:text-[#8AB4F8] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#D2E3FC] dark:hover:bg-[#4285F4]/30 active:scale-[0.97] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
          >
            <Send size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>Uji Pengingat</span>
          </button>
        </div>

        <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
          Pengingat berjalan lokal selama Mizany terbuka di browser atau latar belakang tab.
        </p>
      </section>

      {/* Note Waktu Tahrim */}
      <div className="rounded-2xl p-4 flex items-start gap-2.5 bg-[#FEF7E0] dark:bg-[#F9AB00]/10 border border-[#FDE293] dark:border-[#F9AB00]/25">
        <AlertCircle size={18} strokeWidth={1.75} className="text-[#B06000] dark:text-[#FDD663] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-[#3C4043] dark:text-[#BDC1C6] leading-relaxed">
          <strong className="font-semibold text-[#202124] dark:text-[#E8EAED]">Waktu Terlarang Sholat (Tahrim):</strong> Saat matahari tepat terbit hingga naik setinggi tombak (sekitar 15–20 menit setelah terbit), saat matahari tepat di puncaknya (istiwak), dan saat matahari tenggelam hingga sempurna.
        </p>
      </div>
    </div>
  )
}
