# Mizany Design System — Full GDG Cloud Jakarta Editorial

## Reference & Direction
- **Visual Authority**: `https://gdgcloudjakarta.id/` (Google Developer Group Cloud Jakarta — Editorial Minimalism).
- **Mode**: Operate (calm, daily ibadah tracker) with pure white editorial restraint.
- **Core Grammar**:
  - **95% Monochrome Canvas**: Pure `#FFFFFF` background (Dark: `#111317`), ink `#202124` (Dark: `#E8EAED`), neutral gray copy `#5F6368` (Dark: `#9AA0A6`), hairline borders `#E5E7EB` and `#F1F3F4`.
  - **Surgical Google Blue**: `#4285F4` for giant display accent lines & progress indicators (`#8AB4F8` in dark mode), `#1A73E8` (hover `#1557B0`) exclusively for the primary pill CTA, announcement badge, and inline links (ensuring ≥4.5:1 WCAG AA contrast).
  - **Pure White `.bg-dots` Hero on Every Screen**: `radial-gradient(#E5E7EB 2px, transparent 2px)` at `24px × 24px` masked smoothly downward (`80% → transparent`), topped by a floating pill header (`TopBar.tsx`), interactive announcement pill, massive left-aligned bold display typography (`44px–50px`, `leading-[1.03]`, `tracking-[-0.03em]`), light-weight lead paragraph, and 2 full-pill CTAs.
  - **Living Sky as DevFest-Style Spotlight Card**: The 6-phase Living Sky (`HeroSkyScene` + `MosqueSkyline` + semicircular progress arc + Neo MABIMS Hijri flip) lives inside a framed GDG `Upcoming Events` / DevFest-style highlight card (rich atmospheric window on top, crisp zero-shadow white card body below) inside Beranda's `Waktu / Sholat` section and `PrayerView`, plus a live miniature preview inside `AturView`'s `Suasana Living Sky` drawer.
  - **Open White Editorial Sections**: No boxed `.glass-card` wrappers around lists. Sections sit directly on `#FFFFFF` separated by `border-t border-[#F1F3F4]`, opened by stacked `32px font-normal` editorial headings (`Waktu / Sholat`, `Amal / Hari Ini`, `Akses / Cepat`, `Tilawah / Hari Ini`, `Rekap & / Hari Besar`, `Jadwal & / Tampilan`).
  - **Zero Shadow at Rest**: Bordered cards (`rounded-xl border border-[#E5E7EB] bg-white`) carry zero elevation shadow at rest and reveal a whisper `0 2px 8px rgba(0,0,0,0.04)` shadow on hover (`gdg-card-interactive`).
  - **Monochrome Interactive Controls**: Completed 5-prayer toggles, checklist checkmarks, counter `+`, segmented controls, and `BottomNav` active pill use crisp ink `#202124` (Dark: `#E8EAED` with `#111317` text) so Google Blue never dilutes across the screen.

## Typography
- **UI & Display**: `"Google Sans", system-ui, -apple-system, sans-serif` (weights 400, 500, 600, 700).
- **Arabic / Hijri Numerals**: `"Noto Naskh Arabic", serif` (strictly `>= 11px`).
- **Tabular Data & Times**: `ui-monospace` with `tabular-nums`.

## Motion & Accessibility
- 8px editorial entrance (`view-enter`), exponential ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`), zero layout-shift animations, full `prefers-reduced-motion: reduce` support.
- Minimum contrast ≥4.5:1 for normal text & placeholders in both Light (`#FFFFFF`) and Dark (`#111317`) themes; ≥3:1 for large display accents (`#4285F4`).
- Full functional preservation: Bimas Islam Kemenag RI 518-city prayer schedule, Neo MABIMS Hijri calendar + Javanese Pasaran + Arabic-Indic numerals, 30-day backfill, target-only edit lock, 2-tap delete, Ramadan auto/preview mode, full-screen press-and-hold Tasbih, and 4-mode appearance (`Otomatis`, `Terang`, `Gelap`, `Ikuti Langit`).
