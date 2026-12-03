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
      className="fixed left-1/2 -translate-x-1/2 bottom-[calc(16px+env(safe-area-inset-bottom))] z-40 flex items-center gap-1 p-1.5 bg-white/90 dark:bg-[#181B22]/90 backdrop-blur-xl border border-[#E5E7EB] dark:border-white/10 rounded-full shadow-floating max-w-[94vw]"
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
            className={`relative flex items-center justify-center h-11 rounded-full text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer active:scale-[0.97] select-none ${
              isActive
                ? 'px-4 bg-[#202124] dark:bg-[#E8EAED] text-white dark:text-[#111317] font-semibold'
                : 'w-11 text-[#5F6368] dark:text-[#9AA0A6] hover:text-[#202124] dark:hover:text-[#E8EAED] hover:bg-[#F8F9FA] dark:hover:bg-[#222630]'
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
