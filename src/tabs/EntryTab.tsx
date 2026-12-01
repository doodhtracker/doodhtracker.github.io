import { useEffect, useRef, useState } from 'react'
import { useStore, useEntries, useRates, todayStr, fmtDate, entryAmount } from '../store'
import { Check, Trash2, Sunrise, Sunset, Pencil, X, AlertTriangle, IndianRupee } from 'lucide-react'
import type { AnimalType, MilkEntry } from '../types'
import { useT } from '../i18n'
import { Card, Field, TextInput, Segmented, Btn, SectionTitle, Row, EmptyState } from '../components/ui'

export default function EntryTab() {
  const addEntry = useStore((s) => s.addEntry)
  const removeEntry = useStore((s) => s.removeEntry)
  const editEntry = useStore((s) => s.editEntry)
  const entries = useEntries()
  const rates = useRates()
  const t = useT()

  // Home / pichhle dinon wali list se aaye ho to us tareekh par kholo
  const jumpDate = useStore((s) => s.jumpDate)
  const jumpEditId = useStore((s) => s.jumpEditId)
  const clearJump = useStore((s) => s.clearJump)

  const [date, setDate] = useState(todayStr())
  const [session, setSession] = useState<'morning' | 'evening'>('morning')
  const [animalType, setAnimalType] = useState<AnimalType>('gaay')
  const [animalName, setAnimalName] = useState('')
  const [liters, setLiters] = useState('')
  const [note, setNote] = useState('')
  const [fat, setFat] = useState('')
  const [saved, setSaved] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  // Do baar dabane se do entry na bane
  const busy = useRef(false)
  const topRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!jumpDate) return
    setDate(jumpDate)
    if (jumpEditId != null) {
      const target = entries.find((x) => x.id === jumpEditId)
      if (target) startEdit(target)
    }
    clearJump()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpDate, jumpEditId])

  const knownAnimals = [...new Set(entries.map((e) => e.animalName).filter(Boolean))] as string[]

  function resetFields() {
    setLiters('')
    setNote('')
    setAnimalName('')
    setFat('')
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const litersNum = parseFloat(liters)
    if (!liters || isNaN(litersNum) || litersNum <= 0) return
    if (busy.current) return
    busy.current = true
    setTimeout(() => {
      busy.current = false
    }, 900)

    const payload = {
      date,
      animalType,
      animalName: animalName || undefined,
      session,
      liters: litersNum,
      note: note || undefined,
      fat: parseFloat(fat) > 0 ? parseFloat(fat) : undefined,
    }

    if (editingId !== null) {
      editEntry(editingId, payload)
      setEditingId(null)
    } else {
      addEntry(payload)
    }
    resetFields()
    setSaved(true)
    setTimeout(() => setSaved(false), 1600)
  }

  function startEdit(e: MilkEntry) {
    setEditingId(e.id)
    setDate(e.date)
    setSession(e.session)
    setAnimalType(e.animalType)
    setAnimalName(e.animalName || '')
    setLiters(String(e.liters))
    setNote(e.note || '')
    setFat(e.fat ? String(e.fat) : '')
    // App andar <main> me scroll hota hai — window.scrollTo kaam nahi karta
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function cancelEdit() {
    setEditingId(null)
    resetFields()
  }

  const litersNum = parseFloat(liters)
  const tooMuch = !isNaN(litersNum) && litersNum > 20

  const dayEntries = entries
    .filter((e) => e.date === date)
    .sort((a, b) => (a.session === b.session ? a.id - b.id : a.session === 'morning' ? -1 : 1))

  const currentRate = animalType === 'gaay' ? rates.gaay : rates.bhains
  const fatRate = (animalType === 'gaay' ? rates.gaayFat : rates.bhainsFat) || 0
  const fatNum = parseFloat(fat)
  const useFat = !isNaN(fatNum) && fatNum > 0 && fatRate > 0
  const paisaPreview = liters ? (useFat ? (parseFloat(liters) * fatNum * fatRate) / 100 : parseFloat(liters) * currentRate) : 0
  const showPaisaPreview = !!liters && (useFat || currentRate > 0)

  return (
    <div className="space-y-4">
      <div ref={topRef} className="scroll-mt-2" />

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-ink">{editingId !== null ? t('entry.editingNow') : t('entry.title')}</h2>
          {editingId !== null && (
            <button type="button" onClick={cancelEdit} className="flex items-center gap-1 text-sm font-bold text-brand">
              <X size={15} /> {t('entry.cancelEdit')}
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <Field label={t('entry.date')}>
            <TextInput type="date" value={date} max={todayStr()} onChange={(e) => setDate(e.target.value)} />
          </Field>

          <Field label={t('entry.time')}>
            <Segmented
              value={session}
              onChange={setSession}
              options={[
                { value: 'morning', label: t('home.morning'), icon: <Sunrise size={18} /> },
                { value: 'evening', label: t('home.evening'), icon: <Sunset size={18} />, tone: 'cool' },
              ]}
            />
          </Field>

          <Field label={t('entry.animal')}>
            <Segmented
              value={animalType}
              onChange={setAnimalType}
              options={[
                { value: 'gaay', label: t('common.gaay') },
                { value: 'bhains', label: t('common.bhains'), tone: 'cool' },
              ]}
            />
          </Field>

          <Field label={t('entry.animalName')}>
            <TextInput
              type="text"
              value={animalName}
              onChange={(e) => setAnimalName(e.target.value)}
              placeholder={t('entry.animalNamePh')}
            />
            {knownAnimals.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {knownAnimals.slice(0, 8).map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setAnimalName(name)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                      animalName === name ? 'border-brand bg-brand text-brand-ink' : 'border-line-2 bg-card-2 text-ink-2'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </Field>

          <Field label={t('entry.liters')}>
            <TextInput
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              value={liters}
              onChange={(e) => setLiters(e.target.value)}
              placeholder={t('entry.litersPh')}
            />
            <div className="mt-2 grid grid-cols-6 gap-1.5">
              {[0.5, 1, 1.5, 2, 2.5, 3].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setLiters(String(v))}
                  className={`min-h-[44px] rounded-xl border text-sm font-bold tabular-nums ${
                    liters === String(v) ? 'border-brand bg-brand text-brand-ink' : 'border-line-2 bg-card-2 text-ink-2'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </Field>

          {tooMuch && (
            <p className="flex items-center gap-2 rounded-xl border border-brand/40 bg-brand-soft px-3 py-2 text-sm font-semibold text-brand">
              <AlertTriangle size={16} /> {t('entry.highWarn')}
            </p>
          )}

          {showPaisaPreview && (
            <p className="flex items-center justify-center gap-1.5 rounded-xl bg-good-soft px-3 py-2 text-sm font-bold text-good tabular-nums">
              <IndianRupee size={15} /> {paisaPreview.toFixed(2)}
              <span className="font-medium text-ink-2">
                ({liters}L × {useFat ? `${fatNum}% FAT` : `₹${currentRate}/L`})
              </span>
            </p>
          )}

          <Field label={t('entry.fat')} hint={fatRate > 0 ? t('entry.fatHint') : undefined}>
            <TextInput
              type="number"
              inputMode="decimal"
              step="0.1"
              min="0"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
              placeholder={t('entry.fatPh')}
            />
          </Field>

          <Field label={t('entry.note')}>
            <TextInput type="text" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t('entry.notePh')} />
          </Field>

          <Btn type="submit" disabled={saved}>
            <Check size={20} />
            {saved ? t('entry.saved') : editingId !== null ? t('entry.update') : t('entry.save')}
          </Btn>
        </form>
      </Card>

      <div>
        <SectionTitle>
          {fmtDate(date)} · {dayEntries.length}
        </SectionTitle>
        {dayEntries.length === 0 ? (
          <EmptyState icon={<Sunrise size={26} />} title={t('entry.none')} />
        ) : (
          <div className="space-y-2">
            {dayEntries.map((e) => (
              <Row
                key={e.id}
                icon={e.session === 'morning' ? <Sunrise size={18} className="text-brand" /> : <Sunset size={18} className="text-cool" />}
                title={`${e.animalType === 'gaay' ? t('common.gaay') : t('common.bhains')}${e.animalName ? ' · ' + e.animalName : ''}`}
                sub={[e.session === 'morning' ? t('home.morning') : t('home.evening'), e.note].filter(Boolean).join(' · ')}
                value={`${e.liters.toFixed(1)} L`}
                subValue={
                  (e.animalType === 'gaay' ? rates.gaay : rates.bhains) > 0 || (e.fat || 0) > 0
                    ? `₹${entryAmount(e, rates).toFixed(0)}`
                    : undefined
                }
                actions={
                  <>
                    <button onClick={() => startEdit(e)} aria-label={t('entry.edit')} className="icon-btn text-brand">
                      <Pencil size={17} />
                    </button>
                    <button onClick={() => removeEntry(e.id)} aria-label={t('entry.delete')} className="icon-btn text-bad">
                      <Trash2 size={17} />
                    </button>
                  </>
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
