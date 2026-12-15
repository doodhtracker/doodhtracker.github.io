import { useStore, useEntries, useRates, todayStr, dayTotal, sessionTotal, fmtDate, fmtMonth, monthStr, monthTotal, monthPaisa, last7Days, entryAmount } from '../store'
import { Sunrise, Sunset, Plus, TrendingUp, Trash2, Wallet, Pencil, CalendarDays, ChevronRight, Flag } from 'lucide-react'
import { useT } from '../i18n'
import { Card, SectionTitle, Row, Btn, EmptyState } from '../components/ui'

export default function HomeTab() {
  const entries = useEntries()
  const rates = useRates()
  const setActiveTab = useStore((s) => s.setActiveTab)
  const removeEntry = useStore((s) => s.removeEntry)
  const openDay = useStore((s) => s.openDay)
  const t = useT()

  const today = todayStr()
  const tTotal = dayTotal(entries, today)
  const morning = sessionTotal(entries, today, 'morning')
  const evening = sessionTotal(entries, today, 'evening')
  const week = last7Days()
  const weekTotal = week.reduce((s, d) => s + dayTotal(entries, d), 0)
  const todayEntries = entries.filter((e) => e.date === today)
  // Aaj ke rupaye
  const todayPaisa = todayEntries.reduce((sum, e) => sum + entryAmount(e, rates), 0)
  const mStr = monthStr()
  const mTotal = monthTotal(entries, mStr)
  const mPaisa = monthPaisa(entries, mStr, rates)
  const hasRate = rates.gaay > 0 || rates.bhains > 0

  // Pichhle dinon ka hisaab — jin dinon ki entry hai, naye se purane
  const pastDays = [...new Set(entries.map((e) => e.date))]
    .filter((d) => d < today)
    .sort()
    .reverse()
    .slice(0, 7)
    .map((d) => {
      const dayEntries = entries.filter((e) => e.date === d)
      const liters = dayTotal(entries, d)
      const paisa = dayEntries.reduce((sum, e) => sum + entryAmount(e, rates), 0)
      return { date: d, liters, paisa, count: dayEntries.length }
    })

  // Har mahine ka hisaab — kis mahine me kis din se shuru kiya
  const months = [...new Set(entries.map((e) => e.date.slice(0, 7)))]
    .sort()
    .reverse()
    .map((m) => {
      const monthEntries = entries.filter((e) => e.date.startsWith(m))
      const dates = [...new Set(monthEntries.map((e) => e.date))].sort()
      const liters = monthEntries.reduce((sum, e) => sum + e.liters, 0)
      const paisa = monthEntries.reduce((sum, e) => sum + entryAmount(e, rates), 0)
      return { month: m, firstDate: dates[0], liters, paisa, days: dates.length }
    })

  return (
    <div className="space-y-4">
      {/* Aaj ka doodh — hero */}
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-ink-3">{t('home.today')}</p>
            <p className="text-base font-bold text-ink-2">{fmtDate(today)}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-extrabold tabular-nums text-brand">
              {tTotal.toFixed(1)}
              <span className="ml-1 text-base font-bold text-ink-2">L</span>
            </p>
            <p className="text-xs text-ink-3">{t('home.litreToday')}</p>
            {(rates.gaay > 0 || rates.bhains > 0) && (
              <p className="mt-1 text-lg font-extrabold tabular-nums text-good">₹{todayPaisa.toFixed(2)}</p>
            )}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="card-2 flex items-center gap-2 p-3">
            <Sunrise size={18} className="text-brand" />
            <div>
              <p className="text-xs font-semibold text-ink-2">{t('home.morning')}</p>
              <p className="text-base font-extrabold tabular-nums text-ink">{morning.toFixed(1)} L</p>
            </div>
          </div>
          <div className="card-2 flex items-center gap-2 p-3">
            <Sunset size={18} className="text-cool" />
            <div>
              <p className="text-xs font-semibold text-ink-2">{t('home.evening')}</p>
              <p className="text-base font-extrabold tabular-nums text-ink">{evening.toFixed(1)} L</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Is mahine ka hisaab */}
      <Card>
        <div className="mb-3 flex items-center gap-2">
          <Wallet size={18} className="text-brand" />
          <h2 className="text-base font-extrabold text-ink">
            {fmtMonth(mStr)} {t('home.monthSuffix')}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="card-2 p-3 text-center">
            <p className="text-xs text-ink-2">{t('home.totalMilk')}</p>
            <p className="text-xl font-extrabold tabular-nums text-ink">{mTotal.toFixed(1)} L</p>
          </div>
          <div className="card-2 p-3 text-center">
            <p className="text-xs text-ink-2">{t('home.totalMoney')}</p>
            <p className="text-xl font-extrabold tabular-nums text-good">₹{mPaisa.toFixed(0)}</p>
          </div>
        </div>
        {hasRate ? (
          <p className="mt-2 text-center text-xs text-ink-3">
            {t('home.rate')}: ₹{rates.gaay}/L · ₹{rates.bhains}/L
          </p>
        ) : (
          <button onClick={() => setActiveTab('settings')} className="mt-2 w-full text-center text-xs font-bold text-brand underline">
            {t('home.setRateFirst')}
          </button>
        )}
      </Card>

      {/* Pichhle 7 din */}
      <div className="card flex items-center gap-3 p-3">
        <div className="rounded-xl bg-card-2 p-2">
          <TrendingUp size={18} className="text-good" />
        </div>
        <div>
          <p className="text-xs text-ink-2">{t('home.last7')}</p>
          <p className="text-base font-extrabold tabular-nums text-ink">
            {weekTotal.toFixed(1)} {t('home.litreTotal')}
          </p>
        </div>
      </div>

      <Btn onClick={() => setActiveTab('entry')}>
        <Plus size={20} /> {t('home.newEntry')}
      </Btn>

      <div>
        <SectionTitle>{t('home.todayEntries')}</SectionTitle>
        {todayEntries.length === 0 ? (
          <EmptyState icon={<Sunrise size={26} />} title={t('home.noEntryToday')} hint={t('home.goEntryFirst')} />
        ) : (
          <div className="space-y-2">
            {todayEntries.map((e) => (
              <Row
                key={e.id}
                icon={e.session === 'morning' ? <Sunrise size={18} className="text-brand" /> : <Sunset size={18} className="text-cool" />}
                title={`${e.animalType === 'gaay' ? t('common.gaay') : t('common.bhains')}${e.animalName ? ' · ' + e.animalName : ''}`}
                sub={e.session === 'morning' ? t('home.morning') : t('home.evening')}
                value={`${e.liters.toFixed(1)} L`}
                subValue={hasRate || (e.fat || 0) > 0 ? `₹${entryAmount(e, rates).toFixed(0)}` : undefined}
                actions={
                  <>
                    <button
                      onClick={() => openDay(today, e.id)}
                      aria-label={t('entry.edit')}
                      className="icon-btn text-brand"
                    >
                      <Pencil size={17} />
                    </button>
                    <button
                      onClick={() => removeEntry(e.id)}
                      aria-label={t('entry.delete')}
                      className="icon-btn text-bad"
                    >
                      <Trash2 size={17} />
                    </button>
                  </>
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Pichhle dinon ka hisaab — tap karke us din ki entry sudhaarein */}
      <div>
        <SectionTitle>{t('home.pastDays')}</SectionTitle>
        {pastDays.length === 0 ? (
          <p className="px-1 py-3 text-center text-sm text-ink-3">{t('home.noPastDays')}</p>
        ) : (
          <div className="space-y-2">
            {pastDays.map((d) => (
              <button
                key={d.date}
                onClick={() => openDay(d.date)}
                className="card-2 flex w-full items-center gap-3 p-3 text-left active:bg-line"
              >
                <CalendarDays size={18} className="shrink-0 text-ink-3" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink">{fmtDate(d.date)}</p>
                  <p className="text-xs text-ink-2">
                    {d.count} {d.count === 1 ? t('home.entryWord') : t('home.entriesWord')}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-extrabold tabular-nums text-brand">{d.liters.toFixed(1)} L</p>
                  {hasRate ? <p className="text-xs tabular-nums text-good">₹{d.paisa.toFixed(0)}</p> : null}
                </div>
                <ChevronRight size={16} className="shrink-0 text-ink-3" />
              </button>
            ))}
          </div>
        )}
        <p className="mt-2 px-1 text-xs text-ink-3">{t('home.pastDaysHint')}</p>
      </div>

      {/* Har mahina — kis mahine me kis din se shuru kiya */}
      {months.length > 0 && (
        <div>
          <SectionTitle>{t('home.months')}</SectionTitle>
          <div className="space-y-2">
            {months.map((m) => (
              <button
                key={m.month}
                onClick={() => openDay(m.firstDate)}
                className="card flex w-full items-center gap-3 p-3 text-left active:bg-card-2"
              >
                <div className="shrink-0 rounded-xl bg-card-2 p-2">
                  <Flag size={16} className="text-brand" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-ink">{fmtMonth(m.month)}</p>
                  <p className="text-xs text-ink-2">
                    {t('home.startedLabel')} {fmtDate(m.firstDate)}
                  </p>
                  <p className="text-xs text-ink-3">
                    {m.days} {m.days === 1 ? t('home.dayWord') : t('home.dayWords')}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-extrabold tabular-nums text-brand">{m.liters.toFixed(1)} L</p>
                  {hasRate ? <p className="text-xs tabular-nums text-good">₹{m.paisa.toFixed(0)}</p> : null}
                </div>
                <ChevronRight size={16} className="shrink-0 text-ink-3" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
