import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import './Navbar.css'

const NAV_LINKS = ['Home', 'AI Courses', 'Agents', 'Automation', 'Design', 'My List']

export default function Navbar({ onSearch, onSignInClick }) {
  const { user, signOut } = useAuth() ?? {}
  const [scrolled, setScrolled]     = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [menuOpen, setMenuOpen]     = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value)
    onSearch?.(e.target.value)
  }

  const avatarUrl  = user?.user_metadata?.avatar_url
  const avatarName = user?.user_metadata?.full_name || user?.email || ''

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__left">
        <div className="navbar__logo">
          <span className="logo-ai">AI</span>
          <span className="logo-flix">flix</span>
        </div>
        <ul className="navbar__links">
          {NAV_LINKS.map(link => (
            <li key={link}><a href="#" className="navbar__link">{link}</a></li>
          ))}
        </ul>
      </div>

      <div className="navbar__right">
        {/* Search */}
        <div className={`navbar__search ${searchOpen ? 'navbar__search--open' : ''}`}>
          <button className="navbar__icon-btn" onClick={() => setSearchOpen(v => !v)}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </button>
          {searchOpen && (
            <input
              autoFocus
              type="text"
              placeholder="Titles, topics, creators..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="navbar__search-input"
            />
          )}
        </div>

        {/* Auth */}
        {user ? (
          <div className="navbar__profile" onClick={() => setMenuOpen(v => !v)}>
            {avatarUrl
              ? <img src={avatarUrl} alt={avatarName} className="navbar__avatar-img" />
              : (
                <div className="navbar__avatar">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/>
                  </svg>
                </div>
              )
            }
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" style={{opacity:0.6}}>
              <path d="M7 10l5 5 5-5z"/>
            </svg>

            {menuOpen && (
              <div className="navbar__dropdown">
                <div className="navbar__dropdown-user">
                  {avatarName && <span className="navbar__dropdown-name">{avatarName.split(' ')[0]}</span>}
                  <span className="navbar__dropdown-email">{user.email}</span>
                </div>
                <hr className="navbar__dropdown-divider" />
                <button className="navbar__dropdown-item" onClick={signOut}>Sign out</button>
              </div>
            )}
          </div>
        ) : (
          <button className="navbar__signin-btn" onClick={onSignInClick}>Sign In</button>
        )}
      </div>
    </nav>
  )
}
