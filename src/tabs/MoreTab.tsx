import { BookOpen, MessageSquare, LogOut, ChevronRight, ShieldCheck } from 'lucide-react'
import { useStore, useEntries } from '../store'
import { useT } from '../i18n'

export default function MoreTab() {
  const currentUser = useStore((s) => s.currentUser)
  const cloudUser = useStore((s) => s.cloudUser)
  const users = useStore((s) => s.users)
  const logout = useStore((s) => s.logout)
  const setActiveTab = useStore((s) => s.setActiveTab)
  const entries = useEntries()
  const t = useT()

  const displayName = (currentUser && users[currentUser]?.username) || cloudUser?.name || currentUser || ''
  const initial = displayName.trim().charAt(0).toUpperCase() || '?'

  return (
    <div className="space-y-4">
      <div className="card flex items-center gap-3 p-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line-2 bg-card-2 text-xl font-extrabold text-brand">
          {initial}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold text-ink">{displayName}</p>
          <p className="text-sm text-ink-2">
            {entries.length} {t('more.entries')}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <button onClick={() => setActiveTab('guide')} className="card flex w-full items-center gap-3 p-4 text-left active:bg-card-2">
          <BookOpen size={20} className="shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink">{t('more.guide')}</p>
            <p className="truncate text-xs text-ink-2">{t('more.guideSub')}</p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-ink-3" />
        </button>

        <button onClick={() => setActiveTab('review')} className="card flex w-full items-center gap-3 p-4 text-left active:bg-card-2">
          <MessageSquare size={20} className="shrink-0 text-brand" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink">{t('more.review')}</p>
            <p className="truncate text-xs text-ink-2">{t('more.reviewSub')}</p>
          </div>
          <ChevronRight size={18} className="shrink-0 text-ink-3" />
        </button>
      </div>

      <div className="card flex items-start gap-3 p-4">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-ink-3" />
        <p className="text-xs leading-relaxed text-ink-2">{t('more.dataNote')}</p>
      </div>

      <button onClick={logout} className="btn btn-danger">
        <LogOut size={18} /> {t('set.logout')}
      </button>

      <p className="pb-2 text-center text-xs text-ink-3">Doodh Tracker · v1.0</p>
    </div>
  )
}
