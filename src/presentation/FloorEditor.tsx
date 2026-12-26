import {
  useRef,
  useState,
  useLayoutEffect,
  useMemo,
  type CSSProperties,
  type PointerEvent,
  type KeyboardEvent,
} from 'react'
import {
  Check,
  Combine,
  CornerDownLeft,
  Frame,
  Grid3X3,
  Hand,
  Maximize,
  Minus,
  MousePointer2,
  Plus,
  Redo2,
  Scissors,
  Square,
  Trash2,
  Undo2,
  VectorSquare,
} from 'lucide-react'
import type { Lang } from '../data/terms'
import { activities, type Activity } from '../data/vastu'
import { isIndustrial } from '../data/industry'
import {
  boundary,
  boundsOf,
  coverage,
  percent,
  fullPlan,
  midpoint,
  rectangle,
  validBounds,
  type Bounds,
  type Scope,
} from '../core/coverage'
import { mergeRooms, moveOutline, splitRoom, validRoom, withShape } from '../core/roomEdit'
import type { Placement, Point, Property } from '../core/vastu'
import { FieldOverlay, mapPoint, pointsFor } from './FieldOverlay'
import { SamplePlan } from './VastuDial'
import { gridDescription } from './RoomCoverage'

type Props = {
  plan: Property
  image?: string
  initial: number
  lang: Lang
  apply: (plan: Property, index: number) => void
  cancel: () => void
}
type Tool = 'edit' | 'rect' | 'polygon' | 'bounds' | 'split' | 'merge'
type Snapshot = { p: Property; index: number }
type Drag = { id: number; from: Point; room: number; handle?: number; edge?: number }
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const corners = (a: Point, b: Point) => boundsOf([a, b])
const same = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y) < 0.003

