import { useEffect, useState, type FormEvent } from 'react'
import { Check, ChevronRight, MapPin, Search, Trash2, UserRound } from 'lucide-react'
import { atBirth, BirthIssue, calendarDate, type BirthError, type Client, type Place } from '../core/birth'
import { findPlaces, loadPlaces, matchesClient } from '../core/places'
import { forget, listClients, type RecordEntry } from '../core/clients'
import type { Lang } from '../data/terms'

function CitySearch({ place, setPlace, t }: Lang & { place?: Place; setPlace: (place?: Place) => void }) {
  const [query, setQuery] = useState(place?.name || '')
  const [choices, setChoices] = useState<Place[]>([])
  const [cursor, setCursor] = useState(0)
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState('')
  useEffect(() => {
    if (!open) return
    let ignore = false
    setChoices([])
    setCursor(0)
    if (query.trim().length < 2) {
      setStatus(t('Type at least two letters.', 'कम से कम दो अक्षर लिखें।'))
      return
    }
    setStatus(t('Searching…', 'खोज रहे हैं…'))
    const timer = setTimeout(() => {
      loadPlaces()
        .then((entries) => {
          if (ignore) return
          const hits = findPlaces(entries, query)
          setStatus(
            hits.length
              ? ''
              : t('No match. Try another spelling or enter coordinates.', 'कोई स्थान नहीं मिला। निर्देशांक भरें।'),
          )
          setChoices(hits)
        })
        .catch(() => {
          if (!ignore)
            setStatus(t('Place list unavailable. Enter coordinates below.', 'सूची उपलब्ध नहीं। निर्देशांक भरें।'))
        })
    }, 100)
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [open, query, t])
  function select(p: Place) {
    setQuery(p.name)
    setPlace(p)
    setOpen(false)
  }
  return (
    <div className="city-search">
      <div className="input-icon">
        <MapPin size={17} />
        <input
          id="city"
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls="cityOptions"
          aria-autocomplete="list"
          aria-activedescendant={open && choices[cursor] ? 'place-' + cursor : undefined}
          placeholder={t('Search city or town', 'शहर का नाम अंग्रेज़ी में')}
          value={query}
          onFocus={() => {
            if (!place) setOpen(true)
          }}
          onBlur={() => setOpen(false)}
          onChange={(e) => {
            setQuery(e.target.value)
            setPlace(undefined)
            setOpen(true)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && open) {
              e.preventDefault()
              e.stopPropagation()
              setOpen(false)
            }
            if (e.key === 'Enter' && open) {
              e.preventDefault()
              if (choices[cursor]) select(choices[cursor])
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              setOpen(true)
              if (!choices.length) return
              const index = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + choices.length) % choices.length
              setCursor(index)
              document.getElementById('place-' + index)?.scrollIntoView({ block: 'nearest' })
            }
          }}
        />
      </div>
      {open && (
        <div className="city-list" id="cityOptions" role="listbox" aria-label={t('Places', 'स्थान')}>
          {status && (
            <div className="small-note" role="status">
              {status}
            </div>
          )}
          {choices.map((p, i) => (
            <button
              type="button"
              role="option"
              tabIndex={-1}
              id={'place-' + i}
              key={i}
              aria-selected={i === cursor}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => select(p)}
            >
              {p.name}
              <small>
                {p.latitude.toFixed(3)}, {p.longitude.toFixed(3)}
              </small>
            </button>
          ))}
        </div>
      )}
      {place && (
        <p className="small-note">
          {place.zone} · {place.latitude}°, {place.longitude}°
        </p>
      )}
    </div>
  )
}

interface EditorProps extends Lang {
  initial?: Client
  saved: boolean
  onlyNumbers: boolean
  onSubmit: (c: Client, persist: boolean) => void
}

