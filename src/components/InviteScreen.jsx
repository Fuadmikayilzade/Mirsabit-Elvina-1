import React, { useState, useEffect, useRef } from 'react'
import { lanternDay, lanternNight, couple, venue } from '../assets'
import Countdown from './Countdown'
import RSVPCard from './RSVPCard'
import PhotoShare from './PhotoShare'
import VenueSection from './VenueSection'
import './InviteScreen.css'

function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const io = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target) }
      }),
      { threshold: 0.1 }
    )
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
}

export default function InviteScreen({ musicPlaying, onToggleMusic }) {
  const [dark, setDark] = useState(false)
  const [scratchDone, setScratchDone] = useState(false)
  const [showScrollHint, setShowScrollHint] = useState(true)
  const [showToggleHint, setShowToggleHint] = useState(true)
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const lastPos = useRef(null)
  const totalPx = useRef(0)
  const hasScratched = useRef(false)

  useScrollReveal()

  useEffect(() => {
    const id = setTimeout(() => setShowToggleHint(false), 3000)
    return () => clearTimeout(id)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 50) {
        setShowScrollHint(false)
        window.removeEventListener('scroll', onScroll)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const paint = () => {
      if (hasScratched.current) return // never redraw over the user's progress
      // Re-measure every time — the wrap's height depends on the aspect-ratio
      // reserved box, so this stays correct even before/after the photo loads.
      const w = canvas.offsetWidth
      const h = canvas.offsetHeight
      if (w === 0 || h === 0) return
      canvas.width = w
      canvas.height = h
      totalPx.current = w * h

      // Rich dark radial backdrop
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) / 1.15)
      g.addColorStop(0, '#241a10')
      g.addColorStop(0.6, '#170f09')
      g.addColorStop(1, '#0c0a08')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)

      // Scattered gold diamond texture
      ctx.fillStyle = 'rgba(212,176,106,0.13)'
      const step = 32
      for (let y = 12; y < h; y += step) {
        const rowOffset = (Math.round(y / step) % 2) * (step / 2)
        for (let x = 12; x < w; x += step) {
          ctx.save()
          ctx.translate(x + rowOffset, y)
          ctx.rotate(Math.PI / 4)
          ctx.fillRect(-3, -3, 6, 6)
          ctx.restore()
        }
      }

      // Double gold frame
      ctx.strokeStyle = 'rgba(212,176,106,0.5)'
      ctx.lineWidth = 1
      ctx.strokeRect(14.5, 14.5, w - 29, h - 29)
      ctx.strokeStyle = 'rgba(212,176,106,0.22)'
      ctx.strokeRect(20.5, 20.5, w - 41, h - 41)

      const cy = h / 2 - 6

      // Flourish lines flanking the monogram
      ctx.strokeStyle = 'rgba(212,176,106,0.6)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(w / 2 - 96, cy)
      ctx.lineTo(w / 2 - 38, cy)
      ctx.moveTo(w / 2 + 38, cy)
      ctx.lineTo(w / 2 + 96, cy)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(w / 2 - 34, cy, 2.5, 0, Math.PI * 2)
      ctx.arc(w / 2 + 34, cy, 2.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(212,176,106,0.75)'
      ctx.fill()

      // Monogram
      ctx.fillStyle = '#ecdcb2'
      ctx.font = '400 42px "Cormorant Garamond", serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('M  &  E', w / 2, cy)

      // Sub label
      ctx.fillStyle = 'rgba(212,176,106,0.85)'
      ctx.font = '11px "Cinzel", serif'
      ctx.fillText('C I Z A R A Q   A Ç I N', w / 2, cy + 36)
    }

    paint()
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(paint)
    }

    // Re-paint if the card's size ever changes (rotation, responsive breakpoints, etc.)
    const ro = new ResizeObserver(() => paint())
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [])


  const getPos = (e, canvas) => {
    const r = canvas.getBoundingClientRect()
    const t = e.touches ? e.touches[0] : e
    return { x: (t.clientX - r.left) * (canvas.width / r.width), y: (t.clientY - r.top) * (canvas.height / r.height) }
  }

  const draw = (pos) => {
    hasScratched.current = true
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    if (lastPos.current) ctx.moveTo(lastPos.current.x, lastPos.current.y)
    else ctx.moveTo(pos.x, pos.y)
    ctx.lineTo(pos.x, pos.y)
    ctx.lineWidth = 50
    ctx.lineCap = 'round'
    ctx.stroke()
    lastPos.current = pos
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let t = 0
    for (let i = 3; i < d.length; i += 4) if (d[i] < 128) t++
    if (t / totalPx.current > 0.58) setScratchDone(true)
  }

  const startScratch = (e) => {
    e.preventDefault()
    drawing.current = true
    lastPos.current = null
    draw(getPos(e, canvasRef.current))
  }

  const scratch = (e) => {
    if (!drawing.current) return
    e.preventDefault()
    draw(getPos(e, canvasRef.current))
  }

  const stopScratch = () => { drawing.current = false; lastPos.current = null }

  return (
    <div className="invite light">
      {/* Music button */}
      <button className="music-btn" onClick={onToggleMusic}>
        {musicPlaying ? '♪' : '♩'}
      </button>

      {/* ── HERO ─────────────────────────────── */}
      <section className="hero">
        <div className="hero-imgs">
          <img src={lanternDay}   alt="Mirsabit & Elvina" className={`hero-img ${!dark ? 'active' : ''}`} />
          <img src={lanternNight} alt="Mirsabit & Elvina" className={`hero-img ${dark  ? 'active' : ''}`} />

          {/* Toggle — emoji only */}
          <button
            className="toggle-btn"
            onClick={() => { setDark(d => !d); setShowToggleHint(false) }}
          >
            {dark ? '☀️' : '🌙'}
          </button>

          {/* Tap hint — shows for 3s so people notice the toggle exists */}
          <div className={`toggle-hint ${showToggleHint ? '' : 'hidden'}`} aria-hidden="true">
            <span className="toggle-hint-ring" />
            <span className="toggle-hint-finger">👆</span>
          </div>
        </div>

        <div className="hero-text reveal">
          <p className="pre-title">Toy Dəvətnaməsi</p>
          <div className="g-divider"><div className="g-diamond" /></div>
          <p className="hero-date">04 Sentyabr 2026 · Cümə günü, saat 18:00</p>
        </div>
      </section>

      {/* Fixed scroll-down indicator — visible until the user starts scrolling */}
      <div className={`scroll-hint ${showScrollHint ? '' : 'hidden'}`} aria-hidden="true">
        <span className="scroll-hint-label">Sürüşdürün</span>
        <div className="scroll-hint-circle">
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
            <path d="M12 3v16M12 19l-7-7M12 19l7-7" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div className="ornament reveal">✦ ✦ ✦</div>

      {/* ── COUNTDOWN ────────────────────────── */}
      <div className="section reveal">
        <p className="sec-label">Toya Qalan Vaxt</p>
        <Countdown />
      </div>

      <div className="ornament reveal">✦ ✦ ✦</div>

      {/* ── COUPLE SCRATCH ───────────────────── */}
      <div className="section reveal">
        <p className="sec-label">Gəlin &amp; Bəy</p>
        <div className="scratch-wrap">
          <img src={couple} alt="Mirsabit & Elvina" className="scratch-bg" />
          <canvas
            ref={canvasRef}
            className={`scratch-canvas ${scratchDone ? 'done' : ''}`}
            onMouseDown={startScratch} onMouseMove={scratch}
            onMouseUp={stopScratch} onMouseLeave={stopScratch}
            onTouchStart={startScratch} onTouchMove={scratch} onTouchEnd={stopScratch}
          />
          {scratchDone && <div className="scratch-badge">✦ Sevgi abidəsi ✦</div>}
        </div>
      </div>

      <div className="ornament reveal">✦ ✦ ✦</div>

      {/* ── INVITATION LINE ──────────────────── */}
      <div className="section reveal invite-quote">
        <div className="g-divider"><div className="g-diamond" /></div>
        <p className="invite-quote-text">
          Sizi böyük məmnuniyyət hissi ilə toy mərasimimizin
          sevincini bizimlə bölüşməyə dəvət edirik
        </p>
        <div className="g-divider"><div className="g-diamond" /></div>
      </div>

      <div className="ornament reveal">✦ ✦ ✦</div>

      {/* ── PHOTO SHARE ──────────────────────── */}
      <div className="reveal">
        <PhotoShare />
      </div>

      <div className="ornament reveal">✦ ✦ ✦</div>

      {/* ── RSVP ─────────────────────────────── */}
      <div className="reveal">
        <RSVPCard />
      </div>

      <div className="ornament reveal">✦ ✦ ✦</div>

      {/* ── VENUE ────────────────────────────── */}
      <div className="reveal">
        <VenueSection venueImg={venue} />
      </div>

      {/* ── FOOTER ───────────────────────────── */}
      <footer className="footer reveal">
        <div className="g-divider"><div className="g-diamond" /></div>
        <p className="footer-names">Mirsabit &amp; Elvina</p>
        <p className="footer-date">04 · IX · MMXXVI</p>
        <p className="footer-sub">Sizinlə bu xoşbəxt günü bölüşmək arzusundayıq</p>
      </footer>
    </div>
  )
}