import type { ReactNode } from 'react'
import { glyphs } from '../data/terms'

export function GrahaIcon({ body }: { body: string }) {
  const icons: Record<string, ReactNode> = {
    Lagna: (
      <>
        <path d="m12 2 8.5 15h-17zM12 22 3.5 7h17z" />
        <circle cx="12" cy="12" r="1.3" />
      </>
    ),
    Sun: (
      <>
        <circle cx="12" cy="12" r="5.6" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={'rotate(' + i * 30 + ' 12 12)'} d="M12 2v1.8" />
        ))}
      </>
    ),
    Moon: <path d="M20.5 14A8.9 8.9 0 1 1 10 3.4 8 8 0 0 0 20.5 14Z" />,
    Mars: (
      <>
        <circle cx="9" cy="15" r="6.4" />
        <path d="M13.5 10.5 21 3m-7 0h7v7" />
      </>
    ),
    Mercury: (
      <>
        <circle cx="12" cy="10.5" r="5.6" />
        <path d="M6.6 2q5.4 6.6 10.8 0M12 16v6M8.5 19h7" />
      </>
    ),
    Venus: (
      <>
        <circle cx="12" cy="8.5" r="6.2" />
        <path d="M12 15v7m-4.5-3.6h9" />
      </>
    ),
    Jupiter: <path d="M4.2 6.8C5.1 1 13 3 11 9.7 10 13 7.2 15 4 16h16M16 3.5v18" />,
    Saturn: <path d="M5 5h9M9 2v12c2-6 11-7 9.3 0-1 4-6.5 6-1 8" />,
    Rahu: (
      <>
        <path d="M7.6 17C-2 1 26 1 16.4 17" />
        <circle cx="5.6" cy="17" r="2.7" />
        <circle cx="18.4" cy="17" r="2.7" />
      </>
    ),
    Ketu: (
      <>
        <path d="M7.6 7C-2 23 26 23 16.4 7" />
        <circle cx="5.6" cy="7" r="2.7" />
        <circle cx="18.4" cy="7" r="2.7" />
      </>
    ),
  }
  return (
    <span className={'planet-icon ' + glyphs[body][2]}>
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {icons[body]}
      </svg>
    </span>
  )
}

function star(x: number, y: number, size: number) {
  return (
    <path
      fill="currentColor"
      stroke="none"
      transform={'translate(' + x + ' ' + y + ') scale(' + size / 10 + ')'}
      d="M0-10Q1-1 8 0 1 1 0 10-1 1-8 0-1-1 0-10Z"
    />
  )
}

function Emblem({ index }: { index: number }) {
  return (
    <svg
      className="emblem"
      viewBox="0 0 72 72"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="36" cy="36" r="33" strokeOpacity=".36" strokeWidth=".8" />
      <circle cx="36" cy="36" r="29.5" strokeOpacity=".5" strokeDasharray="1 4" strokeWidth=".9" />
      {index === 0 && (
        <>
          <path d="M12 41h48M19 46h34M25 51h22M32 56h8M23 41a13 13 0 0 1 26 0" />
          {Array.from({ length: 13 }, (_, i) => (
            <path
              key={i}
              transform={'rotate(' + (i - 6) * 13 + ' 36 41)'}
              d={i % 2 ? 'M36 25v-4' : 'M36 25v-9'}
            />
          ))}
          {star(36, 39, 7)}
        </>
      )}
      {index === 1 && (
        <>
          <path d="M52 44A19 19 0 1 1 30 17 17 17 0 0 0 52 44Z" />
          <path d="M26 24q-9 22 16 28" strokeOpacity=".6" strokeWidth=".8" />
          {star(43, 28, 10)}
          {star(53, 36, 3)}
          {star(34, 20, 3)}
        </>
      )}
      {index === 2 && (
        <>
          <path d="m18 41 7-16 14 8 12-12 4 20-15 10-22-10 21-8 1 18" strokeWidth="1.1" />
          {[
            [18, 41],
            [25, 25],
            [51, 21],
            [55, 41],
            [40, 51],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="2.8" fill="currentColor" stroke="none" />
          ))}
          {star(39, 33, 9)}
          {star(34, 18, 4)}
          {star(26, 51, 4)}
        </>
      )}
      {index === 3 && (
        <g transform="rotate(-32 36 36)">
          <circle cx="36" cy="36" r="16" />
          <path d="M21 31C0 33 3 44 36 44S72 33 51 31M20 35Q5 40 36 40T52 35M23 25q9 5 26 1M28 49l15 .5" />
          {star(58, 22, 6)}
          {star(14, 49, 4)}
        </g>
      )}
    </svg>
  )
}

export function Highlights({ items }: { items: { label: string; value: string; note?: string }[] }) {
  return (
    <div className="highlights">
      <svg className="sky-field" width="100%" height="100%" aria-hidden="true">
        <defs>
          <pattern id="dots" width="282" height="110" patternUnits="userSpaceOnUse">
            {Array.from({ length: 35 }, (_, i) => (
              <circle
                key={i}
                cx={(17 * i * i + 8) % 281}
                cy={(i * 43 + 30) % 109}
                r={i % 6 ? 0.65 : 1.05}
                fill="#ffe8b9"
                opacity={i % 3 ? 0.46 : 0.76}
              />
            ))}
            {star(147, 23, 3.5)}
            {star(265, 85, 3)}
            {star(38, 56, 2.5)}
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dots)" />
        {[0, 1].map((i) => (
          <svg key={i} x={i ? '100%' : '0'} overflow="visible">
            <g
              transform={'scale(' + (i ? -1 : 1) + ' 1)'}
              stroke="currentColor"
              opacity=".35"
              fill="none"
              strokeWidth=".65"
            >
              {[100, 108, 134, 151, 176].map((r) => (
                <circle key={r} r={r} cx="-20" cy={i ? 140 : -20} />
              ))}
              <path d="M0 88Q68 45 202 119M-12 33 22 41 54 9 106 16" />
              <circle cx="22" cy="41" r="3" fill="currentColor" />
              <circle cx="54" cy="9" r="2" />
            </g>
          </svg>
        ))}
      </svg>
      {items.map(({ label, value, note }, i) => (
        <div className="highlight" key={label}>
          <Emblem index={i} />
          <div>
            <span>{label}</span>
            <strong>{value}</strong>
            {note && <small>{note}</small>}
          </div>
        </div>
      ))}
    </div>
  )
}
