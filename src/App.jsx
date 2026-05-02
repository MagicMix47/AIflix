import { useState, useMemo, useEffect, useCallback } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ContentRow from './components/ContentRow'
import VideoModal from './components/VideoModal'
import SeriesModal from './components/SeriesModal'
import AuthModal from './components/AuthModal'
import { heroContent, categories } from './data/content'
import { useAuth } from './contexts/AuthContext'
import { getWatchlist, addToWatchlist, removeFromWatchlist } from './lib/watchlist'
import './App.css'

export default function App() {
  const { user } = useAuth() ?? {}
  const [playingItem, setPlayingItem] = useState(null)
  const [openSeries,  setOpenSeries]  = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [showAuth,    setShowAuth]    = useState(false)
  const [watchlist,   setWatchlist]   = useState([])      // array of video_id strings
  const [myListItems, setMyListItems] = useState([])      // full item objects for My List row

  // Load watchlist from Supabase when user signs in
  useEffect(() => {
    if (!user) { setWatchlist([]); setMyListItems([]); return }
    getWatchlist(user.id).then(rows => {
      setWatchlist(rows.map(r => r.video_id))
      // rebuild item objects from categories for display
      const allItems = categories.flatMap(c => c.items)
      const saved = rows.map(r => allItems.find(i => i.id === r.video_id)).filter(Boolean)
      setMyListItems(saved)
    })
  }, [user])

  const toggleWatchlist = useCallback(async (item) => {
    if (!user) { setShowAuth(true); return }
    const inList = watchlist.includes(item.id)
    if (inList) {
      await removeFromWatchlist(user.id, item.id)
      setWatchlist(prev => prev.filter(id => id !== item.id))
      setMyListItems(prev => prev.filter(i => i.id !== item.id))
    } else {
      await addToWatchlist(user.id, item)
      setWatchlist(prev => [...prev, item.id])
      setMyListItems(prev => [item, ...prev])
    }
  }, [user, watchlist])

  const handlePlay = (item) => { setOpenSeries(null); setPlayingItem(item) }
  const handleOpen = (item) => item.type === 'series' ? setOpenSeries(item) : setPlayingItem(item)

  const displayCategories = useMemo(() => {
    const cats = [
      ...(myListItems.length ? [{ id: 'my-list', title: 'My List', items: myListItems }] : []),
      ...categories,
    ]
    if (!searchQuery.trim()) return cats
    const q = searchQuery.toLowerCase()
    return cats
      .map(cat => ({
        ...cat,
        items: cat.items.filter(item =>
          item.title.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q) ||
          item.tags?.some(t => t.toLowerCase().includes(q))
        ),
      }))
      .filter(cat => cat.items.length > 0)
  }, [searchQuery, myListItems])

  return (
    <div className="app">
      <Navbar onSearch={setSearchQuery} onSignInClick={() => setShowAuth(true)} />

      {!searchQuery && (
        <Hero content={heroContent} onPlay={handlePlay} onMoreInfo={handleOpen} />
      )}

      <main className={`app__main ${searchQuery ? 'app__main--searching' : ''}`}>
        {searchQuery && (
          <div className="search-header">
            <h2>Results for <em>"{searchQuery}"</em></h2>
          </div>
        )}

        {displayCategories.map(cat => (
          <ContentRow
            key={cat.id}
            category={cat}
            onPlay={handlePlay}
            onOpen={handleOpen}
            onToggleWatchlist={toggleWatchlist}
            watchlist={watchlist}
          />
        ))}

        {displayCategories.length === 0 && (
          <div className="no-results">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <p>No results for <strong>"{searchQuery}"</strong></p>
            <span>Try a different title, topic, or creator</span>
          </div>
        )}
      </main>

      <footer className="app__footer">
        <div className="footer__logo"><span style={{color:'var(--netflix-red)'}}>AI</span>flix</div>
        <p>Curated AI education — powered by YouTube</p>
        <p className="footer__sub">All videos link to their original creators on YouTube.</p>
      </footer>

      {playingItem && (
        <VideoModal item={playingItem} onClose={() => setPlayingItem(null)} />
      )}
      {openSeries && !playingItem && (
        <SeriesModal
          series={openSeries}
          onClose={() => setOpenSeries(null)}
          onPlayEpisode={ep => { setPlayingItem(ep); setOpenSeries(null) }}
        />
      )}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  )
}
