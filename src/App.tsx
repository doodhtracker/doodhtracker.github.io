import { useEffect, useRef } from 'react'
import { Home, Plus, BarChart3, Settings, Menu } from 'lucide-react'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import Login from './components/Login'
import HomeTab from './tabs/HomeTab'
import EntryTab from './tabs/EntryTab'
import StatsTab from './tabs/StatsTab'
import SettingsTab from './tabs/SettingsTab'
import GuideTab from './tabs/GuideTab'
import ReviewTab from './tabs/ReviewTab'
import MoreTab from './tabs/MoreTab'
import { useStore, useReminders, startReminders } from './store'
import { watchAuth, isCloudAvailable } from './cloud'

// Platform guideline: bottom nav me 3–5 destinations. 5 se zyada nahi.
const TABS = [
  { id: 'home' as const, label: 'Home', icon: Home },
  { id: 'entry' as const, label: 'Entry', icon: Plus },
  { id: 'stats' as const, label: 'Stats', icon: BarChart3 },
  { id: 'settings' as const, label: 'Settings', icon: Settings },
  { id: 'more' as const, label: 'More', icon: Menu },
]

export default function App() {
  const currentUser = useStore((s) => s.currentUser)
  const activeTab = useStore((s) => s.activeTab)
  const setActiveTab = useStore((s) => s.setActiveTab)
  const lang = useStore((s) => s.lang)
  const reminders = useReminders()
  const mainRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [activeTab])

  // Reminder app khulte hi dobara shuru ho — pehle sirf Settings me Save
  // dabane par chalta tha, reload ke baad chup-chaap band ho jata tha
  useEffect(() => {
    if (!currentUser) return
    startReminders(reminders)
  }, [reminders, currentUser])

  // Screen reader / browser ko batao page kis bhasha mein hai
  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'hi'
  }, [lang])

  useEffect(() => {
    if (!isCloudAvailable()) return
    return watchAuth((u) => {
      if (!u) useStore.getState().setCloudUser(null)
    })
  }, [])

  if (!currentUser) return <Login />

  // Guide aur Review "More" ke andar rehte hain — nav me More hi highlight hoga
  const navActive: string = activeTab === 'guide' || activeTab === 'review' ? 'more' : activeTab

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-surface text-ink font-sans selection:bg-brand/30">
      <div className="shrink-0">
        <Header />
      </div>

      <nav className="hidden shrink-0 border-b border-line bg-surface md:block">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-1 px-6 py-2">
          {TABS.map((tab) => {
            const Icon = tab.icon
            const isActive = navActive === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[44px] items-center gap-2 rounded-xl px-3 text-sm font-bold transition-colors ${
                  isActive ? 'bg-brand text-brand-ink' : 'text-ink-2 hover:bg-card-2 hover:text-ink'
                }`}
              >
                <Icon size={17} strokeWidth={isActive ? 2.5 : 2} />
                {tab.label}
              </button>
            )
          })}
        </div>
      </nav>

      <main ref={mainRef} className="flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto w-full max-w-md px-4 py-4 md:max-w-3xl md:px-6 md:py-6">
          {activeTab === 'home' && <HomeTab />}
          {activeTab === 'entry' && <EntryTab />}
          {activeTab === 'stats' && <StatsTab />}
          {activeTab === 'settings' && <SettingsTab />}
          {activeTab === 'guide' && <GuideTab />}
          {activeTab === 'review' && <ReviewTab />}
          {activeTab === 'more' && <MoreTab />}
        </div>
      </main>

      <div className="shrink-0 md:hidden">
        <BottomNav active={navActive} />
      </div>
    </div>
  )
}
