import React from 'react'
import { TabKey } from '../types'
import { Home, BookOpen, Calendar, Settings } from 'lucide-react'

interface BottomNavProps {
  activeTab: TabKey
  onSelectTab: (tab: TabKey) => void
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const tabs = [
    { key: 'beranda' as TabKey, label: 'Beranda', icon: Home },
    { key: 'quran' as TabKey, label: "Qur'an", icon: BookOpen },
    { key: 'kalender' as TabKey, label: 'Kalender', icon: Calendar },
    { key: 'atur' as TabKey, label: 'Atur', icon: Settings },
  ]

  return (
    <nav
      className="fixed left-1/2 -translate-x-1/2 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 flex items-center gap-1 p-1.5 bg-white/95 dark:bg-[#121826]/95 backdrop-blur-md border border-[#101828]/[0.08] dark:border-white/10 rounded-full shadow-floating max-w-[94vw]"
      aria-label="Navigasi utama"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = activeTab === tab.key

        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onSelectTab(tab.key)}
            aria-current={isActive ? 'page' : undefined}
            aria-label={tab.label}
            className={`relative flex items-center justify-center h-11 rounded-full text-xs font-semibold transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer active:scale-[0.97] select-none ${
              isActive
                ? 'px-4 bg-[#0F50BD] dark:bg-[#2563EB] text-white'
                : 'w-11 text-[#475467] dark:text-[#94A3B8] hover:text-[#101828] dark:hover:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2336]'
            }`}
          >
            <Icon
              size={18}
              strokeWidth={isActive ? 2 : 1.75}
              aria-hidden="true"
              className="shrink-0"
            />
            {isActive && (
              <span className="ml-2 leading-none whitespace-nowrap">{tab.label}</span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
