import { useState } from 'react'
import { useStore, useEntries, useRates, useDeductions, last7Days, typeTotal, fmtDate, filterByDateRange, animalBreakdown, calcPaisa, exportCSV, downloadCSV, todayStr, deductionTotal, entryAmount, monthStr } from '../store'
import { Download, Filter, FileText, MessageCircle, CalendarDays } from 'lucide-react'
import { useT } from '../i18n'
import { Card, SectionTitle, Row, Btn } from '../components/ui'

const BAR_MORNING = '#f7b731'
const BAR_EVENING = '#7cc6ff'
const GRID = '#1a5a46'
const AXIS = '#8fb9a9'

function BarChart({ data }: { data: { day: string; Subah: number; Shaam: number }[] }) {
  const t = useT()
  const maxVal = Math.max(...data.map((d) => d.Subah + d.Shaam), 1)
  const barW = 16,
    gap = 6,
    chartW = data.length * (barW * 2 + gap) + 30,
    chartH = 140,
    yMax = Math.ceil(maxVal)
  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${chartW} ${chartH + 20}`}
        className="mx-auto block h-auto w-full max-w-[340px]"
        role="img"
        aria-label={`${t('home.morning')} vs ${t('home.evening')}`}
      >
        {[0, 0.5, 1].map((p, i) => {
          const val = Math.round(yMax * (1 - p)),
            y = 10 + p * (chartH - 10)
          return (
            <g key={i}>
              <line x1="24" y1={y} x2={chartW} y2={y} stroke={GRID} strokeWidth="0.7" />
              <text x="20" y={y + 3} textAnchor="end" fill={AXIS} fontSize="9">
                {val}
              </text>
            </g>
          )
        })}
        {data.map((d, i) => {
          const x = 28 + i * (barW * 2 + gap),
            subahH = (d.Subah / maxVal) * (chartH - 10),
            shaamH = (d.Shaam / maxVal) * (chartH - 10),
            baseY = chartH
          return (
            <g key={i}>
              <rect x={x} y={baseY - subahH} width={barW} height={subahH} fill={BAR_MORNING} rx="3" />
              <rect x={x + barW + 2} y={baseY - shaamH} width={barW} height={shaamH} fill={BAR_EVENING} rx="3" />
              <text x={x + barW} y={chartH + 14} textAnchor="middle" fill={AXIS} fontSize="9">
                {d.day}
              </text>
            </g>
          )
        })}
      </svg>
      <div className="mt-1 flex justify-center gap-4 text-xs">
        <span className="text-brand">■ {t('home.morning')}</span>
        <span className="text-cool">■ {t('home.evening')}</span>
      </div>
    </div>
  )
}

function PieChart({ gaay, bhains }: { gaay: number; bhains: number }) {
  const t = useT()
  const total = gaay + bhains || 1,
    gaayPct = (gaay / total) * 100,
    bhainsPct = (bhains / total) * 100,
    r = 55,
    cx = 60,
    cy = 60,
    circ = 2 * Math.PI * r
  return (
    <div className="flex items-center gap-4">
      <svg width="120" height="120" viewBox="0 0 120 120" role="img" aria-label={t('stats.pie')}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={BAR_MORNING} strokeWidth="18"
          strokeDasharray={`${(gaayPct / 100) * circ} ${circ}`} strokeDashoffset="0" transform={`rotate(-90 ${cx} ${cy})`} />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={BAR_EVENING} strokeWidth="18"
          strokeDasharray={`${(bhainsPct / 100) * circ} ${circ}`} strokeDashoffset={`${-(gaayPct / 100) * circ}`} transform={`rotate(-90 ${cx} ${cy})`} />
      </svg>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded bg-brand" />
          <span className="text-sm text-ink">
            {t('common.gaay')}: <b className="tabular-nums">{gaay.toFixed(1)}L</b> ({gaayPct.toFixed(0)}%)
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded bg-cool" />
          <span className="text-sm text-ink">
            {t('common.bhains')}: <b className="tabular-nums">{bhains.toFixed(1)}L</b> ({bhainsPct.toFixed(0)}%)
          </span>
        </div>
      </div>
    </div>
  )
}

export default function StatsTab() {
  const entries = useEntries()
  const rates = useRates()
  const currentUser = useStore((st) => st.currentUser)
  const users = useStore((st) => st.users)
  const cloudUser = useStore((st) => st.cloudUser)
  const t = useT()
  const [fromDate, setFromDate] = useState(todayStr().slice(0, 8) + '01')
  const [toDate, setToDate] = useState(todayStr())
  const deductions = useDeductions()

  if (entries.length === 0) {
    return (
      <Card className="text-center">
        <p className="py-6 text-sm text-ink-2">{t('stats.empty')}</p>
      </Card>
    )
  }

  const filtered = filterByDateRange(entries, fromDate, toDate)
  const week = last7Days()
  const weekData = week.map((d) => {
    const morning = entries.filter((e) => e.date === d && e.session === 'morning').reduce((s, e) => s + e.liters, 0)
    const evening = entries.filter((e) => e.date === d && e.session === 'evening').reduce((s, e) => s + e.liters, 0)
    return { day: fmtDate(d).slice(0, 5), Subah: morning, Shaam: evening }
  })
  const gaayTotal = typeTotal(filtered, 'gaay')
  const bhainsTotal = typeTotal(filtered, 'bhains')
  // Gaay aur bhains ka paisa alag-alag
  const gaayPaisa = calcPaisa(filtered.filter((e) => e.animalType === 'gaay'), rates)
  const bhainsPaisa = calcPaisa(filtered.filter((e) => e.animalType === 'bhains'), rates)
  const allLitres = gaayTotal + bhainsTotal
  const gaayShare = allLitres > 0 ? (gaayTotal / allLitres) * 100 : 0
  const bhainsShare = allLitres > 0 ? (bhainsTotal / allLitres) * 100 : 0
  const grandTotal = filtered.reduce((s, e) => s + e.liters, 0)
  const totalPaisa = calcPaisa(filtered, rates)
  // Deduction bhi chuni hui tareekh ke andar ka hi ginte hain
  const filteredDeductions = deductions.filter((d) => d.date >= fromDate && d.date <= toDate)
  const dedTotal = deductionTotal(filteredDeductions)
  const netPayable = totalPaisa - dedTotal
  const animals = animalBreakdown(filtered, rates)

  function handleExport() {
    const csv = exportCSV(filtered, rates)
    downloadCSV(csv, `doodh-tracker-${fromDate}-to-${toDate}.csv`)
  }

  const showMoney = rates.gaay > 0 || rates.bhains > 0

  const displayName = (currentUser && users[currentUser]?.username) || cloudUser?.name || currentUser || ''

  function esc(v: string): string {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }

  /** Is mahine / pichhle mahine ka range */
  function setMonth(offset: number) {
    const now = new Date()
    const d = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const lastDay = new Date(y, d.getMonth() + 1, 0).getDate()
    setFromDate(`${y}-${m}-01`)
    setToDate(`${y}-${m}-${String(offset === 0 ? now.getDate() : lastDay).padStart(2, '0')}`)
  }

  function handleWhatsApp() {
    const lines: string[] = []
    lines.push(t('pdf.title'))
    if (displayName) lines.push(displayName)
    lines.push(`${t('entry.date')}: ${fmtDate(fromDate)} — ${fmtDate(toDate)}`)
    lines.push('')
    lines.push(`${t('stats.totalMilk')}: ${grandTotal.toFixed(1)} L`)
    lines.push(`${t('stats.totalEntries')}: ${filtered.length}`)
    if (showMoney) lines.push(`${t('stats.totalMoney')}: ₹${totalPaisa.toFixed(0)}`)
    if (showMoney && dedTotal > 0) {
      lines.push(`${t('stats.deductions')}: -₹${dedTotal.toFixed(0)}`)
      lines.push(`${t('stats.netPayable')}: ₹${netPayable.toFixed(0)}`)
    }
    lines.push('')
    lines.push(`${t('common.gaay')}: ${gaayTotal.toFixed(1)} L${showMoney ? ` — ₹${gaayPaisa.toFixed(0)}` : ''}`)
    lines.push(`${t('common.bhains')}: ${bhainsTotal.toFixed(1)} L${showMoney ? ` — ₹${bhainsPaisa.toFixed(0)}` : ''}`)
    if (animals.length > 0) {
      lines.push('')
      animals.forEach((a) => {
        lines.push(`${a.name}: ${a.totalLiters.toFixed(1)} L (${a.entries})`)
      })
    }
    lines.push('')
    lines.push('— Doodh Tracker')
    window.open('https://wa.me/?text=' + encodeURIComponent(lines.join('\n')), '_blank')
  }

  function handlePDF() {
    const byDate = new Map<string, { m: number; e: number; l: number; p: number }>()
    filtered.forEach((x) => {
      const row = byDate.get(x.date) || { m: 0, e: 0, l: 0, p: 0 }
      if (x.session === 'morning') row.m += x.liters
      else row.e += x.liters
      row.l += x.liters
      // FAT wali entry ka paisa bhi sahi — pehle sirf litre x rate lagta tha,
      // jisse din ke row ka jod total se match nahi karta tha
      row.p += entryAmount(x, rates)
      byDate.set(x.date, row)
    })
    const dates = [...byDate.keys()].sort()

    const dayRows = dates.length
      ? dates
          .map((d) => {
            const r = byDate.get(d)!
            return `<tr><td>${fmtDate(d)}</td><td>${r.m.toFixed(1)}</td><td>${r.e.toFixed(1)}</td><td>${r.l.toFixed(1)}</td><td>${showMoney ? '₹' + r.p.toFixed(2) : '-'}</td></tr>`
          })
          .join('')
      : `<tr><td colspan="5" style="text-align:center">${esc(t('stats.noData'))}</td></tr>`

    const animalRows = animals.length
      ? `<h2>${esc(t('stats.animalWise'))}</h2>
  <table>
    <thead><tr><th>${esc(t('stats.animal') || 'Animal')}</th><th>${esc(t('stats.entriesWord'))}</th><th>${esc(t('pdf.total'))}</th>${showMoney ? `<th>${esc(t('pdf.money'))}</th>` : ''}</tr></thead>
    <tbody>${animals
      .map(
        (a) =>
          `<tr><td>${esc(a.name)}</td><td>${a.entries}</td><td>${a.totalLiters.toFixed(1)}</td>${showMoney ? `<td>₹${(a.totalAmount || 0).toFixed(2)}</td>` : ''}</tr>`,
      )
      .join('')}</tbody>
  </table>`
      : ''

    const html = `<!DOCTYPE html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t('pdf.title'))}</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;margin:16px;color:#111;font-size:13px}
  h1{font-size:18px;margin:0 0 2px}
  .sub{color:#555;font-size:12px;margin-bottom:12px}
  h2{font-size:14px;margin:16px 0 6px;border-bottom:1px solid #ccc;padding-bottom:3px}
  .box{display:inline-block;border:1px solid #ccc;border-radius:8px;padding:8px 12px;margin:0 6px 6px 0;min-width:110px}
  .lbl{color:#555;font-size:11px}
  .val{font-size:16px;font-weight:700}
  table{width:100%;border-collapse:collapse;margin-top:4px}
  th,td{border:1px solid #ccc;padding:5px 6px;text-align:left;font-size:12px}
  th{background:#f2f2f2}
  tfoot td{font-weight:700;background:#fafafa}
  .foot{margin-top:18px;color:#777;font-size:11px}
  @media print{body{margin:8mm}}
</style></head><body>
  <h1>${esc(t('pdf.title'))}</h1>
  <div class="sub">${esc(displayName)}<br>${fmtDate(fromDate)} — ${fmtDate(toDate)}</div>
  <div>
    <div class="box"><div class="lbl">${esc(t('stats.totalMilk'))}</div><div class="val">${grandTotal.toFixed(1)} L</div></div>
    <div class="box"><div class="lbl">${esc(t('stats.totalEntries'))}</div><div class="val">${filtered.length}</div></div>
    ${showMoney ? `<div class="box"><div class="lbl">${esc(t('stats.totalMoney'))}</div><div class="val">₹${totalPaisa.toFixed(2)}</div></div>` : ''}
    ${showMoney && dedTotal > 0 ? `<div class="box"><div class="lbl">${esc(t('stats.deductions'))}</div><div class="val">-₹${dedTotal.toFixed(2)}</div></div>` : ''}
    ${showMoney ? `<div class="box"><div class="lbl">${esc(t('stats.netPayable'))}</div><div class="val">₹${netPayable.toFixed(2)}</div></div>` : ''}
    ${showMoney ? `<div class="box"><div class="lbl">${esc(t('common.gaay'))} (${gaayTotal.toFixed(1)} L)</div><div class="val">₹${gaayPaisa.toFixed(2)}</div></div>` : ''}
    ${showMoney ? `<div class="box"><div class="lbl">${esc(t('common.bhains'))} (${bhainsTotal.toFixed(1)} L)</div><div class="val">₹${bhainsPaisa.toFixed(2)}</div></div>` : ''}
  </div>

  <h2>${esc(t('pdf.dayWise'))}</h2>
  <table>
    <thead><tr>
      <th>${esc(t('entry.date'))}</th>
      <th>${esc(t('home.morning'))}</th>
      <th>${esc(t('home.evening'))}</th>
      <th>${esc(t('pdf.total'))}</th>
      ${showMoney ? `<th>${esc(t('pdf.money'))}</th>` : ''}
    </tr></thead>
    <tbody>${dayRows}</tbody>
    <tfoot><tr>
      <td>${esc(t('pdf.total'))}</td>
      <td>${dates.reduce((a, d) => a + byDate.get(d)!.m, 0).toFixed(1)}</td>
      <td>${dates.reduce((a, d) => a + byDate.get(d)!.e, 0).toFixed(1)}</td>
      <td>${grandTotal.toFixed(1)}</td>
      ${showMoney ? `<td>₹${totalPaisa.toFixed(2)}</td>` : ''}
    </tr></tfoot>
  </table>

  ${
    dedTotal > 0
      ? `<h2>${esc(t('stats.deductions'))}</h2>
  <table>
    <thead><tr><th>${esc(t('entry.date'))}</th><th>${esc(t('set.dedKind'))}</th><th>${esc(t('set.dedNote'))}</th><th>${esc(t('pdf.money'))}</th></tr></thead>
    <tbody>
      ${filteredDeductions
        .map(
          (d) =>
            `<tr><td>${fmtDate(d.date)}</td><td>${esc(d.kind === 'advance' ? t('set.dedAdvance') : d.kind === 'aahar' ? t('set.dedAahar') : t('set.dedOther'))}</td><td>${esc(d.note || '-')}</td><td>₹${d.amount.toFixed(2)}</td></tr>`,
        )
        .join('')}
    </tbody>
    <tfoot><tr><td colspan="3">${esc(t('set.dedTotal'))}</td><td>₹${dedTotal.toFixed(2)}</td></tr></tfoot>
  </table>`
      : ''
  }

  ${animalRows}

  <div class="foot">
    ${esc(t('pdf.madeOn'))}: ${fmtDate(todayStr())} ${new Date().toLocaleTimeString()} · Doodh Tracker
  </div>
</body></html>`

    const w = window.open('', '_blank')
    if (!w) {
      alert(t('pdf.popup'))
      return
    }
    w.document.write(html)
    w.document.close()
    w.focus()
    setTimeout(() => {
      try {
        w.print()
      } catch {
        /* user can press print manually */
      }
    }, 500)
  }

  return (
    <div className="space-y-4">
      {/* Date range */}
      <Card>
        <div className="mb-2 flex items-center gap-2">
          <Filter size={16} className="text-ink-2" />
          <h2 className="text-sm font-extrabold text-ink">{t('stats.dateFilter')}</h2>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-ink-2">{t('stats.from')}</span>
            <input type="date" value={fromDate} max={toDate} onChange={(e) => setFromDate(e.target.value)} className="ctl" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-ink-2">{t('stats.to')}</span>
            <input type="date" value={toDate} min={fromDate} max={todayStr()} onChange={(e) => setToDate(e.target.value)} className="ctl" />
          </label>
        </div>
        <div className="mt-2 flex gap-2">
          <button onClick={() => setMonth(0)} className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-line-2 bg-card-2 text-xs font-bold text-ink-2">
            <CalendarDays size={14} /> {t('stats.thisMonth')}
          </button>
          <button onClick={() => setMonth(-1)} className="flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-line-2 bg-card-2 text-xs font-bold text-ink-2">
            <CalendarDays size={14} /> {t('stats.lastMonth')}
          </button>
        </div>
        {fromDate > toDate && (
          <p className="mt-2 rounded-xl bg-bad-soft px-3 py-2 text-xs font-semibold text-bad">
            {t('stats.badRange')}
          </p>
        )}
      </Card>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-2">
        <div className="card p-3 text-center">
          <p className="text-xs text-ink-2">{t('stats.totalMilk')}</p>
          <p className="text-2xl font-extrabold tabular-nums text-brand">{grandTotal.toFixed(1)} L</p>
        </div>
        <div className="card p-3 text-center">
          <p className="text-xs text-ink-2">{t('stats.totalEntries')}</p>
          <p className="text-2xl font-extrabold tabular-nums text-ink">{filtered.length}</p>
        </div>
      </div>

      {showMoney && (
        <Card className="text-center">
          <p className="text-xs text-ink-2">
            {t('stats.totalMoney')} · {fmtDate(fromDate)} – {fmtDate(toDate)}
          </p>
          <p className="text-2xl font-extrabold tabular-nums text-good">₹{totalPaisa.toFixed(2)}</p>
        </Card>
      )}

      {showMoney && (
        <div className="grid grid-cols-2 gap-2">
          <div className="card-2 p-3 text-center">
            <p className="text-xs text-ink-2">{t('stats.deductions')}</p>
            <p className="text-xl font-extrabold tabular-nums text-brand">₹{dedTotal.toFixed(0)}</p>
          </div>
          <div className="card-2 p-3 text-center">
            <p className="text-xs text-ink-2">{t('stats.netPayable')}</p>
            <p className={`text-xl font-extrabold tabular-nums ${netPayable < 0 ? 'text-bad' : 'text-good'}`}>₹{netPayable.toFixed(0)}</p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2">
        <Btn onClick={handlePDF}>
          <FileText size={19} /> {t('pdf.btn')}
        </Btn>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={handleWhatsApp} className="btn btn-secondary">
            <MessageCircle size={18} /> WhatsApp
          </button>
          <button onClick={handleExport} className="btn btn-secondary">
            <Download size={18} /> CSV
          </button>
        </div>
        <p className="text-center text-xs text-ink-3">{t('pdf.printHint')}</p>
      </div>

      <Card>
        <h2 className="mb-3 text-sm font-extrabold text-ink">{t('stats.byAnimal')}</h2>
        <div className="grid grid-cols-2 gap-2">
          <div className="card-2 p-3 text-center">
            <p className="text-xs font-bold text-ink-2">{t('common.gaay')}</p>
            <p className="text-xl font-extrabold tabular-nums text-brand">{gaayTotal.toFixed(1)} L</p>
            {showMoney && <p className="text-sm font-extrabold tabular-nums text-good">₹{gaayPaisa.toFixed(2)}</p>}
            <p className="mt-0.5 text-xs text-ink-3">{gaayShare.toFixed(0)}%</p>
          </div>
          <div className="card-2 p-3 text-center">
            <p className="text-xs font-bold text-ink-2">{t('common.bhains')}</p>
            <p className="text-xl font-extrabold tabular-nums text-cool">{bhainsTotal.toFixed(1)} L</p>
            {showMoney && <p className="text-sm font-extrabold tabular-nums text-good">₹{bhainsPaisa.toFixed(2)}</p>}
            <p className="mt-0.5 text-xs text-ink-3">{bhainsShare.toFixed(0)}%</p>
          </div>
        </div>
        {showMoney && (
          <p className="mt-2 text-center text-xs text-ink-3">
            {t('stats.bothTotal')}: ₹{(gaayPaisa + bhainsPaisa).toFixed(2)}
          </p>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-sm font-extrabold text-ink">{t('stats.weekChart')}</h2>
        <BarChart data={weekData} />
      </Card>

      <Card>
        <h2 className="mb-3 text-sm font-extrabold text-ink">{t('stats.pie')}</h2>
        <PieChart gaay={gaayTotal} bhains={bhainsTotal} />
      </Card>

      <div>
        <SectionTitle>{t('stats.animalWise')}</SectionTitle>
        {animals.length === 0 ? (
          <p className="py-3 text-center text-sm text-ink-2">{t('stats.noData')}</p>
        ) : (
          <div className="space-y-2">
            {animals.map((a, i) => (
              <Row
                key={i}
                icon={a.type === 'gaay' ? '🐄' : '🐃'}
                title={a.name}
                sub={`${a.entries} ${a.entries === 1 ? t('home.entryWord') : t('home.entriesWord')}`}
                value={`${a.totalLiters.toFixed(1)} L`}
                subValue={
                  rates.gaay > 0 || rates.bhains > 0 || (rates.gaayFat || 0) > 0 || (rates.bhainsFat || 0) > 0
                    ? `₹${(a.totalAmount || 0).toFixed(0)}`
                    : undefined
                }
                valueTone="good"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
