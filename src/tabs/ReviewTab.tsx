import { useState } from 'react'
import { useStore, useReviews } from '../store'
import { Star, Send, Trash2, MessageSquare, Lightbulb, Share2, Check } from 'lucide-react'
import { useT } from '../i18n'

function fmtWhen(ts: number): string {
  const d = new Date(ts)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const hh = String(d.getHours()).padStart(2, '0')
  const mi = String(d.getMinutes()).padStart(2, '0')
  return `${dd}/${mm}/${d.getFullYear()} · ${hh}:${mi}`
}

/** Clipboard — naya API na chale to purana tarika */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    /* neeche purana tarika */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.top = '-1000px'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export default function ReviewTab() {
  const reviews = useReviews()
  const addReview = useStore((s) => s.addReview)
  const removeReview = useStore((s) => s.removeReview)
  const t = useT()

  const [name, setName] = useState('')
  const [rating, setRating] = useState(0)
  const [problem, setProblem] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const inputCls =
    'ctl'

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!problem.trim() && !suggestion.trim()) {
      setError(t('rev.errEmpty'))
      return
    }
    addReview({
      name: name.trim() || t('rev.anon'),
      rating,
      problem: problem.trim(),
      suggestion: suggestion.trim(),
    })
    setName('')
    setRating(0)
    setProblem('')
    setSuggestion('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const [copied, setCopied] = useState(false)

  function reviewsAsText(): string {
    const lines: string[] = []
    lines.push('Doodh Tracker — Review')
    lines.push('')
    if (reviews.length === 0) {
      lines.push(t('rev.noneWritten'))
    } else {
      reviews.forEach((r, i) => {
        lines.push(`${i + 1}. ${r.name} — ${r.rating > 0 ? r.rating + '/5' : t('rev.noRating')}`)
        if (r.problem) lines.push(`   ${t('rev.lblProblem')}: ${r.problem}`)
        if (r.suggestion) lines.push(`   ${t('rev.lblSuggestion')}: ${r.suggestion}`)
        lines.push(`   (${fmtWhen(r.createdAt)})`)
        lines.push('')
      })
    }
    return lines.join('\n')
  }

  // Phone ka apna share sheet — WhatsApp, email, jo bhi app ho.
  // Koi email address code me nahi.
  async function shareReviews() {
    const text = reviewsAsText()
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Doodh Tracker — Review', text })
        return
      }
    } catch {
      // user ne share cancel kiya — neeche copy nahi karna
      return
    }
    if (await copyText(text)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <div className="flex items-center gap-2 mb-1">
          <MessageSquare className="text-brand" size={18} />
          <h3 className="text-ink font-bold text-sm">{t('rev.title')}</h3>
        </div>
        <p className="text-ink-2 text-xs mb-3">{t('rev.sub')}</p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-ink-2 text-xs font-semibold block mb-1">{t('rev.name')}</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('rev.namePh')} className={inputCls} />
          </div>

          <div>
            <label className="text-ink-2 text-xs font-semibold block mb-1">{t('rev.rating')}</label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(rating === n ? 0 : n)} className="p-0.5" title={`${n}/5`}>
                  <Star size={26} className={n <= rating ? 'text-brand' : 'text-ink-2'} fill={n <= rating ? 'currentColor' : 'none'} />
                </button>
              ))}
              {rating > 0 && <span className="text-brand text-xs font-semibold ml-1">{rating}/5</span>}
            </div>
          </div>

          <div>
            <label className="text-ink-2 text-xs font-semibold block mb-1">{t('rev.problem')}</label>
            <textarea value={problem} onChange={(e) => setProblem(e.target.value)} rows={3} placeholder={t('rev.problemPh')} className={`${inputCls} resize-none`} />
          </div>

          <div>
            <label className="text-ink-2 text-xs font-semibold block mb-1">{t('rev.suggestion')}</label>
            <textarea value={suggestion} onChange={(e) => setSuggestion(e.target.value)} rows={3} placeholder={t('rev.suggestionPh')} className={`${inputCls} resize-none`} />
          </div>

          {error && <p className="text-bad text-xs text-center">{error}</p>}

          <button type="submit" className="w-full bg-brand hover:brightness-105 text-brand-ink font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
            <Send size={18} /> {saved ? `✅ ${t('rev.saved')}` : t('rev.submit')}
          </button>
        </form>
      </div>

      <div className="card p-4">
        <div className="flex items-center gap-2 mb-2">
          <Share2 className="text-brand" size={18} />
          <h3 className="text-ink font-bold text-sm">{t('rev.shareTitle')}</h3>
        </div>
        <p className="text-ink-2 text-xs mb-3">{t('rev.shareSub')}</p>
        <button onClick={shareReviews} disabled={reviews.length === 0} className="btn btn-secondary">
          {copied ? <Check size={18} /> : <Share2 size={18} />}
          {copied ? t('rev.copied') : `${t('rev.shareBtn')} (${reviews.length})`}
        </button>
      </div>

      <div>
        <h3 className="text-ink-2 text-xs font-semibold uppercase mb-2">{t('rev.thisDevice')} ({reviews.length})</h3>
        {reviews.length === 0 ? (
          <div className="card p-5 text-center">
            <Lightbulb className="text-ink-2 mx-auto mb-2" size={22} />
            <p className="text-ink-2 text-sm">{t('rev.empty')}</p>
          </div>
        ) : (
          <div className="space-y-2">
            {reviews.map((r) => (
              <div key={r.id} className="card-2 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-ink text-sm font-semibold truncate">{r.name}</p>
                    <p className="text-ink-2 text-sm">{fmtWhen(r.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {r.rating > 0 && (
                      <span className="flex items-center gap-0.5 text-brand text-xs font-bold">
                        {r.rating}
                        <Star size={12} fill="currentColor" />
                      </span>
                    )}
                    <button onClick={() => removeReview(r.id)} aria-label="Delete" className="-my-1 rounded-lg p-1.5 text-bad transition-colors hover:bg-red-900/40 hover:brightness-110" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                {r.problem && (
                  <p className="text-ink-2 text-xs mt-2">
                    <span className="text-ink-2 font-semibold">{t('rev.lblProblem')}: </span>
                    {r.problem}
                  </p>
                )}
                {r.suggestion && (
                  <p className="text-ink-2 text-xs mt-1">
                    <span className="text-ink-2 font-semibold">{t('rev.lblSuggestion')}: </span>
                    {r.suggestion}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
