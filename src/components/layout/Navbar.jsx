import React, { useState, useEffect } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Briefcase, FileText, Search, BookOpen,
         Menu, X, Zap, Shield, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import './Navbar.css'

const NAV_LINKS = [
  { to: '/jobs',        label: 'Live Jobs',    icon: Briefcase },
  { to: '/cv-builder',  label: 'CV Builder',   icon: FileText  },
  { to: '/cv-analyzer', label: 'CV Analyzer',  icon: Search    },
  { to: '/learning',    label: 'Learning Hub', icon: BookOpen  },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const { user, userProfile, isAdmin, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setMenuOpen(false); setUserMenu(false) }, [location])

  const handleLogout = async () => { await logout(); navigate('/') }

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="navbar__inner container">
        <NavLink to="/" className="navbar__logo">
          <div className="navbar__logo-icon"><Zap size={16} /></div>
          <span>Talent<strong>BD</strong></span>
        </NavLink>

        <ul className="navbar__links">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink to={to} className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}>
                <Icon size={15} />{label}
              </NavLink>
            </li>
          ))}
          {isAdmin && (
            <li>
              <NavLink to="/admin" className={({ isActive }) => `navbar__link ${isActive ? 'navbar__link--active' : ''}`}>
                <Shield size={15} />Admin
              </NavLink>
            </li>
          )}
        </ul>

        <div className="navbar__actions">
          {user ? (
            <div className="navbar__user" onClick={() => setUserMenu(!userMenu)}>
              <div className="navbar__avatar">{userProfile?.name?.charAt(0).toUpperCase() || '?'}</div>
              <span className="navbar__username">{userProfile?.name?.split(' ')[0]}</span>
              {userMenu && (
                <div className="navbar__dropdown">
                  <div className="navbar__dropdown-header">
                    <strong>{userProfile?.name}</strong>
                    <span>{userProfile?.email}</span>
                  </div>
                  {isAdmin && (
                    <NavLink to="/admin" className="navbar__dropdown-item">
                      <Shield size={14} /> Admin Dashboard
                    </NavLink>
                  )}
                  <button className="navbar__dropdown-item navbar__dropdown-item--danger" onClick={handleLogout}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-ghost navbar__login">Sign In</NavLink>
              <NavLink to="/signup" className="btn btn-primary navbar__cta">Get Started</NavLink>
            </>
          )}
          <button className="navbar__hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="navbar__mobile">
          {NAV_LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `navbar__mobile-link ${isActive ? 'navbar__mobile-link--active' : ''}`}>
              <Icon size={16} />{label}
            </NavLink>
          ))}
          {isAdmin && <NavLink to="/admin" className="navbar__mobile-link"><Shield size={16} />Admin Panel</NavLink>}
          {user
            ? <button className="btn btn-ghost" style={{ justifyContent: 'flex-start', gap: 12 }} onClick={handleLogout}><LogOut size={16} />Sign Out</button>
            : <><NavLink to="/login" className="btn btn-outline">Sign In</NavLink><NavLink to="/signup" className="btn btn-primary">Get Started</NavLink></>
          }
        </div>
      )}
    </nav>
  )
}
