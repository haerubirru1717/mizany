import React from 'react'

export const MosqueSkyline: React.FC<{ className?: string; windowFill?: string }> = ({
  className = '',
  windowFill = '#1941B5',
}) => {
  return (
    <svg viewBox="0 0 800 180" className={className} preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g fill="#FFFFFF" opacity="0.15">
        <rect x="0" y="150" width="800" height="30" />
        <rect x="18" y="118" width="46" height="62" />
        <path d="M41 92c10 8 15 14 15 24H26c0-10 5-16 15-24Z" />
        <rect x="86" y="134" width="58" height="46" />
        <rect x="640" y="130" width="52" height="50" />
        <path d="M666 106c9 7 14 12 14 22h-28c0-10 5-15 14-22Z" />
        <rect x="716" y="116" width="48" height="64" />
        <path d="M740 92c9 7 14 12 14 22h-28c0-10 5-15 14-22Z" />
      </g>
      <g fill="#FFFFFF" opacity="0.46">
        <rect x="112" y="170" width="576" height="10" />
        <rect x="120" y="140" width="44" height="32" />
        <path d="M142 118c10 7 15 13 15 22h-30c0-9 5-15 15-22Z" />
        <rect x="636" y="140" width="44" height="32" />
        <path d="M658 118c10 7 15 13 15 22h-30c0-9 5-15 15-22Z" />
        <rect x="182" y="84" width="12" height="88" />
        <rect x="173" y="100" width="30" height="8" rx="3" />
        <rect x="175" y="136" width="26" height="7" rx="3" />
        <rect x="184.5" y="62" width="7" height="40" />
        <path d="M188 34l11 30H177Z" />
        <rect x="187" y="25" width="2" height="10" />
        <circle cx="188" cy="22" r="2.6" />
        <rect x="606" y="84" width="12" height="88" />
        <rect x="597" y="100" width="30" height="8" rx="3" />
        <rect x="599" y="136" width="26" height="7" rx="3" />
        <rect x="608.5" y="62" width="7" height="40" />
        <path d="M612 34l11 30h-22Z" />
        <rect x="611" y="25" width="2" height="10" />
        <circle cx="612" cy="22" r="2.6" />
        <rect x="228" y="120" width="76" height="52" />
        <rect x="496" y="120" width="76" height="52" />
        <rect x="240" y="112" width="52" height="10" />
        <rect x="508" y="112" width="52" height="10" />
        <path d="M266 68c16 12 26 22 26 36 0 6-4 10-10 11h-32c-6-1-10-5-10-11 0-14 10-24 26-36Z" />
        <path d="M534 68c16 12 26 22 26 36 0 6-4 10-10 11h-32c-6-1-10-5-10-11 0-14 10-24 26-36Z" />
        <rect x="264.6" y="55" width="2.8" height="14" />
        <rect x="532.6" y="55" width="2.8" height="14" />
        <rect x="298" y="116" width="204" height="56" />
        <rect x="352" y="106" width="96" height="12" rx="2" />
        <path d="M400 30c26 20 42 36 42 60 0 12-8 20-18 22h-48c-10-2-18-10-18-22 0-24 16-40 42-60Z" />
        <rect x="398.4" y="14" width="3.2" height="18" />
        <path fillRule="evenodd" d="M389 11a11 11 0 1 0 22 0 11 11 0 1 0-22 0Zm6.1 0a8.4 8.4 0 1 0 16.8 0 8.4 8.4 0 1 0-16.8 0Z" />
      </g>
      <g fill={windowFill} opacity="0.52">
        <path d="M386 172v-26a14 14 0 0 1 28 0v26Z" />
        <path d="M318 172v-20a9 9 0 0 1 18 0v20Z" />
        <path d="M350 172v-20a9 9 0 0 1 18 0v20Z" />
        <path d="M432 172v-20a9 9 0 0 1 18 0v20Z" />
        <path d="M464 172v-20a9 9 0 0 1 18 0v20Z" />
        <path d="M259 172v-16a7 7 0 0 1 14 0v16Z" />
        <path d="M527 172v-16a7 7 0 0 1 14 0v16Z" />
        <rect x="186" y="112" width="4" height="10" rx="2" />
        <rect x="610" y="112" width="4" height="10" rx="2" />
      </g>
    </svg>
  )
}
