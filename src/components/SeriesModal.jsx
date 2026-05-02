import { useState, useEffect } from 'react'
import './SeriesModal.css'

export default function SeriesModal({ series, onClose, onPlayEpisode }) {
  const [selectedEp, setSelectedEp] = useState(null)
  const [imgError, setImgError] = useState(false)

  const thumbId = series.thumbnail || series.episodes?.[0]?.youtubeId
  const thumb = imgError
    ? `https://img.youtube.com/vi/${thumbId}/hqdefault.jpg`
    : `https://img.youtube.com/vi/${thumbId}/maxresdefault.jpg`

  useEffect(() => {
    const handleKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const handlePlayEp = (ep) => {
    onPlayEpisode({ ...ep, title: ep.title, rating: series.rating, tags: series.tags, year: series.year })
    onClose()
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="series-modal" onClick={e => e.stopPropagation()}>
        {/* Hero banner */}
        <div className="series-modal__hero">
          <img
            src={thumb}
            alt={series.title}
            onError={() => setImgError(true)}
          />
          <div className="series-modal__hero-gradient" />
          <button className="video-modal__close series-modal__close" onClick={onClose}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
          <div className="series-modal__hero-content">
            <h2 className="series-modal__title">{series.title}</h2>
            <div className="series-modal__meta">
              <span className="match-high" style={{fontWeight:700}}>★ {series.rating?.toFixed(1)}</span>
              <span style={{color:'#ccc'}}>{series.year}</span>
              <span style={{color:'#ccc'}}>{series.episodes?.length} Episodes</span>
            </div>
            <div className="series-modal__hero-actions">
              <button
                className="hero__btn hero__btn--play"
                style={{fontSize:'14px',padding:'10px 20px'}}
                onClick={() => handlePlayEp(series.episodes[0])}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5,3 19,12 5,21"/>
                </svg>
                Play Episode 1
              </button>
            </div>
          </div>
        </div>

        {/* Info section */}
        <div className="series-modal__body">
          <div className="series-modal__description-row">
            <p className="series-modal__description">{series.description}</p>
            <div className="series-modal__tags">
              {series.tags?.map(tag => <span key={tag} className="tag">{tag}</span>)}
            </div>
          </div>

          {/* Episodes list */}
          <div className="series-modal__episodes">
            <h3 className="series-modal__episodes-title">
              Episodes
              <span>{series.episodes?.length} Episodes</span>
            </h3>

            <div className="series-modal__ep-list">
              {series.episodes?.map((ep) => (
                <div
                  key={ep.ep}
                  className={`ep-row ${selectedEp === ep.ep ? 'ep-row--selected' : ''}`}
                  onClick={() => setSelectedEp(ep.ep)}
                >
                  <div className="ep-row__number">{ep.ep}</div>

                  <div className="ep-row__thumb" onClick={() => handlePlayEp(ep)}>
                    <EpThumb youtubeId={ep.youtubeId} title={ep.title} />
                    <div className="ep-row__thumb-overlay">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                        <polygon points="5,3 19,12 5,21"/>
                      </svg>
                    </div>
                  </div>

                  <div className="ep-row__info">
                    <div className="ep-row__title-line">
                      <span className="ep-row__title">{ep.title}</span>
                      <span className="ep-row__duration">{ep.duration}</span>
                    </div>
                    <p className="ep-row__desc">{ep.description}</p>
                  </div>

                  <button
                    className="ep-row__play-btn"
                    onClick={(e) => { e.stopPropagation(); handlePlayEp(ep) }}
                    title="Play episode"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="5,3 19,12 5,21"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function EpThumb({ youtubeId, title }) {
  const [state, setState] = useState('hq')
  const src =
    state === 'hq' ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` :
    state === 'sd' ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : null

  const handleLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget
    if (naturalWidth <= 120 && naturalHeight <= 90) {
      state === 'hq' ? setState('sd') : setState('failed')
    }
  }

  if (state === 'failed' || !src) {
    return (
      <div style={{width:'100%',height:'100%',background:'linear-gradient(135deg,#1a1a2e,#0f3460)',display:'flex',alignItems:'center',justifyContent:'center'}}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5">
          <polygon points="5,3 19,12 5,21"/>
        </svg>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={title}
      onError={() => state === 'hq' ? setState('sd') : setState('failed')}
      onLoad={handleLoad}
      loading="lazy"
    />
  )
}
