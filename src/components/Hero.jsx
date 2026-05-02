import { useState } from 'react'
import './Hero.css'

export default function Hero({ content, onPlay, onMoreInfo }) {
  const [imgState, setImgState] = useState('max')
  const thumbSrc =
    imgState === 'max' ? `https://img.youtube.com/vi/${content.youtubeId}/maxresdefault.jpg` :
    imgState === 'hq'  ? `https://img.youtube.com/vi/${content.youtubeId}/hqdefault.jpg` :
    null

  const handleImgError = () => {
    if (imgState === 'max') setImgState('hq')
    else setImgState('failed')
  }

  const handleImgLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.currentTarget
    if (naturalWidth <= 120 && naturalHeight <= 90) {
      imgState === 'max' ? setImgState('hq') : setImgState('failed')
    }
  }

  return (
    <section className="hero">
      <div className="hero__backdrop">
        {imgState !== 'failed' && thumbSrc ? (
          <img
            src={thumbSrc}
            alt={content.title}
            className="hero__bg-img"
            onError={handleImgError}
            onLoad={handleImgLoad}
          />
        ) : (
          <div className="hero__bg-fallback" />
        )}
        <div className="hero__gradient-bottom" />
        <div className="hero__gradient-left" />
      </div>

      <div className="hero__content">
        <div className="hero__meta">
          <span className="hero__category-badge">{content.category}</span>
        </div>
        <h1 className="hero__title">{content.title}</h1>

        <div className="hero__stats">
          <span className="match-high hero__match">{content.match}% Match</span>
          <span className="hero__year">{content.year}</span>
          <span className="hero__duration">{content.duration}</span>
          <span className="hero__rating">
            ★ {content.rating || '9.8'}
          </span>
        </div>

        <p className="hero__description">{content.description}</p>

        <div className="hero__tags">
          {content.tags.map(tag => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>

        <div className="hero__actions">
          <button className="hero__btn hero__btn--play" onClick={() => onPlay(content)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5,3 19,12 5,21"/>
            </svg>
            Play
          </button>
          <button className="hero__btn hero__btn--info" onClick={() => onMoreInfo(content)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="8" strokeLinecap="round"/>
              <line x1="12" y1="12" x2="12" y2="16"/>
            </svg>
            More Info
          </button>
        </div>
      </div>
    </section>
  )
}
