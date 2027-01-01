'use client'
import { useEffect, useRef } from 'react'

// Draw behind the conversation, with a separate narrow collision surface on the composer.
export default function Weather() {
  const scene = useRef<HTMLCanvasElement>(null),
    bank = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const sky = scene.current!,
      ridge = bank.current!,
      track = ridge.parentElement!,
      area = track.closest('.talk') as HTMLElement
    const c = sky.getContext('2d')!,
      b = ridge.getContext('2d')!,
      reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const heights = Array.from(
      { length: 150 },
      (_, i) => 4 + Math.sin(i * 0.22) * 1.4 + Math.random() * 1.7,
    )
    const flakes = Array.from({ length: 198 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.45 + Math.random() ** 3 * 3.2,
      phase: Math.random() * 6.28,
    }))
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      wind = 0,
      goal = 0,
      pressed = false
    function resize() {
      const r = area.getBoundingClientRect()
      width = r.width
      height = r.height
      const scale = Math.min(devicePixelRatio, 2)
      sky.width = width * scale
      sky.height = height * scale
      sky.style.left = r.left + 'px'
      sky.style.top = r.top + 'px'
      sky.style.width = width + 'px'
      sky.style.height = height + 'px'
      c.scale(scale, scale)
      ridge.width = track.clientWidth * scale
      ridge.height = 20 * scale
      b.scale(scale, scale)
      if (reduce) draw(0)
    }
    function snowbank() {
      b.clearRect(0, 0, track.clientWidth, 20)
      b.fillStyle = '#fff'
      b.beginPath()
      b.moveTo(0, 20)
      heights.forEach((h, i) => b.lineTo((i * track.clientWidth) / 149, 20 - h))
      b.lineTo(track.clientWidth, 20)
      b.fill()
    }
    function draw(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      wind += (goal - wind) * dt * 3
      c.clearRect(0, 0, width, height)
      for (const f of flakes) {
        const wave = Math.sin(now * 0.001 + f.phase)
        f.x = (1 + f.x + ((wave * 13 + wind * f.r + 6) * dt) / Math.max(width, 1)) % 1
        f.y += (dt * (19 + f.r * 18)) / Math.max(height, 1)
        if (f.y > 1) {
          f.y = 0
          f.x = Math.random()
        }
        c.fillStyle = `rgba(255,255,255,${0.42 + f.r * 0.12 + wave * 0.09})`
        c.beginPath()
        c.arc(f.x * width, f.y * height, f.r, 0, Math.PI * 2)
        c.fill()
      }
      heights.forEach(
        (v, i) =>
          (heights[i] = Math.min(
            7 + Math.sin(i * 0.19) * 2 + Math.cos(i * 0.47),
            v + dt * Math.random() * 1.2,
          )),
      )
      snowbank()
      if (!reduce) frame = requestAnimationFrame(draw)
    }
    function sweep(e: PointerEvent) {
      const r = track.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width) * 149
      heights.forEach((v, i) => {
        if (Math.abs(i - x) < 7) heights[i] = Math.min(v, 1)
      })
      snowbank()
    }
    function down(e: PointerEvent) {
      pressed = true
      sweep(e)
    }
    function up() {
      pressed = false
    }
    function move(e: PointerEvent) {
      goal = (e.clientX / innerWidth - 0.5) * 32
      if (pressed) sweep(e)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(area)
    observer.observe(track)
    resize()
    if (!reduce) draw(0)
    track.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      track.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [])
  return (
    <>
      <canvas aria-hidden ref={scene} className="pointer-events-none fixed -z-10" />
      <canvas
        aria-hidden
        ref={bank}
        className="pointer-events-none absolute bottom-1 left-0 w-full h-5 rounded-b-lg drop-shadow-sm"
      />
    </>
  )
}
