import React, { useState, useRef, useEffect } from 'react'
import './EnvelopeScreen.css'

export default function EnvelopeScreen({ onOpen }) {
  const videoRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.load()
    const ok = () => setLoaded(true)
    v.addEventListener('canplaythrough', ok)
    v.addEventListener('loadeddata', ok)
    return () => {
      v.removeEventListener('canplaythrough', ok)
      v.removeEventListener('loadeddata', ok)
    }
  }, [])

  const handleTap = () => {
    if (exiting || playing) return
    const p = videoRef.current?.play()
    if (p && typeof p.catch === 'function') {
      p.catch(() => handleEnded()) // video missing/blocked — don't get stuck
    }
    setPlaying(true)
  }

  const handleEnded = () => {
    if (exiting) return
    setExiting(true)
    setTimeout(() => onOpen(), 700)
  }

  return (
    <div className={`env-screen${exiting ? ' exit' : ''}`} onClick={handleTap}>
      <video
        ref={videoRef}
        src="/video.mp4"
        playsInline
        muted={false}
        preload="auto"
        webkit-playsinline="true"
        className="env-video"
        onEnded={handleEnded}
        onError={handleEnded}
      />
      {!loaded && (
        <div className="env-spinner-wrap"><div className="env-spinner" /></div>
      )}
      <div className="env-hint">
        <span className="env-orn">✦</span>
        <span>{loaded ? (playing ? '' : 'Toxunun') : 'Yüklənir...'}</span>
        <span className="env-orn">✦</span>
      </div>
    </div>
  )
}