export function ClientEditor({ initial, saved, onlyNumbers, onSubmit, ...lang }: EditorProps) {
  const { t } = lang
  const [place, setPlace] = useState(initial?.place)
  const [manual, setManual] = useState(false)
  const [dateOnly, setDateOnly] = useState(onlyNumbers && !initial?.time)
  const [persist, setPersist] = useState(saved)
  const [error, setError] = useState<BirthError | 'name' | 'future' | ''>('')
  const [occurrence, setOccurrence] = useState<Client['occurrence']>(initial?.occurrence)
  const [fold, setFold] = useState(!!initial?.occurrence)
  const today = new Date()
  const maxDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-')
  const messages = {
    invalidDate: t('Choose a valid date from 1900 onward.', '1900 के बाद की सही तारीख चुनें।'),
    future: t('The birth date cannot be in the future.', 'जन्म तिथि भविष्य में नहीं हो सकती।'),
    invalidTime: t('Enter the local time of birth.', 'जन्म का स्थानीय समय भरें।'),
    gap: t(
      'The clock skipped this time. Check the local time on the birth record.',
      'यह समय घड़ी बदलने से छूट गया था। सही समय जाँचें।',
    ),
    overlap: t(
      'This local time occurred twice. Choose an occurrence.',
      'इस दिन यह समय दो बार आया था। एक विकल्प चुनें।',
    ),
    invalidPlace: t(
      'Choose a birthplace from the list or enter valid coordinates.',
      'सूची से जन्म स्थान चुनें या सही निर्देशांक भरें।',
    ),
    invalidZone: t('Use a valid time zone such as Asia/Kolkata.', 'सही समय क्षेत्र भरें, जैसे Asia/Kolkata।'),
    name: t('Enter a name or initials.', 'नाम या नाम के अक्षर भरें।'),
  }
  function resetTime() {
    setOccurrence(undefined)
    setFold(false)
    setError('')
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const d = new FormData(event.currentTarget)
    const field = (key: string) => String(d.get(key) ?? '').trim()
    const c: Client = { name: field('name'), date: field('date') }
    if (!c.name) {
      setError('name')
      return
    }
    try {
      calendarDate(c.date)
      if (c.date > maxDate) {
        setError('future')
        return
      }
      if (!dateOnly) {
        c.time = field('time')
        c.place = manual
          ? {
              name: field('location'),
              latitude: Number(field('lat')),
              longitude: Number(field('lon')),
              zone: field('zone'),
            }
          : place
        if (occurrence) c.occurrence = occurrence
        atBirth(c)
      }
      onSubmit(c, persist)
    } catch (e) {
      if (!(e instanceof BirthIssue)) throw e
      if (e.code === 'overlap') setFold(true)
      setError(e.code)
    }
  }
  return (
    <form onSubmit={submit} className="editor" autoComplete="off" onInput={() => setError('')}>
      <label>
        {t('Client name or initials', 'नाम या नाम के अक्षर')}
        <input
          name="name"
          maxLength={65}
          defaultValue={initial?.name}
          required
          placeholder={t('Full name', 'पूरा नाम')}
        />
      </label>
      <div className={dateOnly ? '' : 'split'}>
        <label>
          {t('Date of birth', 'जन्म तिथि')}
          <input
            type="date"
            name="date"
            required
            min="1900-01-01"
            max={maxDate}
            defaultValue={initial?.date}
            onChange={resetTime}
          />
        </label>
        {!dateOnly && (
          <label>
            {t('Local birth time', 'जन्म का स्थानीय समय')}
            <input
              type="time"
              name="time"
              step="1"
              required
              defaultValue={initial?.time}
              onChange={resetTime}
            />
          </label>
        )}
      </div>
      {!dateOnly && (
        <div>
          <div className="space-between">
            <label htmlFor={manual ? 'location' : 'city'}>{t('Birthplace', 'जन्म स्थान')}</label>
            <button
              type="button"
              className="text-btn"
              onClick={() => {
                setManual(!manual)
                resetTime()
              }}
            >
              {manual ? t('Search cities', 'शहर खोजें') : t('Enter coordinates', 'निर्देशांक भरें')}
            </button>
          </div>
          {!manual ? (
            <CitySearch
              {...lang}
              place={place}
              setPlace={(v) => {
                setPlace(v)
                resetTime()
              }}
            />
          ) : (
            <div className="manual" onChange={resetTime}>
              <input
                id="location"
                name="location"
                required
                maxLength={80}
                defaultValue={place?.name}
                placeholder={t('Place name', 'स्थान का नाम')}
              />
              <div className="split">
                <label>
                  {t('Latitude (°N)', 'अक्षांश (°N)')}
                  <input
                    type="number"
                    step="any"
                    min="-89.99999"
                    max="89.99999"
                    name="lat"
                    required
                    defaultValue={place?.latitude}
                  />
                </label>
                <label>
                  {t('Longitude (°E)', 'देशांतर (°E)')}
                  <input
                    type="number"
                    step="any"
                    min="-180"
                    max="180"
                    name="lon"
                    required
                    defaultValue={place?.longitude}
                  />
                </label>
              </div>
              <label>
                {t('IANA time zone', 'समय क्षेत्र')}
                <input name="zone" required defaultValue={place?.zone || 'Asia/Kolkata'} maxLength={64} />
              </label>
              <p className="small-note">
                {t('Use negative values for south and west.', 'दक्षिण और पश्चिम के लिए ऋणात्मक मान लिखें।')}
              </p>
            </div>
          )}
        </div>
      )}
      {fold && !dateOnly && (
        <label>
          {t('Repeated clock time', 'दोहराया समय')}
          <select
            value={occurrence ?? ''}
            onChange={(e) => setOccurrence(e.target.value as Client['occurrence'])}
            required
          >
            <option value="">{t('Choose an occurrence', 'एक चुनें')}</option>
            <option value="earlier">{t('First occurrence', 'पहली बार')}</option>
            <option value="later">{t('Second occurrence', 'दूसरी बार')}</option>
          </select>
        </label>
      )}
      {(!saved || (!initial?.time && onlyNumbers)) && (
        <label className="check">
          <input
            type="checkbox"
            checked={dateOnly}
            onChange={(e) => {
              setDateOnly(e.target.checked)
              resetTime()
            }}
          />
          {t('Date only for numerology', 'अंक ज्योतिष के लिए केवल तिथि')}
        </label>
      )}
      <div className="save-area">
        {!saved && (
          <label className="check">
            <input type="checkbox" checked={persist} onChange={(e) => setPersist(e.target.checked)} />
            {t('Save this client in this browser', 'इस ब्राउज़र में सहेजें')}
          </label>
        )}
        <p className="small-note">
          {saved || persist
            ? t(
                'Saved details are visible to anyone using this browser profile.',
                'इस ब्राउज़र प्रोफ़ाइल का हर उपयोगकर्ता यह जानकारी देख सकता है।',
              )
            : t(
                'Unsaved details clear when you reload or switch clients.',
                'रीलोड या क्लाइंट बदलने पर बिना सहेजे विवरण मिट जाएंगे।',
              )}
        </p>
      </div>
      {error && (
        <p className="error" role="alert">
          {messages[error]}
        </p>
      )}
      <button className="primary" type="submit">
        {saved ? <Check /> : <ChevronRight />}
        {saved
          ? t('Save changes', 'बदलाव सहेजें')
          : dateOnly
            ? t('Calculate numbers', 'अंक निकालें')
            : t('Open chart', 'कुंडली खोलें')}
      </button>
    </form>
  )
}

