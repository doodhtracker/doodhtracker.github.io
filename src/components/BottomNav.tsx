import { Home, Plus, BarChart3, Settings, Menu } from 'lucide-react'
import { useStore } from '../store'
import { useT } from '../i18n'

// 5 destinations — Material / HIG ki had ke andar.
// Har item 56px se lamba, label hamesha dikhta hai.
export default function BottomNav({ active }: { active: string }) {
  const setActiveTab = useStore((s) => s.setActiveTab)
  const t = useT()

  const tabs = [
    { id: 'home', key: 'nav.home', icon: Home },
    { id: 'entry', key: 'nav.entry', icon: Plus },
    { id: 'stats', key: 'nav.stats', icon: BarChart3 },
    { id: 'settings', key: 'nav.settings', icon: Settings },
    { id: 'more', key: 'nav.more', icon: Menu },
  ]

  return (
    <nav className="w-full border-t border-line bg-surface/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = active === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as never)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-[60px] flex-1 basis-0 flex-col items-center justify-center gap-1 px-0.5 pt-2 pb-1.5 transition-colors active:bg-card ${
                isActive ? 'text-brand' : 'text-ink-3'
              }`}
            >
              {isActive && <span className="absolute inset-x-4 top-0 h-[3px] rounded-full bg-brand" />}
              <Icon size={21} strokeWidth={isActive ? 2.5 : 2} />
              <span className="w-full truncate text-center text-[11px] font-bold leading-none">{t(tab.key)}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