export function FloorEditor({ plan, image, initial, lang, apply, cancel }: Props) {
  const { t } = lang
  const [{ p, index }, set] = useState<Snapshot>({
    p: plan,
    index: initial || Math.min(1, plan.rooms.length - 1),
  })
  const [history, back] = useState<Snapshot[]>([])
  const [future, forward] = useState<Snapshot[]>([])
  const [tool, mode] = useState<Tool>('edit')
  const [points, mark] = useState<Point[]>([])
  const [preview, draw] = useState<Point[]>()
  const [target, replace] = useState(0)
  const [join, setJoin] = useState(0)
  const [use, setUse] = useState<Activity>(p.site?.industrial ? 'raw' : 'kitchen')
  const [message, warn] = useState('')
  const [zoom, scale] = useState(1)
  const paper = useRef<HTMLDivElement>(null)
  const [panning, pan] = useState(false)
  const scroll = useRef<{ id: number; x: number; y: number } | undefined>(undefined)
  const focus = useRef({ x: 0.5, y: 0.5 })
  function zoomTo(next: number) {
    const el = paper.current!
    focus.current = {
      x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
      y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
    }
    if (next === 1) pan(false)
    scale(next)
  }
  useLayoutEffect(() => {
    const el = paper.current!
    el.scrollLeft = focus.current.x * el.scrollWidth - el.clientWidth / 2
    el.scrollTop = focus.current.y * el.scrollHeight - el.clientHeight / 2
  }, [zoom])
  const [showGrid, grid] = useState(false)
  const [snap, setSnap] = useState(true)
  const [vertex, setVertex] = useState<number>()
  const drag = useRef<Drag | undefined>(undefined)
  const container = useRef<SVGSVGElement>(null)
  const room = index ? p.rooms[index] : undefined
  const active = room?.outline
  const measured = useMemo(() => room && coverage({ ...p, rooms: [room] })[0], [p, room])
  const scope = p.layout?.scope ?? 'building'
  const width = 1000,
    height = width / p.aspect
  const box = { x: 0, y: 0, width, height }
  const size = Math.min(width, height) / zoom
  const drawing = tool === 'rect' || tool === 'polygon'
  const invalid = t(
    'Draw a larger outline without crossing edges or repeated corners.',
    'बड़ी सीमा बनाएँ। किनारे आपस में न कटें और कोने न दोहराएँ।',
  )
  const uses = Object.entries(activities).filter(
    ([key]) => key !== 'entrance' && isIndustrial(key) === !!p.site?.industrial,
  )
  const name = (r: Placement, i: number) => i + 1 + ' · ' + (r.name || t(...activities[r.use]))
  function begin(next: Tool = 'edit', id = 0) {
    pan(false)
    mode(next)
    mark([])
    draw(undefined)
    replace(id)
    warn('')
    setJoin(0)
    setVertex(undefined)
    drag.current = undefined
  }
  function select(i: number) {
    begin()
    set({ p, index: i })
  }
  function store(next: Property, i = index) {
    back([...history.slice(-49), { p, index }])
    forward([])
    set({ p: next, index: i })
    begin()
  }
  function undo() {
    if (points.length) {
      mark(points.slice(0, -1))
      draw(undefined)
      warn('')
      return
    }
    if (!history.length) return
    forward([{ p, index }, ...future])
    set(history[history.length - 1])
    back(history.slice(0, -1))
    begin()
  }
  function redo() {
    if (!future.length) return
    back([...history, { p, index }])
    set(future[0])
    forward(future.slice(1))
    begin()
  }
  function updateRoom(id: number, r: Placement) {
    store({ ...p, rooms: p.rooms.map((old, i) => (i === id ? r : old)) }, id)
  }
  function fit(b: Bounds, nextScope: Scope = scope) {
    if (!validBounds(b)) {
      warn(t('Choose two opposite corners farther apart.', 'दो विपरीत कोने दूर चुनें।'))
      return
    }
    store({ ...p, layout: { ...p.layout, scope: nextScope, [nextScope]: b }, center: midpoint(b) })
  }
  function saveShape(poly: Point[], id: number) {
    if (!validRoom(poly)) {
      warn(invalid)
      return
    }
    if (id) updateRoom(id, withShape(p.rooms[id], poly))
    else store({ ...p, rooms: [...p.rooms, withShape({ name: '', at: null, use }, poly)] }, p.rooms.length)
  }
  function merge() {
    const other = p.rooms[join]
    if (!room || !active || !join || !other?.outline) return
    const poly = mergeRooms(active, other.outline)
    if (!poly) {
      warn(
        t(
          'Choose rooms that share an edge or overlap without leaving a hole.',
          'ऐसे कमरे चुनें जिनका किनारा साझा हो या जो बिना खाली जगह छोड़े मिलें।',
        ),
      )
      return
    }
    const rooms = p.rooms
      .map((r, i) => (i === index ? withShape(room, poly) : r))
      .filter((_, i) => i !== join)
    store({ ...p, rooms }, index - (join < index ? 1 : 0))
  }
  function twoPoints(a: Point, b: Point) {
    draw(undefined)
    mark([])
    if (tool === 'bounds') {
      fit(corners(a, b))
      return
    }
    if (tool === 'rect') {
      saveShape(rectangle(corners(a, b)), target)
      return
    }
    if (tool === 'split' && active && room) {
      const pair = splitRoom(active, a, b)
      if (!pair) {
        warn(
          t(
            'Draw a straight cut that creates exactly two connected rooms.',
            'एक सीधी रेखा से ठीक दो कमरे बनाएँ।',
          ),
        )
        return
      }
      const rooms = p.rooms.map((r, i) => (i === index ? withShape(room, pair[0]) : r))
      rooms.push(withShape({ use: room.use, name: '', at: null }, pair[1]))
      store({ ...p, rooms }, rooms.length - 1)
      warn(
        t('Split complete. Check the new room’s use and label.', 'विभाजन पूरा। नए कमरे का उपयोग और नाम जाँचें।'),
      )
    }
  }
  function pointer(e: PointerEvent<SVGSVGElement>, align: boolean) {
    const svg = container.current!
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()!.inverse())
    let x = clamp(q.x / width),
      y = clamp(q.y / height)
    if (align && snap && !e.altKey) {
      const tolerance = 6 / svg.getBoundingClientRect().width
      let dx = tolerance,
        dy = tolerance * p.aspect
      const candidates = [
        ...rectangle(boundary(p)),
        ...points,
        ...p.rooms.flatMap((r, i) => (i === index && tool === 'edit' ? [] : (r.outline ?? []))),
      ]
      for (const a of candidates) {
        if (Math.abs(q.x / width - a.x) < dx) {
          dx = Math.abs(q.x / width - a.x)
          x = a.x
        }
        if (Math.abs(q.y / height - a.y) < dy) {
          dy = Math.abs(q.y / height - a.y)
          y = a.y
        }
      }
    }
    return { x, y }
  }
  function pointerDown(e: PointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || drag.current || scroll.current) return
    if (panning) {
      const el = paper.current!
      e.currentTarget.setPointerCapture(e.pointerId)
      scroll.current = { id: e.pointerId, x: el.scrollLeft + e.clientX, y: el.scrollTop + e.clientY }
      return
    }
    const node = e.target as SVGElement
    const el = node.dataset
    const id = Number(node.closest<SVGElement>('[data-room]')?.dataset.room ?? 0)
    if (tool === 'merge') {
      if (id && id !== index) setJoin(id)
      return
    }
    if (tool === 'edit' && !id) return
    warn('')
    if (tool === 'edit') {
      set({ p, index: id })
      setVertex(el?.vertex !== undefined ? Number(el.vertex) : undefined)
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      id: e.pointerId,
      from: pointer(e, tool !== 'edit'),
      room: id,
      handle: el?.vertex !== undefined ? Number(el.vertex) : undefined,
      edge: el?.edge !== undefined ? Number(el.edge) : undefined,
    }
  }
  function dragging(d: Drag, b: Point) {
    const shape = p.rooms[d.room]?.outline
    if (tool === 'edit' && shape) {
      if (d.handle !== undefined) return shape.map((q, i) => (i === d.handle ? b : q))
      if (d.edge !== undefined) {
        const copy = shape.slice()
        copy.splice(d.edge + 1, 0, b)
        return copy
      }
      return moveOutline(shape, b.x - d.from.x, b.y - d.from.y)
    }
    const start = points[0] ?? d.from
    return tool === 'split' ? [start, b] : tool === 'polygon' ? [...points, b] : rectangle(corners(start, b))
  }
  function pointerMove(e: PointerEvent<SVGSVGElement>) {
    const hand = scroll.current
    if (hand && hand.id === e.pointerId) {
      paper.current!.scrollLeft = hand.x - e.clientX
      paper.current!.scrollTop = hand.y - e.clientY
      return
    }
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    draw(dragging(d, pointer(e, tool !== 'edit' || d.handle !== undefined || d.edge !== undefined)))
  }
  function pointerUp(e: PointerEvent<SVGSVGElement>) {
    if (scroll.current?.id === e.pointerId) {
      scroll.current = undefined
      return
    }
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = undefined
    draw(undefined)
    const at = pointer(e, tool !== 'edit' || d.handle !== undefined || d.edge !== undefined)
    if (tool === 'edit') {
      if (d.edge !== undefined && same(d.from, pointer(e, false))) {
        const shape = p.rooms[d.room].outline!
        const a = shape[d.edge],
          b = shape[(d.edge + 1) % shape.length]
        saveShape(dragging(d, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), d.room)
        return
      }
      if (!same(d.from, pointer(e, false))) saveShape(dragging(d, at), d.room)
      return
    }
    if (tool === 'polygon') {
      if (points.length >= 3 && same(at, points[0])) saveShape(points, target)
      else if (!points.length || !same(points[points.length - 1], at)) mark([...points, at])
    } else if (points.length) twoPoints(points[0], at)
    else if (same(d.from, at)) mark([at])
    else twoPoints(d.from, at)
  }
  function keyMove(e: KeyboardEvent<SVGCircleElement>, i: number) {
    if (!active) return
    const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
    const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
    if (!dx && !dy) return
    e.preventDefault()
    const step = e.shiftKey ? 0.01 : 0.001
    saveShape(
      active.map((a, j) => (j === i ? { x: clamp(a.x + dx * step), y: clamp(a.y + dy * step) } : a)),
      index,
    )
    setVertex(i)
  }
  const guide = {
    rect: t('Drag a rectangle or tap two opposite corners.', 'आयत खींचें या दो विपरीत कोने चुनें।'),
    polygon: t(
      'Tap each corner, then Finish outline. Tap the first point to close.',
      'हर कोना चुनकर सीमा पूरी करें या पहले बिंदु को फिर चुनें।',
    ),
    bounds: t(
      'Mark opposite outer corners. The diagonal intersection becomes the new centre.',
      'सीमा के दो विपरीत कोने चुनें। विकर्णों का प्रतिच्छेद नया केंद्र होगा।',
    ),
    edit: t(
      'Drag a room or a corner. Tap a small handle to insert a corner.',
      'कमरा या कोना खींचें। नया कोना जोड़ने के लिए छोटे बिंदु को चुनें।',
    ),
    split: t(
      'Drag a line through the selected room or tap two points on the cutting line.',
      'चुने हुए कमरे को काटती रेखा खींचें या रेखा के दो बिंदु चुनें।',
    ),
    merge: t(
      'Select a second room on the plan. The merged room keeps the first room’s name, use and office details.',
      'दूसरा कमरा चुनें। पहले कमरे का नाम, उपयोग और कार्यालय विवरण रखा जाएगा।',
    ),
  }
  const tools = [
    ['edit', MousePointer2, t('Select', 'चुनें')],
    ['rect', Square, t('Rectangle', 'आयत')],
    ['polygon', VectorSquare, t('Polygon', 'बहुभुज')],
    ['split', Scissors, t('Split', 'बाँटें')],
    ['merge', Combine, t('Merge', 'मिलाएँ')],
    ['bounds', Frame, t('Boundary', 'सीमा')],
  ] as const
  const flat = p.rooms.flatMap((r) => r.outline ?? [])
  const rect = rectangle(boundary(p))
  const mappedCentre = mapPoint(p.center, box)
  const visual = tool === 'edit' && preview ? preview : active
  const selectedLabel = room ? name(room, index) : t('No room selected', 'कोई कमरा नहीं चुना')
  return (
    <div className="jy-edit">
      <div className="jy-toolbar">
        {tools.map(([key, Icon, label]) => (
          <button
            key={key}
            aria-pressed={!panning && tool === key}
            disabled={(key === 'split' || key === 'merge') && !active}
            onClick={() => begin(key)}
          >
            <Icon />
            {label}
          </button>
        ))}
        {zoom > 1 && (
          <button aria-pressed={panning} onClick={() => pan(!panning)}>
            <Hand />
            {t('Pan', 'खिसकाएँ')}
          </button>
        )}
        <span />
        <button
          aria-label={t('Undo', 'पूर्ववत करें')}
          disabled={!history.length && !points.length}
          onClick={undo}
        >
          <Undo2 />
        </button>
        <button aria-label={t('Redo', 'फिर करें')} disabled={!future.length || !!points.length} onClick={redo}>
          <Redo2 />
        </button>
      </div>
      <div className="jy-canvas-row">
        <section className="jy-sketch">
          <div className="jy-canvas-top">
            <button aria-pressed={showGrid} onClick={() => grid(!showGrid)}>
              <Grid3X3 />
              {t('45 Devtas', '45 देवता')}
            </button>
            <label>
              <input type="checkbox" checked={snap} onChange={(e) => setSnap(e.target.checked)} />
              {t('Snap', 'मिलान')}
            </label>
            <span />
            <button
              disabled={zoom === 1}
              aria-label={t('Zoom out', 'छोटा करें')}
              onClick={() => zoomTo(zoom - 1)}
            >
              <Minus />
            </button>
            <button title={t('Fit', 'पूरा देखें')} onClick={() => zoomTo(1)}>
              {zoom * 100}% <Maximize />
            </button>
            <button
              disabled={zoom === 4}
              aria-label={t('Zoom in', 'बड़ा करें')}
              onClick={() => zoomTo(zoom + 1)}
            >
              <Plus />
            </button>
          </div>
          <div className="jy-paper" ref={paper} tabIndex={0}>
            <div style={{ width: zoom * 100 + '%', height: zoom * 100 + '%' }}>
              <svg
                ref={container}
                className={'jy-draw jy-tool-' + (panning ? 'pan' : tool)}
                viewBox={[0, 0, width, height].join(' ')}
                style={{ aspectRatio: p.aspect, '--ratio': p.aspect } as CSSProperties}
                role="group"
                aria-label={t('Floor plan drawing', 'नक्शे का चित्र')}
                onPointerDown={pointerDown}
                onPointerMove={pointerMove}
                onPointerUp={pointerUp}
                onPointerCancel={() => {
                  scroll.current = undefined
                  drag.current = undefined
                  draw(undefined)
                }}
              >
                <rect width={width} height={height} fill="#fffeff" />
                {image ? (
                  <image href={image} {...box} preserveAspectRatio="none" />
                ) : p.plan === 'illustration' ? (
                  <SamplePlan box={box} />
                ) : null}
                {p.rooms.map((r, i) => {
                  if (!r.at || typeof r.at === 'number') return null
                  const highlight = index === i || i === join
                  const poly = i === index && visual ? visual : r.outline
                  const at = mapPoint(r.at, box)
                  return (
                    <g
                      key={i}
                      data-room={r.outline ? i : undefined}
                      pointerEvents={r.outline ? undefined : 'none'}
                    >
                      {poly && (
                        <polygon
                          points={pointsFor(poly, box)}
                          fill={highlight ? '#9262c8' : '#57ad9f'}
                          fillOpacity={highlight ? 0.28 : 0.18}
                          stroke={highlight ? '#65329a' : '#27756b'}
                          strokeWidth={size * (highlight ? 0.004 : 0.0025)}
                        />
                      )}
                      {!showGrid && (
                        <>
                          <circle
                            cx={at.x}
                            cy={at.y}
                            r={size * 0.021}
                            fill={highlight ? '#572a86' : r.outline ? '#205e57' : '#65566e'}
                          />
                          <text
                            {...at}
                            fill="white"
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={size * 0.024}
                            fontWeight="700"
                          >
                            {i + 1}
                          </text>
                        </>
                      )}
                    </g>
                  )
                })}
                <g pointerEvents="none">
                  <FieldOverlay plan={p} box={box} lang={lang} centreOnly={!showGrid} />
                  <polygon
                    points={pointsFor(rect, box)}
                    stroke="#4c335d"
                    strokeWidth={size * 0.004}
                    fill="none"
                    strokeDasharray={size * 0.013 + ' ' + size * 0.007}
                  />
                  {tool === 'bounds' && (
                    <path
                      d={'M' + pointsFor([rect[0], rect[2]], box) + ' M' + pointsFor([rect[1], rect[3]], box)}
                      stroke="#aa5a0c"
                      strokeWidth={size * 0.003}
                    />
                  )}
                  <g
                    transform={
                      'translate(' + mappedCentre.x + ' ' + mappedCentre.y + ') rotate(' + p.north + ')'
                    }
                  >
                    <path d="M0 -42L-10 -12L0 -19L10 -12Z" fill="#a04820" stroke="white" strokeWidth="1.2" />
                  </g>
                </g>
                {tool === 'edit' &&
                  visual?.map((q, i) => {
                    const a = mapPoint(q, box),
                      b = mapPoint(visual[(i + 1) % visual.length], box)
                    return (
                      <g key={i} data-room={index}>
                        {Math.hypot(a.x - b.x, a.y - b.y) > size * 0.065 && (
                          <circle
                            data-edge={i}
                            cx={(a.x + b.x) / 2}
                            cy={(a.y + b.y) / 2}
                            r={size * 0.011}
                            stroke="#51216e"
                            strokeWidth={size * 0.002}
                            fill="#fff"
                          />
                        )}
                        <circle
                          data-vertex={i}
                          tabIndex={0}
                          aria-label={t('Corner ', 'कोना ') + (i + 1)}
                          onKeyDown={(e) => keyMove(e, i)}
                          onFocus={() => setVertex(i)}
                          cx={a.x}
                          cy={a.y}
                          r={size * 0.016}
                          fill={vertex === i ? '#e5a931' : '#602b90'}
                          stroke="#fff"
                          strokeWidth={size * 0.003}
                        />
                      </g>
                    )
                  })}
                {tool !== 'edit' && (
                  <>
                    <polyline
                      points={pointsFor(preview ?? points, box)}
                      fill={tool === 'split' ? 'none' : '#7245a831'}
                      stroke="#5d2889"
                      strokeWidth={size * 0.005}
                      strokeDasharray={size * 0.012 + ' ' + size * 0.005}
                    />
                    {points.map((q, i) => {
                      const a = mapPoint(q, box)
                      return <circle key={i} cx={a.x} cy={a.y} r={size * 0.01} fill="#56288c" />
                    })}
                  </>
                )}
              </svg>
            </div>
          </div>
          <p className={'jy-guide ' + (message ? 'jy-attention' : '')} role="status">
            {panning
              ? t(
                  'Drag to move around the plan. Tap Pan again to resume editing.',
                  'नक्शा खिसकाने के लिए खींचें। फिर से संपादन के लिए खिसकाएँ बटन दोबारा चुनें।',
                )
              : message || guide[tool]}
          </p>
          {measured && tool === 'edit' && (
            <p className="jy-live">
              <strong>{selectedLabel}</strong> · {t('Brahmasthan', 'ब्रह्मस्थान')}{' '}
              {measured.brahma ? percent(measured.brahma) : '0%'} ·{' '}
              {measured.zones.map((z) => z.code + ' ' + percent(z)).join(' · ')}
            </p>
          )}
        </section>
        <aside className="jy-inspector editor" data-tool={tool}>
          <section>
            <div className="jy-title">
              <h3>{t('Brahmasthan', 'ब्रह्मस्थान')}</h3>
              <i />
            </div>
            <label>
              {t('Analyse', 'विश्लेषण')}
              <select
                value={scope}
                onChange={(e) => {
                  const key = e.target.value as Scope
                  fit(p.layout?.[key] ?? fullPlan, key)
                }}
              >
                <option value="building">{t('Building', 'भवन')}</option>
                <option value="plot">{t('Full plot', 'पूरा भूखंड')}</option>
              </select>
            </label>
            <p>{gridDescription(p, lang)}</p>
            <div className="jy-inlines">
              <button onClick={() => begin('bounds')}>{t('Set boundary', 'सीमा चुनें')}</button>
              <button disabled={flat.length === 0} onClick={() => fit(boundsOf(flat))}>
                {t('Fit to rooms', 'कमरों से मिलाएँ')}
              </button>
              <button onClick={() => fit(fullPlan)}>{t('Full image', 'पूरा नक्शा')}</button>
            </div>
            <button className="secondary" onClick={() => fit(boundary(p))}>
              {t('Use automatic centre', 'स्वचालित केंद्र लें')}
            </button>
            <p>
              {t(
                'Use the outer rectangle for a regular plan. Check cuts and extensions manually.',
                'नियमित नक्शे का बाहरी आयत लें। कटाव और विस्तार अलग से जाँचें।',
              )}
            </p>
            {p.plan === 'blank' && (
              <label>
                {t('Canvas proportions', 'नक्शे का अनुपात')}
                <select value={p.aspect} onChange={(e) => store({ ...p, aspect: Number(e.target.value) })}>
                  {[1, 1.5, 2, 2 / 3, 0.5].map((ratio, i) => (
                    <option key={i} value={ratio}>
                      {['1 × 1', '3 × 2', '2 × 1', '2 × 3', '1 × 2'][i]}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </section>
          <section>
            {drawing ? (
              <>
                <h3>{target ? t('Redraw room', 'सीमा फिर बनाएँ') : t('New room', 'नया कमरा')}</h3>
                {target ? (
                  <p>{selectedLabel}</p>
                ) : (
                  <label>
                    {t('Room type', 'कमरे का उपयोग')}
                    <select value={use} onChange={(e) => setUse(e.target.value as Activity)}>
                      {uses.map(([k, v]) => (
                        <option key={k} value={k}>
                          {t(...v)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {tool === 'polygon' && (
                  <button
                    className="secondary"
                    disabled={points.length < 3}
                    onClick={() => saveShape(points, target)}
                  >
                    <CornerDownLeft />
                    {t('Finish outline', 'सीमा पूरी करें')} · {points.length}
                  </button>
                )}
                <button className="text-btn" onClick={() => begin()}>
                  {t('Cancel drawing', 'चित्रण रद्द करें')}
                </button>
              </>
            ) : (
              <>
                <div className="jy-title">
                  <h3>{t('Rooms', 'कमरे')}</h3>
                  <span>{p.rooms.length - 1}</span>
                </div>
                {room && (
                  <label>
                    {t('Selected room', 'चुना कमरा')}
                    <select value={index} onChange={(e) => select(Number(e.target.value))}>
                      {p.rooms.map((r, i) =>
                        i ? (
                          <option key={i} value={i}>
                            {name(r, i)}
                          </option>
                        ) : null,
                      )}
                    </select>
                  </label>
                )}
                {tool === 'merge' && (
                  <>
                    <label>
                      {t('Merge with', 'इसके साथ मिलाएँ')}
                      <select value={join} onChange={(e) => setJoin(Number(e.target.value))}>
                        <option value={0}>{t('Choose room', 'कमरा चुनें')}</option>
                        {p.rooms.map((r, i) =>
                          i !== index && r.outline ? (
                            <option key={i} value={i}>
                              {name(r, i)}
                            </option>
                          ) : null,
                        )}
                      </select>
                    </label>
                    <button disabled={!join} className="secondary" onClick={merge}>
                      <Combine />
                      {t('Merge rooms', 'कमरे मिलाएँ')}
                    </button>
                  </>
                )}
                {tool === 'edit' && room && (
                  <>
                    <label>
                      {t('Room type', 'कमरे का उपयोग')}
                      <select
                        value={room.use}
                        onChange={(e) =>
                          updateRoom(index, { ...room, use: e.target.value as Activity, office: undefined })
                        }
                      >
                        {Object.entries(activities)
                          .filter(([k]) => k === room.use || uses.some(([v]) => v === k))
                          .map(([key, v]) => (
                            <option key={key} value={key}>
                              {t(...v)}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label>
                      {t('Room label', 'कमरे का नाम')}
                      <input
                        maxLength={60}
                        value={room.name}
                        placeholder={t(...activities[room.use])}
                        onChange={(e) => updateRoom(index, { ...room, name: e.target.value })}
                      />
                    </label>
                    <div className="jy-inlines">
                      <button onClick={() => begin('polygon', index)}>
                        {t('Redraw outline', 'सीमा फिर बनाएँ')}
                      </button>
                      {active && vertex !== undefined && (
                        <button
                          disabled={active.length <= 3}
                          onClick={() =>
                            saveShape(
                              active.filter((_, i) => i !== vertex),
                              index,
                            )
                          }
                        >
                          {t('Remove corner', 'कोना हटाएँ')}
                        </button>
                      )}
                    </div>
                    <button
                      className="text-btn danger"
                      onClick={() =>
                        store(
                          { ...p, rooms: p.rooms.filter((_, i) => i !== index) },
                          Math.min(index, p.rooms.length - 2),
                        )
                      }
                    >
                      <Trash2 size={15} />
                      {t('Delete room', 'कमरा हटाएँ')}
                    </button>
                  </>
                )}
                {!room && (
                  <button className="secondary" onClick={() => begin('rect')}>
                    <Plus />
                    {t('Draw a room', 'कमरा बनाएँ')}
                  </button>
                )}
              </>
            )}
          </section>
        </aside>
      </div>
      <div className="jy-foot">
        <span>
          {t('North', 'उत्तर')} {Number(p.north.toFixed(2))}°
        </span>
        <button className="secondary" onClick={cancel}>
          {t('Cancel', 'रद्द करें')}
        </button>
        <button
          className="primary"
          disabled={points.length > 0 || !!preview}
          onClick={() => apply({ ...p, layout: p.layout ?? { scope: 'building' } }, index)}
        >
          <Check />
          {t('Apply plan', 'नक्शा लागू करें')}
        </button>
      </div>
    </div>
  )
}