export function ClientList({
  t,
  dateLabel,
  onChoose,
  onDelete,
  onNew,
}: Lang & {
  onChoose: (c: RecordEntry) => void
  onDelete: (id: string) => void
  onNew: () => void
}) {
  const [records, setRecords] = useState(() => {
    try {
      return listClients()
    } catch {
      return null
    }
  })
  const [filter, setFilter] = useState('')
  const [remove, setRemove] = useState('')
  const [failed, setFailed] = useState(false)
  const results = (records || []).filter((c) => matchesClient(c, filter))
  return (
    <div className="client-list">
      <div className="input-icon">
        <Search size={18} />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={t('Search name, date or city', 'नाम, तारीख या शहर खोजें')}
          aria-label={t('Search clients', 'क्लाइंट खोजें')}
        />
      </div>
      {!records || failed ? (
        <p role="alert" className="error">
          {t('Cannot access browser storage. Check your browser settings.', 'ब्राउज़र संग्रह उपलब्ध नहीं है।')}
        </p>
      ) : !results.length ? (
        <p className="empty">
          {records.length
            ? t('No matching clients.', 'कोई परिणाम नहीं।')
            : t('No clients saved in this browser yet.', 'इस ब्राउज़र में कोई क्लाइंट नहीं है।')}
        </p>
      ) : (
        results.map((c) => (
          <div key={c.id} className="record">
            <button className="choose" onClick={() => onChoose(c)}>
              <UserRound />
              <span>
                {c.name}
                <small>
                  {dateLabel(c.date)}
                  {c.place && ' · ' + c.place.name}
                </small>
              </span>
            </button>
            {remove === c.id ? (
              <div className="removing">
                <button className="text-btn" onClick={() => setRemove('')}>
                  {t('Cancel', 'रद्द')}
                </button>
                <button
                  className="text-btn danger"
                  onClick={() => {
                    try {
                      forget(c.id)
                      setRecords(listClients())
                      onDelete(c.id)
                      setRemove('')
                    } catch {
                      setFailed(true)
                    }
                  }}
                >
                  {t('Delete permanently', 'पूरी तरह हटाएँ')}
                </button>
              </div>
            ) : (
              <button
                className="icon-btn"
                aria-label={t('Delete', 'हटाएँ') + ' ' + c.name}
                onClick={() => setRemove(c.id)}
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
        ))
      )}
      <button className="primary" onClick={onNew}>
        {t('New client', 'नया क्लाइंट')}
      </button>
    </div>
  )
}
