import { fields, gridFor, clipBox, rectangle, midpoint, area } from '../core/coverage'
import type { Property, Point } from '../core/vastu'
import type { Lang } from '../data/terms'
import { mandala } from '../data/site'

export type Frame = { x: number; y: number; width: number; height: number }
export function mapPoint(p: Point, box: Frame) {
  return { x: box.x + p.x * box.width, y: box.y + p.y * box.height }
}
export const pointsFor = (shape: Point[], box: Frame) =>
  shape
    .map((point) => {
      const { x, y } = mapPoint(point, box)
      return x + ',' + y
    })
    .join(' ')

// Each merged field is drawn once. Fine lines retain all 81 individual padas.
export function FieldOverlay({
  plan,
  box,
  lang: { t },
  active = 'BR',
  choose,
  centreOnly = false,
}: {
  plan: Property
  box: Frame
  lang: Lang
  active?: string
  choose?: (id: string) => void
  centreOnly?: boolean
}) {
  const grid = gridFor(plan)
  const cell =
    Math.min((grid.b.right - grid.b.left) * box.width, (grid.b.bottom - grid.b.top) * box.height) / 9
  const centre = mapPoint(plan.center, box)
  const project = (points: Point[]) => clipBox(points.map(grid.fromGrid), grid.b)
  return (
    <g className="jy-mandala" pointerEvents={choose ? 'auto' : 'none'}>
      <polygon
        points={pointsFor(rectangle(grid.b), box)}
        fill="none"
        stroke="#674873"
        strokeWidth={cell * 0.05}
      />
      {fields.map((d) => {
        const br = d.id === 'BR'
        if (centreOnly && !br) return null
        const shape = project(rectangle(d.box))
        if (area(shape) < 1e-10) return null
        const focus = d.id === active
        const shade = br ? '#edaa19' : focus ? '#623094' : d.sectors.length === 1 ? '#d2c1f3' : '#76cabe'
        const label = mapPoint(grid.fromGrid(midpoint(d.box)), box)
        const inside =
          area(shape) * box.width * box.height > cell * cell * 0.32 &&
          label.x > box.x + grid.b.left * box.width + 0.25 * cell &&
          label.x < box.x + grid.b.right * box.width - 0.25 * cell &&
          label.y > box.y + grid.b.top * box.height + 0.25 * cell &&
          label.y < box.y + grid.b.bottom * box.height - 0.25 * cell
        return (
          <g
            key={d.id}
            data-field={d.id}
            onClick={
              choose
                ? (e) => {
                    e.stopPropagation()
                    choose(d.id)
                  }
                : undefined
            }
          >
            <title>{d.id + ' · ' + t(...d.name) + ' · ' + t(...d.theme)}</title>
            <polygon
              points={pointsFor(shape, box)}
              fill={shade}
              fillOpacity={br ? 0.52 : focus ? 0.58 : 0.32}
              stroke={br ? '#a65b04' : focus ? '#592181' : '#52396d'}
              strokeWidth={cell * (focus ? 0.085 : 0.028)}
            />
            {inside && (
              <text
                x={label.x}
                y={label.y - (br ? 0.65 * cell : 0)}
                fontSize={cell * (br ? 0.52 : 0.42)}
                fontWeight={800}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#281636"
                stroke="#fff"
                strokeWidth={cell * 0.1}
                paintOrder="stroke"
                pointerEvents="none"
              >
                {br ? t('Brahma', 'ब्रह्मा') : d.id}
              </text>
            )}
          </g>
        )
      })}
      <g
        pointerEvents="none"
        fill="none"
        stroke="#664a6d"
        strokeOpacity=".5"
        strokeWidth={cell * 0.017}
        strokeDasharray={cell * 0.09 + ' ' + cell * 0.09}
      >
        {mandala.map((row, y) =>
          row.map((id, x) => {
            if (centreOnly && id !== 'BR') return null
            const shape = project(rectangle({ left: x, right: x + 1, top: y, bottom: y + 1 }))
            return shape.length > 2 ? <polygon key={x + '-' + y} points={pointsFor(shape, box)} /> : null
          }),
        )}
      </g>
      <circle
        cx={centre.x}
        cy={centre.y}
        r={cell * 0.16}
        fill="white"
        stroke="#7f438e"
        strokeWidth={cell * 0.08}
        pointerEvents="none"
      />
    </g>
  )
}
