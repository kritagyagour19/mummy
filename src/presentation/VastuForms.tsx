import { isIndustrial, officeChecks } from '../data/industry'
import { useState, type FormEvent } from 'react'
import { Check, Trash2 } from 'lucide-react'
import type { Lang } from '../data/terms'
import { activities, entries, zones, type Activity } from '../data/vastu'
import {
  checkBearing,
  sectorRange,
  type Property,
  type Placement,
  type Inspection,
  type Dimensions,
} from '../core/vastu'
import { wrap } from '../core/angles'

export function degrees(n: number) {
  return Number(n.toFixed(3)) + '°'
}

export function PlacementForm({
  industrial,
  lang: { t },
  initial,
  submit,
  remove,
}: {
  lang: Lang
  industrial: boolean
  initial?: Inspection
  submit: (room: Placement) => void
  remove: () => void
}) {
  const [use, setUse] = useState<Activity>(initial?.room.use ?? (industrial ? 'raw' : 'kitchen'))
  const [at, setAt] = useState(initial?.bearing == null ? '' : String(Number(initial.bearing.toFixed(5))))
  const [changed, setChanged] = useState(false)
  const door = use === 'entrance'
  const questions = officeChecks(use)
  const options = door ? entries : zones
  const valid = at !== '' && Number(at) >= 0 && Number(at) <= 360
  const result = valid ? checkBearing(use, Number(at)) : null
  function change(value: string) {
    setAt(value)
    setChanged(true)
  }
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const name = String(data.get('name') ?? '').trim()
    const office = Object.fromEntries(
      questions.map(([id]) => [id, String(data.get(id) ?? '')]).filter(([, v]) => v),
    )
    submit({
      use,
      name,
      office: Object.keys(office).length ? office : undefined,
      at: initial && !changed ? initial.room.at : valid ? wrap(Number(at)) : null,
    })
  }
  return (
    <form className="editor vs-form" onSubmit={save}>
      {!door && (
        <label>
          {t('Room type', 'कमरे का उपयोग')}
          <select value={use} onChange={(e) => setUse(e.target.value as Activity)}>
            {Object.entries(activities)
              .slice(1)
              .filter(([key]) => isIndustrial(key) === industrial || key === initial?.room.use)
              .map(([key, pair]) => (
                <option value={key} key={key}>
                  {t(...pair)}
                </option>
              ))}
          </select>
        </label>
      )}
      <label>
        {t('Label (optional)', 'नाम (वैकल्पिक)')}
        <input
          name="name"
          maxLength={60}
          defaultValue={initial?.room.name}
          placeholder={door ? t('Main entrance', 'मुख्य द्वार') : t('For example, upstairs', 'जैसे, पहली मंज़िल')}
        />
      </label>
      <div className="vs-guidance">
        {t(
          'Measure clockwise from north at the centre of the property, towards the middle of the doorway or room. Leave blank to place it on the map.',
          'संपत्ति के केंद्र से दरवाज़े या कमरे के मध्य तक की दिशा उत्तर से घड़ी की दिशा में मापें। नक्शे पर रखने के लिए खाली छोड़ें।',
        )}
      </div>
      <div className="split">
        <label>
          {t('Bearing (°)', 'दिशा (°)')}
          <input
            type="number"
            min="0"
            max="360"
            step="any"
            inputMode="decimal"
            value={at}
            placeholder="0 – 360"
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <label>
          {door ? t('Entrance sector', 'द्वार पद') : t('Zone', 'दिशा क्षेत्र')}
          <select
            value={result?.code ?? ''}
            onChange={(e) => {
              const i = options.findIndex((o) => o.code === e.target.value)
              if (i < 0) return change('')
              const { start, end } = sectorRange(i, door)
              change(String(wrap((start + end) / 2)))
            }}
          >
            <option value="">{t('Unplaced', 'स्थान चुनें')}</option>
            {options.map((item) => (
              <option value={item.code} key={item.code}>
                {item.code} · {t(...('devta' in item ? item.devta : item.name))}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="small-note">
        {t(
          'Choosing a sector fills in its midpoint. A manual reading stays fixed if you realign the plan.',
          'क्षेत्र चुनने पर उसकी मध्य डिग्री भरी जाती है। हाथ से भरी डिग्री नक्शे का उत्तर बदलने पर भी स्थिर रहेगी।',
        )}
      </p>
      {questions.length > 0 && (
        <div className="split">
          {questions.map(([id, rule]) => (
            <label key={id}>
              {t(...rule.label)}
              <select name={id} defaultValue={initial?.room.office?.[id] ?? ''}>
                <option value="">{t('Not checked', 'जाँच बाकी')}</option>
                {Object.entries(rule.options).map(([k, v]) => (
                  <option key={k} value={k}>
                    {t(...v)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      )}
      <button className="primary">
        <Check />
        {initial ? t('Apply changes', 'बदलाव लागू करें') : t('Add room', 'कमरा जोड़ें')}
      </button>
      {!door && initial && (
        <button type="button" className="text-btn danger" onClick={remove}>
          <Trash2 size={15} />
          {t('Remove room', 'कमरा हटाएँ')}
        </button>
      )}
    </form>
  )
}

export function PropertyForm({
  lang: { t },
  value,
  save,
  submit,
}: {
  lang: Lang
  value: Property
  save: boolean
  submit: (name: string, client: string, note: string) => void
}) {
  return (
    <form
      className="editor vs-form"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const field = (name: string) => String(f.get(name) ?? '').trim()
        submit(field('name'), field('client'), field('note'))
      }}
    >
      <label>
        {t('Property name', 'संपत्ति का नाम')}
        <input
          name="name"
          pattern=".*\S.*"
          required
          maxLength={80}
          defaultValue={value.name}
          placeholder={t('For example, Lake Road flat', 'जैसे, लेक रोड का घर')}
        />
      </label>
      <label>
        {t('Client (optional)', 'क्लाइंट (वैकल्पिक)')}
        <input name="client" maxLength={80} defaultValue={value.client} />
      </label>
      <label>
        {t('Consultation notes (optional)', 'परामर्श के नोट्स (वैकल्पिक)')}
        <textarea name="note" rows={3} maxLength={1000} defaultValue={value.note} />
      </label>
      <p className="small-note">
        {save
          ? t(
              'Anyone using this browser profile can read the saved property, notes and points. Plan images stay in memory only. Reattach the same image when reopening.',
              'इस ब्राउज़र प्रोफ़ाइल का हर उपयोगकर्ता सहेजी संपत्ति, नोट्स और बिंदु देख सकता है। नक्शे की तस्वीर सहेजी नहीं जाएगी। अगली बार वही तस्वीर लगाएँ।',
            )
          : t(
              'No birth details needed. Use Save to keep this review on this browser.',
              'जन्म विवरण की ज़रूरत नहीं है। समीक्षा इस ब्राउज़र में रखने के लिए सहेजें चुनें।',
            )}
      </p>
      <button className="primary">
        <Check />
        {save
          ? t('Save in this browser', 'इस ब्राउज़र में सहेजें')
          : value.name
            ? t('Apply changes', 'बदलाव लागू करें')
            : t('Start review', 'समीक्षा शुरू करें')}
      </button>
    </form>
  )
}

export function DimensionsForm({
  lang: { t },
  size,
  submit,
}: {
  lang: Lang
  size?: Dimensions
  submit: (size?: Dimensions) => void
}) {
  const [bad, setBad] = useState(false)
  return (
    <form
      className="editor vs-form"
      onSubmit={(e) => {
        e.preventDefault()
        const f = new FormData(e.currentTarget)
        const inches = (key: string) => Number(f.get(key)) * 12 + Number(f.get(key + 'In'))
        const length = inches('length'),
          width = inches('width')
        if (!length || !width || length > 120000 || width > 120000) return setBad(true)
        submit({ length, width })
      }}
    >
      <p className="vs-guidance">
        {t(
          'Use one rectangular plot or room. Enter whole feet and the remaining inches separately.',
          'एक आयताकार भूखंड या कमरे की माप लें। पूरे फ़ुट और बचे हुए इंच अलग भरें।',
        )}
      </p>
      {(['length', 'width'] as const).map((key) => {
        const title = key === 'length' ? t('Length', 'लंबाई') : t('Width', 'चौड़ाई')
        return (
          <div key={key} className="split">
            <label>
              {title + t(' (ft)', ' (फ़ुट)')}
              <input
                name={key}
                type="number"
                required
                min="0"
                max="10000"
                step="1"
                defaultValue={size ? Math.floor(size[key] / 12) : ''}
              />
            </label>
            <label>
              {title + t(' (in)', ' (इंच)')}
              <input
                name={key + 'In'}
                type="number"
                min="0"
                max="11"
                step="1"
                defaultValue={size ? size[key] % 12 : 0}
              />
            </label>
          </div>
        )
      })}
      {bad && (
        <p role="alert" className="error">
          {t(
            'Both measurements must be above zero and at most 10,000 ft.',
            'दोनों माप शून्य से अधिक और अधिकतम 10,000 फ़ुट हों।',
          )}
        </p>
      )}
      <button className="primary">{t('Calculate Aaya and Vyaya', 'आय और व्यय निकालें')}</button>
      {size && (
        <button type="button" className="text-btn danger" onClick={() => submit()}>
          {t('Clear dimensions', 'माप हटाएँ')}
        </button>
      )}
    </form>
  )
}

export function AlignForm({
  lang: { t },
  p,
  submit,
}: {
  lang: Lang
  p: Property
  submit: (north: number, x: number, y: number) => void
}) {
  return (
    <form
      className="editor vs-form"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        submit(wrap(Number(data.get('north'))), Number(data.get('x')) / 100, Number(data.get('y')) / 100)
      }}
    >
      <label>
        {t('North clockwise from page top (°)', 'पृष्ठ के ऊपर से घड़ी की दिशा में उत्तर (°)')}
        <input
          name="north"
          required
          type="number"
          step="any"
          min="0"
          max="360"
          defaultValue={Number(p.north.toFixed(6))}
        />
      </label>
      <p className="small-note">
        {t(
          'Up is 0°, right is 90°, down is 180° and left is 270°.',
          'ऊपर 0°, दाएँ 90°, नीचे 180° और बाएँ 270° है।',
        )}
      </p>
      <div className="split">
        <label>
          {t('Centre from left (%)', 'बाएँ से केंद्र (%)')}
          <input
            name="x"
            type="number"
            required
            step="any"
            min="0"
            max="100"
            defaultValue={Number((p.center.x * 100).toFixed(6))}
          />
        </label>
        <label>
          {t('Centre from top (%)', 'ऊपर से केंद्र (%)')}
          <input
            name="y"
            type="number"
            required
            step="any"
            min="0"
            max="100"
            defaultValue={Number((p.center.y * 100).toFixed(6))}
          />
        </label>
      </div>
      <p className="small-note">
        {t(
          'This updates points placed on the plan. Manual bearings stay fixed.',
          'नक्शे पर रखे बिंदुओं की दिशा बदलेगी। हाथ से भरी डिग्री स्थिर रहेगी।',
        )}
      </p>
      <button className="primary">{t('Apply alignment', 'दिशा लागू करें')}</button>
    </form>
  )
}
