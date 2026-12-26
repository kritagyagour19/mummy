import { RoomCoverage, gridDescription } from './RoomCoverage'
import { boundary, boundsOf, coverage, fields, midpoint, validBounds, inBounds } from '../core/coverage'
import './floor.css'
import { PlanReview } from './PlanReview'
import { ElementLegend, OverlayLegend, type OverlayMode } from './VastuOverlay'
import { scanPlan, type Scan } from '../core/planScan'
import { candidates, contains } from '../core/plan'
import './plan.css'
import { VastuStudy } from './VastuStudy'
import { lazy, Suspense, useMemo, useState, useEffect, useRef, useLayoutEffect, type ReactNode } from 'react'
import {
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Crosshair,
  FileImage,
  FolderOpen,
  Maximize2,
  Navigation,
  Pencil,
  PencilRuler,
  Grid3X3,
  Plus,
  Printer,
  Save,
  ScanLine,
  Trash2,
  Upload,
  UserRound,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import type { Lang } from '../data/terms'
import { activities } from '../data/vastu'
import { exampleHome, inspect, newProperty, type Placement, type Point, type Property } from '../core/vastu'
import { properties, saveProperty, removeProperty, type SavedProperty } from '../core/properties'
import { Modal } from './Modal'
import { VastuDial, type DialMode } from './VastuDial'
import { AlignForm, DimensionsForm, PlacementForm, PropertyForm, degrees } from './VastuForms'
import { Finding, Measurements, readingName, Status, Reference } from './VastuReport'

const FloorEditor = lazy(() => import('./FloorEditor').then((m) => ({ default: m.FloorEditor })))
type Dialog =
  | 'floor'
  | 'scan'
  | 'new'
  | 'edit'
  | 'save'
  | 'add'
  | 'room'
  | 'align'
  | 'expand'
  | 'plan'
  | 'measure'
  | 'reference'
type Props = { active: boolean; lang: Lang; suggestedClient: string; book: boolean; closeBook: () => void }

export function Vastu({ active, lang, suggestedClient, book, closeBook }: Props) {
  const { t } = lang
  const [p, set] = useState<Property>(exampleHome)
  const [id, setId] = useState<string>()
  const [studyKey, setStudyKey] = useState(0)
  const [dirty, setDirty] = useState(false)
  const [image, setImage] = useState<string>()
  const [overlay, setOverlay] = useState<OverlayMode>('rooms')
  const [scan, setScan] = useState<Scan>()
  const [retry, rescan] = useState(0)
  useEffect(() => {
    setScan(undefined)
    if (!image) return
    const controller = new AbortController()
    void scanPlan(image, controller.signal, setScan)
    return () => controller.abort()
  }, [image, retry])
  const [selected, select] = useState(0)
  const [mode, setMode] = useState<DialMode>('place')
  const [dialog, open] = useState<Dialog>()
  const [message, notify] = useState('')
  useEffect(() => {
    notify('')
  }, [lang.hi])
  const [error, setError] = useState('')
  const uploading = useRef(0)
  useEffect(
    () => () => {
      if (image) URL.revokeObjectURL(image)
    },
    [image],
  )
  const [field, chooseField] = useState('BR')
  const compass = useRef<HTMLElement>(null)
  const areas = useMemo(() => coverage(p), [p])
  if (!active) return null
  const example = !p.name
  const title = example ? t('Garden apartment', 'गार्डन अपार्टमेंट') : p.name
  const report = scan?.source === image ? scan : undefined
  const suggestions = report ? candidates(report.regions, report.labels, !!p.site?.industrial) : []
  const busy = !report || report.state === 'reading'
  const outlines = p.rooms.some((r) => r.outline)
  const checks = inspect(p)
  const current = checks[selected]
  const hasPlan = p.plan === 'illustration' || !!image || !!p.layout || outlines
  const spatial = overlay === 'devtas' || overlay === 'brahma'
  const selectedField = fields.find((d) => d.id === field)!
  const warn = t(
    'Changes to this property have not been saved. Discard them?',
    'इस संपत्ति के बदलाव सहेजे नहीं गए हैं। इन्हें छोड़ दें?',
  )
  const canSwitch = () => !dirty || window.confirm(warn)
  const storageError = t(
    'Could not access the property book. Check browser storage.',
    'संपत्ति सूची उपलब्ध नहीं है। ब्राउज़र स्टोरेज जाँचें।',
  )
  const labels = {
    floor: t('Edit floor plan', 'नक्शा संपादित करें'),
    scan: t('Review detected rooms', 'पहचाने गए कमरे जाँचें'),
    new: t('New property', 'नई संपत्ति'),
    edit: t('Property details', 'संपत्ति का विवरण'),
    save: t('Save property', 'संपत्ति सहेजें'),
    add: t('Add room', 'कमरा जोड़ें'),
    room: selected === 0 ? t('Edit entrance', 'द्वार बदलें') : t('Edit room', 'कमरा बदलें'),
    align: t('Align plan', 'नक्शे की दिशा'),
    expand: t('Vastu compass', 'वास्तु चक्र'),
    plan: t('Floor plan', 'घर का नक्शा'),
    measure: t('Plot or room dimensions', 'भूखंड या कमरे का माप'),
    reference: t('Vastu reference', 'वास्तु संदर्भ'),
  }
  const close = () => {
    uploading.current++
    open(undefined)
    setError('')
    if (book) closeBook()
  }
  const change = (patch: Partial<Property>) => {
    set({ ...p, ...patch })
    setDirty(true)
    notify('')
    setMode('place')
  }
  function load(property: Property, key?: string, url?: string) {
    setStudyKey((n) => n + 1)
    setOverlay('rooms')
    chooseField('BR')
    set(property)
    setId(key)
    setImage(url)
    setDirty(false)
    select(0)
    setMode('place')
    notify('')
    close()
    window.scrollTo(0, 0)
  }
  function details(name: string, client: string, note: string) {
    if (!name) return setError(t('Enter a property name.', 'संपत्ति का नाम भरें।'))
    if (dialog === 'new') {
      if (canSwitch()) {
        load({ ...newProperty(name, client), note })
        setDirty(true)
      }
      return
    }
    if (dialog === 'save') {
      try {
        const saved = saveProperty({ ...p, name, client, note }, id)
        set(saved)
        setId(saved.id)
        setDirty(false)
        notify(t('Property saved on this browser.', 'संपत्ति इस ब्राउज़र में सहेजी गई।'))
      } catch {
        return setError(storageError)
      }
    } else change({ name, client, note })
    close()
  }
  function replaceOutline() {
    return window.confirm(
      t(
        'Moving this marker outside its room will remove the outline and coverage. Continue?',
        'कमरे से बाहर बिंदु रखने पर इसकी सीमा और क्षेत्रफल हटेंगे। जारी रखें?',
      ),
    )
  }
  function centreAllowed(center: Point) {
    if (inBounds(boundary(p), center)) return true
    notify(t('Choose a centre inside the active boundary.', 'चुनी हुई सीमा के अंदर केंद्र चुनें।'))
    return false
  }
  function place(at: Point | number) {
    if (
      mode === 'place' &&
      current.room.outline &&
      (typeof at === 'number' || !contains(current.room.outline, at)) &&
      !replaceOutline()
    )
      return
    if (mode === 'north' && typeof at === 'number') change({ north: at })
    else if (mode === 'center' && typeof at !== 'number') {
      if (centreAllowed(at)) change({ center: at })
    } else
      change({
        rooms: p.rooms.map((r, i) =>
          i === selected
            ? {
                ...r,
                at,
                outline:
                  typeof at === 'object' && r.outline && contains(r.outline, at) ? r.outline : undefined,
              }
            : r,
        ),
      })
  }
  function editRoom(room: Placement) {
    if (dialog === 'room' && current.room.outline && current.room.at !== room.at && !replaceOutline()) return
    if (dialog === 'add') {
      change({ rooms: [...p.rooms, room] })
      select(p.rooms.length)
    } else
      change({
        rooms: p.rooms.map((r, i) =>
          i === selected ? { ...room, outline: r.at === room.at ? r.outline : undefined } : r,
        ),
      })
    close()
  }
  function remove() {
    if (!selected || !window.confirm(t('Remove this room?', 'यह कमरा हटाएँ?'))) return
    change({ rooms: p.rooms.filter((_, i) => i !== selected) })
    select(selected - 1)
    close()
  }
  function pick(i: number) {
    select(i)
    notify('')
    setMode('place')
  }
  async function attach(form: HTMLFormElement) {
    const data = new FormData(form)
    const file = data.get('plan')
    const name = String(data.get('name') ?? '').trim()
    if (example && !name) return setError(t('Enter a property name.', 'संपत्ति का नाम भरें।'))
    if (!(file instanceof File) || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
      return setError(t('Choose a JPG, PNG or WebP image.', 'JPG, PNG या WebP तस्वीर चुनें।'))
    const request = ++uploading.current
    const url = URL.createObjectURL(file)
    let applied = false
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      if (request !== uploading.current) return
      const aspect = img.naturalWidth / img.naturalHeight
      if (!Number.isFinite(aspect) || aspect <= 0) throw new Error()
      if (example) {
        if (!canSwitch()) return
        load(
          {
            ...newProperty(name, suggestedClient),
            site: p.site?.industrial ? { industrial: true } : undefined,
            plan: 'local',
            aspect,
          },
          undefined,
          url,
        )
        setDirty(true)
      } else {
        const reuse = data.has('same')
        if (reuse && Math.abs(aspect / p.aspect - 1) > 0.001)
          return setError(
            t(
              'The proportions changed. Choose the original image or untick the option to use a different plan.',
              'अनुपात बदल गया है। मूल तस्वीर चुनें या नया नक्शा लगाने के लिए विकल्प हटाएँ।',
            ),
          )
        if (!reuse) {
          // Old coordinates cannot be projected onto a different drawing.
          change({
            plan: 'local',
            aspect,
            layout: undefined,
            center: { x: 0.5, y: 0.5 },
            north: 0,
            rooms: checks.map(({ room, bearing }) => ({ ...room, outline: undefined, at: bearing })),
          })
        }
        setImage(url)
        close()
      }
      applied = true
      notify(t('Check the centre and north before marking rooms.', 'कमरे चिह्नित करने से पहले केंद्र और उत्तर जाँचें।'))
    } catch {
      if (request === uploading.current)
        setError(
          t('The image could not be opened. Try a different image.', 'तस्वीर नहीं खुली। दूसरी तस्वीर आज़माएँ।'),
        )
    } finally {
      if (!applied) URL.revokeObjectURL(url)
    }
  }
  function detach() {
    setImage(undefined)
    setOverlay('rooms')
    change({
      plan: 'blank',
      layout: undefined,
      aspect: 1,
      north: 0,
      center: { x: 0.5, y: 0.5 },
      rooms: checks.map(({ room, bearing }) => ({ ...room, outline: undefined, at: bearing })),
    })
    close()
  }
  const dial = (
    <VastuDial
      property={p}
      overlay={overlay}
      field={field}
      chooseField={chooseField}
      checks={checks}
      active={selected}
      image={image}
      mode={mode}
      lang={lang}
      select={pick}
      setPosition={place}
      notify={notify}
    />
  )
  const use = t(...activities[current.room.use])
  const help =
    mode === 'center'
      ? t('Tap the centre of the property on the plan.', 'नक्शे पर संपत्ति के केंद्र को टैप करें।')
      : mode === 'north'
        ? t('From the centre, tap towards north on the drawing.', 'केंद्र से नक्शे पर उत्तर की ओर टैप करें।')
        : overlay === 'devtas'
          ? t(
              'Tap a field to identify it. Switch to Room results to place markers.',
              'देवता पद पहचानने के लिए चुनें। बिंदु लगाने के लिए कमरों के परिणाम चुनें।',
            )
          : overlay === 'brahma'
            ? t('Gold marks the central nine padas.', 'सुनहरा भाग बीच के नौ पद दिखाता है।')
            : t('Tap to place ', 'टैप करके स्थान चुनें · ') + use + t(', or enter a bearing.', ' या डिग्री भरें।')
  const overlayTools = hasPlan && (
    <>
      <div className="plan-switch vs-screen">
        <label>
          {t('Colour overlay', 'रंग परत')}
          <select
            value={overlay}
            onChange={(e) => {
              setOverlay(e.target.value as OverlayMode)
              setMode('place')
              notify('')
            }}
          >
            <option value="rooms">{t('Room results', 'कमरों के परिणाम')}</option>
            <option value="zones">{t('Compare zones', 'क्षेत्रों की तुलना')}</option>
            <option value="elements">{t('Five elements', 'पंचतत्व')}</option>
            <option value="devtas">{t('45 Devta overlay', '45 देवता परत')}</option>
            <option value="brahma">{t('Brahmasthan', 'ब्रह्मस्थान')}</option>
            <option value="off">{t('Off', 'बंद')}</option>
          </select>
        </label>
      </div>
      {spatial && (
        <div className="jy-spatial">
          {overlay === 'devtas' ? (
            <>
              <select
                className="vs-screen"
                aria-label={t('Highlight Devta', 'देवता चुनें')}
                value={field}
                onChange={(e) => chooseField(e.target.value)}
              >
                {fields.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id} · {t(...d.name)}
                  </option>
                ))}
              </select>
              <strong>
                {t(...selectedField.name)} · {t(...selectedField.theme)}
              </strong>
            </>
          ) : (
            <strong>{t('Brahmasthan · 9 of 81 padas', 'ब्रह्मस्थान · 81 में से 9 पद')}</strong>
          )}
          <span>{gridDescription(p, lang)}</span>
        </div>
      )}
      {overlay === 'elements' ? (
        <ElementLegend lang={lang} />
      ) : overlay === 'zones' && current.incompatible ? (
        <p className="plan-hint">
          {t('Choose a room type for the current property use.', 'संपत्ति के उपयोग के अनुरूप कमरा चुनें।')}
        </p>
      ) : overlay === 'zones' && current.gate ? (
        <p className="plan-hint">
          {t('Use Industrial to assess a full gate span.', 'पूरे द्वार के फैलाव की जाँच औद्योगिक खंड में करें।')}
        </p>
      ) : (
        (overlay === 'zones' || (overlay === 'rooms' && outlines)) && (
          <>
            <p className="plan-hint">
              {overlay === 'zones'
                ? t('Zone comparison · ', 'क्षेत्र तुलना · ') + t(...activities[current.room.use])
                : t('Room colours use the marked point.', 'कमरों के रंग चिह्नित बिंदु पर आधारित हैं।')}
            </p>
            <OverlayLegend lang={lang} />
          </>
        )
      )}
    </>
  )
  const controls = (
    <>
      <div className="vs-tools vs-screen">
        {hasPlan && (
          <button
            aria-pressed={mode === 'center'}
            onClick={() => {
              setMode(mode === 'center' ? 'place' : 'center')
              notify('')
            }}
          >
            <Crosshair />
            {t('Set centre', 'केंद्र चुनें')}
          </button>
        )}
        <button
          aria-pressed={mode === 'north'}
          onClick={() => {
            setMode(mode === 'north' ? 'place' : 'north')
            notify('')
          }}
        >
          <Navigation />
          {t('Set north', 'उत्तर चुनें')}
        </button>
        <button onClick={() => open('align')}>
          <Compass />
          {t('North', 'उत्तर')} {degrees(p.north)}
        </button>
      </div>
      <p className="vs-map-help vs-screen" role="status">
        {message || help}
      </p>
    </>
  )
  const reviewCount = checks.filter(
    (c) => c.result?.verdict === 'review' || c.result?.verdict === 'mixed',
  ).length
  return (
    <div className="vastu">
      <div className="profile">
        <div className="client-name">
          <div className="name-line">
            <h1>{title}</h1>
            {(example || dirty || !id) && (
              <span className="tag">{example ? t('Sample', 'उदाहरण') : t('Unsaved', 'सहेजा नहीं')}</span>
            )}
            <button onClick={() => open('edit')} className="icon-btn" aria-label={labels.edit}>
              <Pencil size={16} />
            </button>
          </div>
          <div className="birthline">
            <span>
              <Compass />
              {p.site?.industrial
                ? t('Industrial Vastu', 'औद्योगिक वास्तु')
                : t('Residential Vastu', 'आवासीय वास्तु')}
            </span>
            {p.client && (
              <span>
                <UserRound />
                {p.client}
              </span>
            )}
          </div>
        </div>
        <div className="actions">
          <button className="secondary" onClick={() => open('save')}>
            {id && !dirty ? <Check /> : <Save />}
            {id && !dirty ? t('Saved', 'सहेजा') : t('Save', 'सहेजें')}
          </button>
          <button className="secondary" onClick={() => window.print()}>
            <Printer />
            {t('Print', 'प्रिंट')}
          </button>
          <button className="primary" onClick={() => open('new')}>
            <Plus />
            {labels.new}
          </button>
        </div>
      </div>
      <VastuStudy
        key={studyKey}
        plan={p}
        image={image}
        areas={areas}
        field={field}
        chooseField={chooseField}
        lang={lang}
        site={p.site ?? {}}
        checks={checks}
        change={(site) => change({ site })}
      >
        <div className="vs-workspace">
          <section ref={compass} className="panel vs-compass">
            <div className="vs-heading">
              <h2>{labels.expand}</h2>
              <div>
                <button className="text-btn" onClick={() => open('plan')}>
                  <FileImage size={17} />
                  {image ? t('Plan options', 'नक्शे के विकल्प') : t('Upload plan', 'नक्शा लगाएँ')}
                </button>
                <button
                  className="icon-btn"
                  onClick={() => open('expand')}
                  aria-label={t('Expand compass', 'चक्र बड़ा करें')}
                >
                  <Maximize2 size={17} />
                </button>
              </div>
            </div>
            <div className="jy-edit-launch vs-screen">
              <button className="secondary" onClick={() => open('floor')}>
                <PencilRuler />
                {labels.floor}
              </button>
              {hasPlan && (
                <button
                  className="text-btn"
                  aria-pressed={spatial}
                  onClick={() => {
                    setOverlay(spatial ? 'rooms' : 'devtas')
                    setMode('place')
                    notify('')
                  }}
                >
                  <Grid3X3 size={16} />
                  {spatial ? t('Room results', 'कमरों के परिणाम') : t('Devta overlay', 'देवता परत')}
                </button>
              )}
            </div>
            {p.plan === 'local' && !image && (
              <p className="vs-reattach">
                {t(
                  'Saved geometry shown. Reattach the original image to see the background.',
                  'सहेजे गए स्थान दिख रहे हैं। पृष्ठभूमि के लिए मूल नक्शा फिर लगाएँ।',
                )}
              </p>
            )}
            {image && (
              <div className="plan-scan vs-screen">
                <ScanLine size={21} />
                <div role="status">
                  {busy
                    ? t('Detecting rooms and reading labels…', 'कमरे और नाम पहचाने जा रहे हैं…')
                    : suggestions.length
                      ? t('Room suggestions', 'सुझाए गए कमरे') + ' · ' + suggestions.length
                      : t(
                          'No rooms found. Try a clearer plan or add rooms manually.',
                          'कमरे नहीं मिले। साफ़ नक्शा लगाएँ या कमरे स्वयं जोड़ें।',
                        )}
                </div>
                {!busy &&
                  (suggestions.length ? (
                    <button className="text-btn" onClick={() => open('scan')}>
                      {labels.scan}
                    </button>
                  ) : (
                    <button className="text-btn" onClick={() => rescan((n) => n + 1)}>
                      {t('Try again', 'फिर जाँचें')}
                    </button>
                  ))}
              </div>
            )}
            <div className="vs-map">{dial}</div>
            {overlayTools}
            {controls}
            <p className="vs-key">
              {t('Inner ring · 16 zones', 'भीतर · 16 क्षेत्र')}
              <span />
              {t('Outer ring · 32 entrances', 'बाहर · 32 द्वार पद')}
            </p>
            {!p.site?.industrial && current.room.use === 'entrance' && (
              <p className="vs-key vs-key-dot">
                {t(
                  'Green dots mark preferred entrances without conflicting guidance.',
                  'हरे बिंदु बिना मतभेद वाले अनुकूल प्रवेश पद हैं।',
                )}
              </p>
            )}
          </section>
          <section className="panel vs-list">
            <div className="vs-heading">
              <h2>{t('Placements', 'स्थान जाँच')}</h2>
              <button className="text-btn" onClick={() => open('add')}>
                <Plus size={17} />
                {labels.add}
              </button>
            </div>
            <div className="vs-rows">
              {checks.map((item, i) => (
                <button className="vs-row" key={i} aria-pressed={selected === i} onClick={() => pick(i)}>
                  <span className="vs-number">{i + 1}</span>
                  <span className="vs-name">
                    {item.room.name || t(...activities[item.room.use])}
                    <small>
                      {item.result
                        ? item.result.code + ' · ' + degrees(item.bearing!)
                        : t('Set position', 'स्थान चुनें')}
                    </small>
                  </span>
                  <Status lang={lang} status={item.result?.verdict} />
                  <ChevronRight size={16} />
                </button>
              ))}
            </div>
            <div className="vs-active vs-screen" aria-live="polite">
              <div className="vs-actions">
                <span>
                  {t('Selected point', 'चुना बिंदु')} {selected + 1}
                </span>
                <button className="text-btn" onClick={() => open('room')}>
                  <Pencil size={14} />
                  {t('Edit bearing', 'डिग्री बदलें')}
                </button>
              </div>
              <Finding item={current} lang={lang} index={selected} />
            </div>
            <div className="vs-more">
              <p className="vs-summary">
                {t('Points placed', 'चिह्नित बिंदु')} {checks.filter((c) => c.result).length}/{checks.length} ·{' '}
                {t('To review', 'समीक्षा के लिए')} {reviewCount}
              </p>
              <button className="text-btn vs-screen" onClick={() => open('reference')}>
                <BookOpen size={16} />
                {labels.reference}
              </button>
            </div>
          </section>
        </div>
        {hasPlan && (
          <RoomCoverage
            plan={p}
            checks={checks}
            areas={areas}
            lang={lang}
            edit={() => open('floor')}
            show={() => {
              setOverlay('devtas')
              chooseField('BR')
              setMode('place')
              notify('')
              compass.current?.scrollIntoView({ block: 'center' })
            }}
            reset={() => change({ center: midpoint(boundary(p)) })}
          />
        )}
        <section className="vs-print-report">
          <h2>{t('Placement details', 'स्थान का विवरण')}</h2>
          {checks.map((item, i) => (
            <Finding key={i} item={item} lang={lang} index={i} print />
          ))}
        </section>
        <Measurements lang={lang} size={p.size} edit={() => open('measure')} />
      </VastuStudy>
      {p.note && (
        <section className="panel vs-note">
          <h2>{t('Consultation notes', 'परामर्श के नोट्स')}</h2>
          <p>{p.note}</p>
        </section>
      )}
      <div className="settings">
        <p>
          {t(
            'Bearings run clockwise from north at the centre of the property. Room checks use 16 zones. The main entrance uses 32 equal sectors.',
            'संपत्ति के केंद्र से उत्तर को आधार मानकर घड़ी की दिशा में मापें। कमरे 16 क्षेत्रों और मुख्य द्वार 32 समान पदों से जाँचे जाते हैं।',
          )}
        </p>
        <p>
          {t(
            'Traditional Vastu guidance for discussion. The times are symbolic. Use qualified professionals for building and safety decisions.',
            'चर्चा के लिए पारंपरिक वास्तु संकेत। समय प्रतीकात्मक है। निर्माण और सुरक्षा के निर्णय योग्य विशेषज्ञ के साथ लें।',
          )}
        </p>
      </div>
      {(dialog || book) && (
        <Modal
          title={book ? t('Properties', 'संपत्तियाँ') : labels[dialog!]}
          onClose={close}
          closeLabel={t('Close', 'बंद करें')}
          wide={dialog === 'floor' || dialog === 'scan' || dialog === 'expand' || dialog === 'reference'}
        >
          {dialog === 'floor' && (
            <Suspense fallback={<p>{t('Opening plan…', 'नक्शा खुल रहा है…')}</p>}>
              <FloorEditor
                plan={p}
                image={image}
                initial={selected}
                lang={lang}
                cancel={close}
                apply={(next, index) => {
                  change(next)
                  select(index)
                  setOverlay('rooms')
                  close()
                }}
              />
            </Suspense>
          )}
          {dialog === 'scan' && report && (
            <PlanReview
              scan={report}
              plan={p}
              suggestions={suggestions}
              lang={lang}
              apply={(rooms, center, useDetectedBounds) => {
                const b = boundsOf(report.regions.flatMap((r) => r.outline))
                if (useDetectedBounds && validBounds(b)) {
                  change({ rooms, center, layout: { ...p.layout, scope: 'building', building: b } })
                } else change({ rooms })
                if (rooms.length > p.rooms.length) select(p.rooms.length)
                setOverlay('rooms')
                close()
                notify(
                  t(
                    'Review the centre, north and entrance before printing.',
                    'प्रिंट से पहले केंद्र, उत्तर और प्रवेश जाँचें।',
                  ),
                )
              }}
            />
          )}
          {book && (
            <Library
              lang={lang}
              current={id}
              choose={(record) => {
                if (canSwitch()) load(record ?? exampleHome(), record?.id)
              }}
              removed={() => {
                setId(undefined)
                setDirty(true)
              }}
            />
          )}
          {(dialog === 'new' || dialog === 'edit' || dialog === 'save') && (
            <PropertyForm
              lang={lang}
              value={dialog === 'new' ? newProperty('', suggestedClient) : { ...p, name: title }}
              save={dialog === 'save'}
              submit={details}
            />
          )}
          {(dialog === 'add' || dialog === 'room') && (
            <PlacementForm
              industrial={!!p.site?.industrial}
              lang={lang}
              initial={dialog === 'room' ? current : undefined}
              submit={editRoom}
              remove={remove}
            />
          )}
          {dialog === 'reference' && (
            <Reference industrial={!!p.site?.industrial} lang={lang} initial={current.room.use} />
          )}
          {dialog === 'measure' && (
            <DimensionsForm
              lang={lang}
              size={p.size}
              submit={(size) => {
                change({ size })
                close()
              }}
            />
          )}
          {dialog === 'align' && (
            <AlignForm
              lang={lang}
              p={p}
              submit={(north, x, y) => {
                if (!inBounds(boundary(p), { x, y }))
                  return setError(
                    t('Choose a centre inside the active boundary.', 'चुनी हुई सीमा के अंदर केंद्र चुनें।'),
                  )
                change({ north, center: { x, y } })
                close()
              }}
            />
          )}
          {dialog === 'expand' && (
            <div className="vs-expanded">
              <label className="vs-expanded-choice">
                {t('Selected point', 'चुना बिंदु')}
                <select value={selected} onChange={(e) => pick(Number(e.target.value))}>
                  {checks.map((check, i) => (
                    <option value={i} key={i}>
                      {i + 1} · {readingName(check, lang)}
                    </option>
                  ))}
                </select>
              </label>
              <ZoomMap lang={lang}>{dial}</ZoomMap>
              {overlayTools}
              {controls}
              <p className="vs-map-help">
                {current.result && current.result.code + ' · ' + degrees(current.bearing!)}
              </p>
            </div>
          )}
          {dialog === 'plan' && (
            <form
              className="editor vs-form"
              onSubmit={(e) => {
                e.preventDefault()
                void attach(e.currentTarget)
              }}
            >
              {example && (
                <label>
                  {t('New property name', 'नई संपत्ति का नाम')}
                  <input
                    name="name"
                    required
                    maxLength={80}
                    placeholder={t('Start a fresh review', 'नई समीक्षा शुरू करें')}
                  />
                </label>
              )}
              <label>
                {t('Plan image (JPG, PNG, WebP)', 'नक्शे की तस्वीर (JPG, PNG, WebP)')}
                <input
                  className="vs-file"
                  type="file"
                  name="plan"
                  accept="image/jpeg,image/png,image/webp"
                  required
                />
              </label>
              {p.plan === 'local' && (
                <label className="check">
                  <input type="checkbox" name="same" defaultChecked={!image} />
                  {t(
                    'Same plan and crop. Reuse all points and alignment.',
                    'वही नक्शा और कटाई। पुराने बिंदु और दिशा रखें।',
                  )}
                </label>
              )}
              <p className="small-note">
                {example
                  ? t(
                      'A new review starts with an empty entrance. Sample rooms will be removed.',
                      'नई समीक्षा में द्वार का स्थान खाली रहेगा। उदाहरण के कमरे हट जाएँगे।',
                    )
                  : t(
                      'A different plan clears outlines and boundaries and keeps the old directions as manual bearings. Recheck north and centre.',
                      'अलग नक्शे पर कमरे और भवन की सीमाएँ हटेंगी। पुरानी डिग्री रहेंगी। केंद्र और उत्तर फिर जाँचें।',
                    )}
              </p>
              <p className="small-note">
                {t(
                  'Room detection and label reading run on this device. Only confirmed outlines and points are saved. The image appears in print and stays in memory until you change properties or reload.',
                  'कमरे और नाम इसी डिवाइस पर पहचाने जाते हैं। पुष्टि की गई सीमाएँ और बिंदु सहेजे जाते हैं। तस्वीर प्रिंट में दिखती है और रीलोड या संपत्ति बदलने तक रहती है।',
                )}
              </p>
              <button className="primary">
                <Upload />
                {t('Use plan', 'नक्शा लगाएँ')}
              </button>
              {!example && p.plan !== 'blank' && (
                <button type="button" className="text-btn" onClick={detach}>
                  {t('Remove plan and keep bearings', 'नक्शा हटाएँ और डिग्री रखें')}
                </button>
              )}
            </form>
          )}
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </Modal>
      )}
    </div>
  )
}

