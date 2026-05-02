import { useState } from 'react'
import './ContentCard.css'

const GRADIENTS = [
  'linear-gradient(160deg,#0f2027 0%,#203a43 60%,#2c5364 100%)',
  'linear-gradient(160deg,#1a0533 0%,#2d1b69 60%,#6d28d9 100%)',
  'linear-gradient(160deg,#0d0d0d 0%,#1c1c1c 50%,#e50914 100%)',
  'linear-gradient(160deg,#0a1628 0%,#1e3a5f 60%,#1d4ed8 100%)',
  'linear-gradient(160deg,#0f1923 0%,#1a3a2a 60%,#16a34a 100%)',
  'linear-gradient(160deg,#1a0f00 0%,#3a2000 60%,#d97706 100%)',
]

function CardFallback({ title, index, isSeries, episodeCount }) {
  return (
    <div className="card__fallback" style={{ background: GRADIENTS[index % GRADIENTS.length] }}>
      <div className="card__fallback-icon">
        {isSeries
          ? <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5"><rect x="2" y="7" width="20" height="13" rx="2"/><path d="M16 3 8 3M12 3v4"/><path d="M8 12h8M8 16h5"/></svg>
          : <svg width="28" height="28" viewBox="0 0 24 24" fill="rgba(255,255,255,0.2)"><polygon points="5,3 19,12 5,21"/></svg>
        }
      </div>
      <span className="card__fallback-title">{title}</span>
      {isSeries && <span className="card__fallback-eps">{episodeCount} Episodes</span>}
    </div>
  )
}

export default function ContentCard({ item, onPlay, onOpen, onToggleWatchlist, inWatchlist = false, index = 0 }) {
  const [imgState, setImgState] = useState('hq')
  const thumbId = item.thumbnail || item.youtubeId

  const thumbSrc =
    imgState === 'hq' ? `https://img.youtube.com/vi/${thumbId}/maxresdefault.jpg` :
    imgState === 'sd' ? `https://img.youtube.com/vi/${thumbId}/hqdefault.jpg` :
    null

  const handleError = () => imgState === 'hq' ? setImgState('sd') : setImgState('failed')

  // YouTube returns a valid 120×90 grey image for missing/invalid videos, never 404s
  const handleLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget
    if (naturalWidth <= 120 && naturalHeight <= 90) {
      imgState === 'hq' ? setImgState('sd') : setImgState('failed')
    }
  }

  const handleClick = () => item.type === 'series' ? onOpen(item) : onPlay(item)
  const isFailed = imgState === 'failed' || !thumbId

  return (
    <div className="card" onClick={handleClick}>
      {/* Thumbnail */}
      <div className="card__thumb">
        {isFailed
          ? <CardFallback title={item.title} index={index} isSeries={item.type === 'series'} episodeCount={item.episodes?.length} />
          : <img src={thumbSrc} alt={item.title} onError={handleError} onLoad={handleLoad} loading="lazy" />
        }
        {item.type === 'series' && (
          <div className="card__series-badge">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M4 6h16v2H4zm2 5h12v2H6zm3 5h6v2H9z"/></svg>
            {item.episodes?.length} eps
          </div>
        )}
      </div>

      {/* Minimal Netflix-style hover panel */}
      <div className="card__hover-panel">
        <div className="card__hover-actions">
          <button
            className="card__btn card__btn--play"
            onClick={e => { e.stopPropagation(); item.type === 'series' ? onOpen(item) : onPlay(item) }}
            title="Play"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
          </button>
          <button
            className={`card__btn ${inWatchlist ? 'card__btn--in-list' : ''}`}
            title={inWatchlist ? 'Remove from My List' : 'Add to My List'}
            onClick={e => { e.stopPropagation(); onToggleWatchlist?.(item) }}
          >
            {inWatchlist
              ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
              : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            }
          </button>
          <button className="card__btn" title="Rate" onClick={e => e.stopPropagation()}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
          </button>
          <button
            className="card__btn card__btn--info"
            title="More info"
            onClick={e => { e.stopPropagation(); onOpen(item) }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
        </div>

        <div className="card__hover-title">{item.title}</div>

        <div className="card__hover-meta">
          <span className="card__match">
            {item.rating >= 9.5 ? '★ Top Pick' : `${item.rating?.toFixed(1) || '9.5'} ★`}
          </span>
          <span>{item.year}</span>
          {item.type === 'series'
            ? <span>{item.episodes?.length} Episodes</span>
            : item.duration && <span>{item.duration}</span>
          }
        </div>

        <div className="card__hover-tags">
          {item.tags?.slice(0, 3).map((tag, i) => (
            <span key={tag}>
              {i > 0 && <span className="card__dot">•</span>}
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
