import { useRef, useState, useEffect, useCallback } from 'react'
import ContentCard from './ContentCard'
import './ContentRow.css'

export default function ContentRow({ category, onPlay, onOpen, onToggleWatchlist, watchlist = [] }) {
  const viewportRef = useRef(null)
  const trackRef = useRef(null)
  const [offset, setOffset] = useState(0)
  const [maxOffset, setMaxOffset] = useState(0)

  // Compute how far we can scroll right
  const recalc = useCallback(() => {
    const vp = viewportRef.current
    const tr = trackRef.current
    if (!vp || !tr) return
    setMaxOffset(Math.max(0, tr.scrollWidth - vp.clientWidth))
  }, [])

  useEffect(() => {
    recalc()
    const ro = new ResizeObserver(recalc)
    if (trackRef.current) ro.observe(trackRef.current)
    return () => ro.disconnect()
  }, [recalc, category.items])

  const scroll = (dir) => {
    const vp = viewportRef.current
    if (!vp) return
    const step = vp.clientWidth * 0.78
    setOffset(prev => {
      const next = dir === 'right' ? prev + step : prev - step
      return Math.max(0, Math.min(maxOffset, next))
    })
  }

  const canLeft  = offset > 0
  const canRight = offset < maxOffset

  return (
    <section className="row">
      <h2 className="row__title">{category.title}</h2>

      <div className="row__outer">
        {canLeft && (
          <button className="row__arrow row__arrow--left" onClick={() => scroll('left')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
        )}

        {/* Viewport: clips horizontally but allows hover panels below via clip-path */}
        <div ref={viewportRef} className="row__viewport">
          <div
            ref={trackRef}
            className="row__track"
            style={{ transform: `translateX(-${offset}px)` }}
          >
            {category.items.map((item, idx) => (
              <ContentCard
                key={item.id}
                item={item}
                index={idx}
                onPlay={onPlay}
                onOpen={onOpen}
                onToggleWatchlist={onToggleWatchlist}
                inWatchlist={watchlist.includes(item.id)}
              />
            ))}
          </div>
        </div>

        {canRight && (
          <button className="row__arrow row__arrow--right" onClick={() => scroll('right')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        )}
      </div>
    </section>
  )
}
