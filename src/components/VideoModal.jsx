import { useEffect } from 'react'
import './VideoModal.css'

export default function VideoModal({ item, onClose }) {
  const youtubeId = item.youtubeId || (item.episodes?.[0]?.youtubeId)

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="overlay" onClick={onClose}>
      <div className="video-modal" onClick={e => e.stopPropagation()}>
        <button className="video-modal__close" onClick={onClose}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        <div className="video-modal__player">
          <iframe
            src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={item.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>

        <div className="video-modal__info">
          <h2 className="video-modal__title">{item.title}</h2>
          <div className="video-modal__meta">
            <span className="match-high" style={{fontWeight:700}}>★ {item.rating?.toFixed(1) || '9.5'}</span>
            <span style={{color:'var(--text-secondary)'}}>{item.year}</span>
            {item.duration && <span style={{color:'var(--text-secondary)'}}>{item.duration}</span>}
            <a
              href={`https://www.youtube.com/watch?v=${youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="video-modal__yt-link"
            >
              Open on YouTube ↗
            </a>
          </div>
          <p className="video-modal__description">{item.description}</p>
          <div className="video-modal__tags">
            {item.tags?.map(tag => <span key={tag} className="tag">{tag}</span>)}
          </div>
        </div>
      </div>
    </div>
  )
}