function Library({
  lang: { t },
  current,
  choose,
  removed,
}: {
  lang: Lang
  current?: string
  choose: (p?: SavedProperty) => void
  removed: () => void
}) {
  const [list, setList] = useState(() => {
    try {
      return properties()
    } catch {
      return null
    }
  })
  const [error, setError] = useState(false)
  function forget(item: SavedProperty) {
    if (!window.confirm(t('Delete this saved property?', 'सहेजी गई संपत्ति हटाएँ?') + ' ' + item.name)) return
    try {
      removeProperty(item.id)
      if (current === item.id) removed()
      setList(properties())
    } catch {
      setError(true)
    }
  }
  return (
    <div className="client-list">
      <button className="secondary" onClick={() => choose()}>
        <BookOpen />
        {t('Open sample home', 'उदाहरण खोलें')}
      </button>
      {(!list || error) && (
        <p role="alert" className="error">
          {t('Could not access saved properties.', 'सहेजी संपत्तियाँ उपलब्ध नहीं हैं।')}
        </p>
      )}
      {list?.length === 0 && (
        <p className="small-note">
          {t('No properties saved on this browser yet.', 'इस ब्राउज़र में अभी कोई संपत्ति सहेजी नहीं है।')}
        </p>
      )}
      {list?.map((item) => (
        <div key={item.id} className="vs-record">
          <button onClick={() => choose(item)}>
            <FolderOpen size={18} />
            {item.name}
            {item.client ? ' · ' + item.client : ''}
          </button>
          <button
            className="icon-btn danger"
            aria-label={t('Delete ', 'हटाएँ ') + item.name}
            onClick={() => forget(item)}
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}
    </div>
  )
}

function ZoomMap({ children, lang: { t } }: { children: ReactNode; lang: Lang }) {
  const [scale, zoom] = useState(1)
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const view = ref.current!
    function centre() {
      view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2
      view.scrollTop = (view.scrollHeight - view.clientHeight) / 2
    }
    centre()
    const observer = new ResizeObserver(centre)
    observer.observe(view)
    return () => observer.disconnect()
  }, [scale])
  return (
    <>
      <div className="vs-zoom">
        <button
          className="icon-btn"
          disabled={scale === 1}
          onClick={() => zoom(scale - 1)}
          aria-label={t('Zoom out', 'छोटा करें')}
        >
          <ZoomOut size={18} />
        </button>
        <button className="text-btn" onClick={() => zoom(1)}>
          {scale * 100}% · {t('Fit', 'पूरा देखें')}
        </button>
        <button
          className="icon-btn"
          disabled={scale === 4}
          onClick={() => zoom(scale + 1)}
          aria-label={t('Zoom in', 'बड़ा करें')}
        >
          <ZoomIn size={18} />
        </button>
      </div>
      <div
        ref={ref}
        className="vs-viewport"
        tabIndex={0}
        role="region"
        aria-label={t('Scrollable plan', 'स्क्रॉल करने योग्य नक्शा')}
      >
        <div style={{ width: scale * 100 + '%' }}>{children}</div>
      </div>
    </>
  )
}
