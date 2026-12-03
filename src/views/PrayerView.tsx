import React from 'react'
import {
  MapPin,
  AlertCircle,
  BellRing,
  BellOff,
  Volume2,
  VolumeX,
  Send,
  Moon,
  Sunset,
  Clock,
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
import { MosqueSkyline } from '../components/MosqueSkyline'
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
  const nextRemaining =
    prayerSchedule?.nextPrayer?.remainingLabel || 'Mengambil jadwal Kemenag RI...'

  return (
    <div className="pb-10">
      {/* Pure White + .bg-dots GDG Editorial Hero */}
      <section className="relative -mx-4 px-4 pt-24 pb-10 overflow-hidden" aria-label="Jadwal sholat lengkap">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-dots opacity-70 dark:opacity-45 z-0"
        />

        <div className="relative z-10 flex flex-col items-start text-left">
          <div className="mb-7 inline-flex max-w-full items-center gap-2 rounded-full border border-[#4285F4]/25 dark:border-[#8AB4F8]/25 bg-white/90 dark:bg-[#181B22]/90 px-3 py-1.5 text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
            <span className="rounded-full bg-[#1A73E8] px-2.5 py-0.5 text-[11px] font-bold text-white shrink-0">
              Kemenag RI
            </span>
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin size={12} strokeWidth={2} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{city}</span>
            </span>
          </div>

          <h1 className="text-[44px] sm:text-[50px] font-bold text-[#202124] dark:text-[#E8EAED] leading-[1.03] tracking-[-0.03em] mb-4">
            Jadwal
            <br />
            <span className="text-[#4285F4] dark:text-[#8AB4F8]">Sholat.</span>
          </h1>

          <p className="text-[15px] text-[#5F6368] dark:text-[#9AA0A6] font-light leading-relaxed max-w-sm">
            {nextRemaining.endsWith('.') ? nextRemaining : `${nextRemaining}.`} Jadwal resmi Bimas Islam Kementerian Agama RI untuk {city}.
          </p>
        </div>
      </section>

      {/* Section 1: DevFest-Style Living Sky Next Prayer Highlight Card */}
      <section
        className="py-8 border-t border-[#F1F3F4] dark:border-white/[0.07]"
        aria-label="Waktu sholat berikutnya"
      >
        <div className="overflow-hidden rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22] gdg-card-interactive">
          <div
            style={{ background: activeSky.gradient }}
            className="relative overflow-hidden text-white p-5 h-[144px] flex flex-col justify-between"
          >
            <HeroSkyScene theme={activeSky} compact />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-[4] pointer-events-none"
            />
            <div className="absolute inset-x-0 bottom-0 z-[3] pointer-events-none opacity-45">
              <MosqueSkyline
                className="w-full h-auto max-h-[82px]"
                windowFill={activeSky.mosqueWindowFill}
              />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/95 text-[#1A73E8]">
                Berikutnya
              </span>
              <span className="font-mono text-xs text-white/90 inline-flex items-center gap-1 tabular-nums">
                <Clock size={12} strokeWidth={2} aria-hidden="true" />
                {prayerSchedule?.tzLabel || 'WIB'}
              </span>
            </div>

            <div className="relative z-10 flex items-baseline justify-between gap-3">
              <span className="text-2xl font-bold tracking-tight">{nextName}</span>
              <span className="font-mono text-3xl font-bold tabular-nums tracking-tight">
                {nextTime}
              </span>
            </div>
          </div>

          <div className="p-5 flex items-center justify-between gap-3 bg-white dark:bg-[#181B22]">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-[#202124] dark:text-[#E8EAED]">
                {nextRemaining}
              </div>
              <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 truncate">
                Suasana {activeSky.label} · {city}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full border border-[#E5E7EB] dark:border-white/15 font-mono text-[11px] text-[#5F6368] dark:text-[#9AA0A6] shrink-0">
              {isMasterActive ? `${activeCount}/${totalReminderSlots} alarm` : 'Senyap'}
            </span>
          </div>
        </div>

        {/* Ramadan Imsak & Berbuka Monochrome Hairline Tiles */}
        {ramadan?.isActive && (
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22] p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
                <Moon size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Imsak</span>
              </div>
              <div className="font-mono text-2xl font-bold text-[#202124] dark:text-[#E8EAED] tabular-nums mt-2">
                {t?.imsak || '--:--'}
              </div>
              <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 tabular-nums">
                {ramadanPhase?.phase === 'sahur'
                  ? `Menuju Imsak · ${ramadanPhase.countdown}`
                  : 'Batas akhir sahur'}
              </p>
            </div>
            <div className="rounded-xl border border-[#E5E7EB] dark:border-white/10 bg-white dark:bg-[#181B22] p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
                <Sunset size={14} strokeWidth={1.75} className="text-[#137333] dark:text-[#81C995]" aria-hidden="true" />
                <span>Berbuka</span>
              </div>
              <div className="font-mono text-2xl font-bold text-[#137333] dark:text-[#81C995] tabular-nums mt-2">
                {t?.maghrib || '--:--'}
              </div>
              <p className="text-[11px] text-[#5F6368] dark:text-[#9AA0A6] mt-0.5 tabular-nums">
                {ramadanPhase?.phase === 'puasa'
                  ? `Menuju berbuka · ${ramadanPhase.countdown}`
                  : 'Maghrib · waktu berbuka'}
              </p>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: 8 Waktu Hari Ini — Pure GDG Event History Flat Hairline Rows */}
      <section
        className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07]"
        aria-label="Daftar 8 waktu harian"
      >
        <div className="mb-6">
          <h2 className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]">
            8 Waktu
            <br />
            Hari Ini
          </h2>
          <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
            Ketuk ikon lonceng di setiap waktu sholat wajib untuk menyalakan pengingat lokal.
          </p>
        </div>

        <div className="border-t border-[#F1F3F4] dark:border-white/[0.07] divide-y divide-[#F1F3F4] dark:divide-white/[0.07]">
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
                className="py-4 px-3 -mx-3 rounded-xl flex items-center justify-between gap-2 hover:bg-[#F8F9FA] dark:hover:bg-white/[0.02] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[15px] font-semibold ${
                        isNext
                          ? 'text-[#1A73E8] dark:text-[#8AB4F8]'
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
                      <span className="px-2.5 py-0.5 rounded-full border border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#202124] dark:text-[#E8EAED] text-[11px] font-medium">
                        Sahur
                      </span>
                    )}
                    {ramadan?.isActive && item.id === 'maghrib' && (
                      <span className="px-2.5 py-0.5 rounded-full border border-[#CEEAD6] dark:border-[#34A853]/30 text-[#137333] dark:text-[#81C995] text-[11px] font-medium">
                        Berbuka
                      </span>
                    )}
                    {item.forbidden && (
                      <span className="px-2.5 py-0.5 rounded-full border border-[#FAD2CF] dark:border-[#EA4335]/30 text-[#C5221F] dark:text-[#F28B82] text-[11px] font-medium">
                        Larangan Sholat
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#5F6368] dark:text-[#9AA0A6] mt-0.5">
                    {item.note}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div
                    className={`font-mono text-[15px] font-semibold tabular-nums ${
                      isNext
                        ? 'text-[#1A73E8] dark:text-[#8AB4F8]'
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
                      className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer active:scale-[0.97] ${
                        bellOn
                          ? 'bg-[#202124] dark:bg-[#E8EAED] border-[#202124] dark:border-[#E8EAED] text-white dark:text-[#111317]'
                          : 'bg-white dark:bg-[#181B22] border-[#E5E7EB] dark:border-white/15 text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124] hover:text-[#202124]'
                      }`}
                    >
                      {bellOn ? (
                        <BellRing size={14} strokeWidth={1.9} aria-hidden="true" />
                      ) : (
                        <BellOff size={14} strokeWidth={1.75} aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Section 3: Pengingat Waktu Sholat (Open White Controls) */}
      <section
        className="py-10 border-t border-[#F1F3F4] dark:border-white/[0.07] space-y-6"
        aria-label="Pengaturan pengingat sholat"
      >
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-[32px] font-normal text-[#202124] dark:text-[#E8EAED] leading-[1.1] tracking-[-0.02em]">
              Pengingat
              <br />
              Sholat
            </h2>
            <p className="text-sm text-[#5F6368] dark:text-[#9AA0A6] font-light mt-3 leading-relaxed">
              {isMasterActive
                ? `${activeCount} dari ${totalReminderSlots} waktu aktif · ${formatLeadLabel(reminderSettings.leadMinutes)}.`
                : 'Aktifkan notifikasi lokal selama Mizany terbuka di browser.'}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isMasterActive}
            aria-label="Aktifkan pengingat waktu sholat"
            onClick={onToggleMasterReminder}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer mb-1 ${
              isMasterActive ? 'bg-[#1A73E8]' : 'bg-[#DADCE0] dark:bg-[#3C4043]'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                isMasterActive ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {notificationPermission === 'denied' && (
          <div className="rounded-xl bg-[#FCE8E6] dark:bg-[#EA4335]/15 border border-[#FAD2CF] dark:border-[#EA4335]/25 px-4 py-3 text-xs text-[#A50E0E] dark:text-[#F28B82] leading-relaxed">
            Izin notifikasi diblokir browser. Aktifkan di pengaturan situs browser agar pengingat muncul di layar; notifikasi dalam aplikasi tetap berjalan.
          </div>
        )}
        {notificationPermission === 'unsupported' && (
          <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10 px-4 py-3 text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
            Browser ini belum mendukung notifikasi sistem. Pengingat tetap tampil di dalam aplikasi saat Mizany terbuka.
          </div>
        )}

        {/* Lead time pills */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#5F6368] dark:text-[#9AA0A6]">
              Waktu pengingat
            </span>
            <span className="font-mono text-xs font-medium text-[#202124] dark:text-[#E8EAED]">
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
                  className={`min-h-[38px] px-2 py-1.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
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
        </div>

        {/* Sound toggle & Test reminder */}
        <div className="flex items-center justify-between gap-2.5 pt-2">
          <button
            type="button"
            onClick={onToggleReminderSound}
            aria-pressed={reminderSettings.sound}
            className={`min-h-[42px] px-4 py-2 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              reminderSettings.sound
                ? 'border-[#202124] dark:border-[#E8EAED] bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317]'
                : 'border-[#E5E7EB] dark:border-white/15 bg-white dark:bg-[#181B22] text-[#5F6368] dark:text-[#9AA0A6] hover:border-[#202124]'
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
            className="min-h-[42px] px-5 py-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.98] transition-[background-color,transform] cursor-pointer"
          >
            <Send size={13} strokeWidth={2} aria-hidden="true" />
            <span>Uji Pengingat</span>
          </button>
        </div>

        {/* Tahrim Editorial Callout (GDG tinted dot-grid container) */}
        <div className="relative overflow-hidden rounded-2xl p-5 flex items-start gap-3 bg-[#F8F9FA] dark:bg-[#181B22] border border-[#E5E7EB] dark:border-white/10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-dots-card opacity-30 dark:opacity-15"
          />
          <AlertCircle
            size={17}
            strokeWidth={1.75}
            className="relative z-10 text-[#5F6368] dark:text-[#9AA0A6] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="relative z-10 text-xs text-[#5F6368] dark:text-[#9AA0A6] leading-relaxed">
            <strong className="font-semibold text-[#202124] dark:text-[#E8EAED]">
              Waktu Terlarang Sholat (Tahrim):
            </strong>{' '}
            Saat matahari tepat terbit hingga naik setinggi tombak (sekitar 15–20 menit setelah terbit), saat matahari tepat di puncaknya (istiwak), dan saat matahari tenggelam hingga sempurna.
          </p>
        </div>
      </section>
    </div>
  )
}
