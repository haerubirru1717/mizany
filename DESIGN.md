# Mizany Design System (`DESIGN.md`)

**Direction**: *GDG Editorial Tech Minimalist × Living Sky Sanctuary* (`Operate` mode, mobile-first PWA `390×844`).
Adapted from the visual language of `gdgcloudjakarta.id` while preserving Mizany's signature Living Sky Hero cards, frosted glass sub-info tiles, and 4-mode Dark Mode (`Langit`, `Sistem`, `Terang`, `Gelap`).

---

## 1. Typography

- **Primary Sans (`font-sans`)**: `"Google Sans", system-ui, -apple-system, sans-serif` (`400 / 500 / 600 / 700`) — used consistently across UI, timestamps, counts, and metadata with `tabular-nums` (avoiding thin `font-mono` rendering on mobile).
- **Arabic Script (`font-arabic`)**: `"Noto Naskh Arabic", serif` (`500 / 600 / 700`) — used for Hijri Arabic-Indic numerals, dzikir phrases, and Islamic headers.
- **Weight Hierarchy**:
  - Page titles (`h1`) & section headings (`h2`/`h3` like `Jadwal Sholat`, `Checklist Hari Ini`, `Tilawah Hari Ini`, `Pengaturan`, calendar month): `font-bold`, `tracking-tight`.
  - Primary row/item/tile titles & interactive labels: `font-semibold`.
  - Timestamps, counters & hero KPIs: `font-bold` / `font-semibold` with `tabular-nums`.
  - Settings group headers: `text-[11px] font-bold uppercase tracking-wider text-[#5F6368] dark:text-[#9AA0A6]`.

---

## 2. Color Tokens (WCAG AA ≥ 4.5:1)

| Token | Light Mode | Dark Mode (Google Editorial) | Role |
| :--- | :--- | :--- | :--- |
| Canvas | `#FFFFFF` + `.bg-dots` | `#111317` + `.bg-dots` | Primary page background |
| Card Surface | `#FFFFFF` | `#181B22` | Editorial bordered cards (`.glass-card`) |
| Subtle Surface | `#F8F9FA` | `#222630` | Icon tiles, segmented switcher tracks, muted banners |
| Raised / Secondary | `#F1F3F4` | `#292A2D` | Progress tracks, hover pills, secondary buttons |
| Hairline Border | `#E5E7EB` / `#F1F3F4` | `rgba(255,255,255,0.09)` | Card frames & list row dividers |
| Primary Text | `#202124` | `#E8EAED` | Headings & main copy |
| Secondary Text | `#5F6368` | `#9AA0A6` | Supporting copy, subtitles, metadata |
| Brand Blue (Solid CTA / Text) | `#1A73E8` (hover `#1557B0`) | `#1A73E8` (CTA) / `#8AB4F8` (text) | Buttons, active tabs, links (≥ 4.5:1 AA) |
| Brand Blue (Graphic / Highlight) | `#4285F4` | `#4285F4` / `#8AB4F8` | Progress bars, chart bars, active rings, dots |
| Brand Blue Tint | `#E8F0FE` (text `#1967D2`) | `#4285F4/15` (text `#8AB4F8`) | Soft active rows, today cell highlight |
| Semantic Green | `#137333` / `#1E8E3E` (tint `#E6F4EA`) | `#81C995` (tint `#34A853/15`) | Completed goals, Ramadan highlights |
| Semantic Amber | `#B06000` (tint `#FEF7E0`, dot `#F9AB00`) | `#FDD663` (tint `#F9AB00/15`) | Streak warmth, sunnah fasting, backfill banner |
| Semantic Red | `#C5221F` / `#D93025` (tint `#FCE8E6`) | `#F28B82` (tint `#EA4335/15`) | Prohibited prayer time, destructive actions |

---

## 3. Shape & Surface Grammar

- **Full Pills (`rounded-full`)**: Floating `BottomNav`, primary & secondary CTA buttons, quick increment chips (`+2 Hal`, `+10rb`), status badges (`Wajib`, `Berikutnya`, `Sahur`), segmented switchers.
- **Editorial Cards (`rounded-2xl` / `16px`)**: Main content cards with `1px solid #E5E7EB` and subtle `0 2px 8px rgba(32,33,36,0.04)` shadow.
- **Inner Tiles & Controls (`rounded-xl` / `12px`)**: `QuickActions` cards (GDG *Connect with us* style with top-right `↗`), `PrayerRow` tiles, form inputs, icon wells.
- **Hero Cards (Hybrid Signature)**: Full Living Sky gradient + birds/stars/clouds + MosqueSkyline + frosted glass sub-info (`bg-[#0B1220]/30 backdrop-blur-xl backdrop-saturate-150 border border-white/20`), anchored on the crisp white `.bg-dots` canvas.

---

## 4. Motion & Micro-Interactions

- **View Entrance (`.view-enter`)**: `8px` fade-up over `220ms cubic-bezier(0.22, 1, 0.36, 1)`.
- **Inline Links (`.link-underline`)**: `2px` underline growing `0 → 100%` on pointer hover.
- **Interactive Cards**: `hover:-translate-y-0.5 hover:border-[#DADCE0]` on hover-capable devices; `active:scale-[0.98]` on tap.
- **Reduced Motion**: All ambient & entrance animations respect `prefers-reduced-motion: reduce`.
