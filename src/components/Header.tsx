import { Cloud, CloudOff, RefreshCw } from 'lucide-react'
import { useStore } from '../store'
import FarmerLogo from './FarmerLogo'
import { LANGS, useT } from '../i18n'

export default function Header() {
  const currentUser = useStore((s) => s.currentUser)
  const cloudUser = useStore((s) => s.cloudUser)
  const cloudStatus = useStore((s) => s.cloudStatus)
  const lang = useStore((s) => s.lang)
  const setLang = useStore((s) => s.setLang)
  const setActiveTab = useStore((s) => s.setActiveTab)
  const t = useT()

  const name = cloudUser ? cloudUser.name : currentUser || ''
  const initial = name.trim().charAt(0).toUpperCase() || '?'

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center gap-2 px-3 py-2 md:max-w-3xl md:px-6 md:py-2.5">
        <FarmerLogo size={32} />
        <h1 className="hidden text-base font-extrabold tracking-tight text-ink sm:block">Doodh Tracker</h1>

        <div className="ml-auto flex items-center gap-1.5">
          {/* Bhasha — segmented, 40px tap height */}
          <div className="flex items-center rounded-xl border border-line bg-card p-0.5" role="group" aria-label={t('header.language')}>
            {LANGS.map((l) => (
              <button
                key={l.id}
                onClick={() => setLang(l.id)}
                aria-pressed={lang === l.id}
                className={`min-w-[36px] rounded-lg px-1.5 py-2 text-[12px] font-bold leading-none transition-colors ${
                  lang === l.id ? 'bg-brand text-brand-ink' : 'text-ink-2'
                }`}
                title={l.label}
              >
                {l.short}
              </button>
            ))}
          </div>

          {cloudUser ? (
            <span title={cloudUser.name} className="hidden sm:inline">
              {cloudStatus === 'syncing' ? (
                <RefreshCw size={14} className="animate-spin text-brand" />
              ) : cloudStatus === 'error' ? (
                <CloudOff size={14} className="text-bad" />
              ) : (
                <Cloud size={14} className="text-good" />
              )}
            </span>
          ) : null}

          {/* Avatar — account / more screen kholta hai */}
          <button
            onClick={() => setActiveTab('more')}
            aria-label={t('nav.more')}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line-2 bg-card-2 text-sm font-extrabold text-ink"
          >
            {initial}
          </button>
        </div>
      </div>
    </header>
  )
}
