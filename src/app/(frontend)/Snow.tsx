'use client'
import { useEffect, useState, useRef } from 'react'
import Weather from './Weather'
export default function Snow() {
  const [on, set] = useState(false),
    [size, grow] = useState(0),
    [x, move] = useState(50),
    [y, lift] = useState(0),
    [fall, drop] = useState(false)
  const last = useRef(0)
  useEffect(() => {
    const check = () => set(document.documentElement.dataset.mode === 'winter')
    check()
    const o = new MutationObserver(check)
    o.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] })
    return () => o.disconnect()
  }, [])
  function roll(p: number, amount: number) {
    if (fall) return
    move(Math.max(0, Math.min(100, p)))
    if (p <= 0 || p >= 100) {
      drop(true)
      setTimeout(() => {
        drop(false)
        grow(0)
        lift(0)
        move(50)
      }, 700)
      return
    }
    grow((v) => Math.min(38, Math.max(14, v + amount)))
  }
  if (!on) return null
  return (
    <>
      <span
        role="button"
        aria-label="Roll snow with arrow keys. Push over an edge to drop it."
        onKeyDown={(e) => {
          if (['ArrowLeft', 'ArrowRight', ' ', 'Enter'].includes(e.key)) {
            e.preventDefault()
            roll(x + (e.key === 'ArrowLeft' ? -6 : e.key === 'ArrowRight' ? 6 : 0), 5)
          }
        }}
        tabIndex={0}
        title="Roll snow to build a snowman · push off the edge to clear"
        className={'winter ' + (fall ? 'flop' : '')}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          last.current = e.clientX
          roll(
            ((e.clientX - e.currentTarget.getBoundingClientRect().left) /
              e.currentTarget.offsetWidth) *
              100,
            6,
          )
        }}
        onPointerUp={() => lift(0)}
        onPointerMove={(e) => {
          if (fall || !e.currentTarget.hasPointerCapture(e.pointerId)) return
          const r = e.currentTarget.getBoundingClientRect(),
            p = ((e.clientX - r.left) / r.width) * 100
          lift(Math.min(100, Math.max(0, r.top - e.clientY)))
          const delta = Math.abs(e.clientX - last.current)
          roll(p, delta * 0.16)
          last.current = e.clientX
        }}
      >
        <Weather />
        {size > 0 && (
          <i
            style={{
              width: size,
              height: size,
              left: `${x}%`,
              transform: `translate(-50%,-${y}px)`,
            }}
          >
            {size >= 36 && (
              <svg
                aria-hidden="true"
                viewBox="0 0 62 90"
                className="absolute bottom-0 left-1/2 w-[62px] -translate-x-1/2"
              >
                <path d="M4 39L29 56L58 37M9 43V36M51 42V34" stroke="#74503c" strokeWidth="2.5" />
                <circle cx="31" cy="47" r="15" fill="white" stroke="#bfd6e7" />
                <circle cx="31" cy="23" r="12" fill="white" stroke="#bfd6e7" />
                <path fill="#1a3545" d="M16 16v-3h6V2h18v11h6v3z" />
                <path stroke="#d74c24" strokeWidth="5" strokeLinecap="round" d="M21 33h20l4 15" />
                <path d="M31 23l11 2-11 2" fill="#ed8126" />
                <g fill="#183045">
                  {[
                    [26, 21],
                    [36, 21],
                    [31, 43],
                    [31, 52],
                    [31, 65],
                    [31, 75],
                  ].map(([cx, cy]) => (
                    <circle key={cx + '-' + cy} cx={cx} cy={cy} r="1.8" />
                  ))}
                </g>
              </svg>
            )}
          </i>
        )}
      </span>
    </>
  )
}
