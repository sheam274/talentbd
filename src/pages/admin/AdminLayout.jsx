import React, { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Briefcase, Users, BookOpen,
  LogOut, Menu, X, Zap, ChevronRight
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import './Admin.css'

const NAV = [
  { to: '/admin',        label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/jobs',   label: 'Jobs',       icon: Briefcase },
  { to: '/admin/users',  label: 'Users',      icon: Users },
  { to: '/admin/videos', label: 'Videos',     icon: BookOpen },
]

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const { userProfile, logout }   = useAuth()
  const navigate                  = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className={`admin-shell ${collapsed ? 'admin-shell--collapsed' : ''}`}>
      {/* ── Sidebar ── */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__top">
          <div className="admin-sidebar__logo">
            <div className="admin-logo-icon"><Zap size={14} /></div>
            {!collapsed && <span>Talent<strong>BD</strong></span>}
          </div>
          <button
            className="admin-sidebar__toggle"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            {collapsed ? <ChevronRight size={16} /> : <Menu size={16} />}
          </button>
        </div>

        {!collapsed && (
          <div className="admin-sidebar__label">Admin Panel</div>
        )}

        <nav className="admin-sidebar__nav">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `admin-nav-link ${isActive ? 'admin-nav-link--active' : ''}`
              }
              title={collapsed ? label : undefined}
            >
              <Icon size={18} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar__bottom">
          {!collapsed && userProfile && (
            <div className="admin-sidebar__user">
              <div className="admin-user-avatar">
                {userProfile.name?.charAt(0).toUpperCase()}
              </div>
              <div className="admin-user-info">
                <span className="admin-user-name">{userProfile.name}</span>
                <span className="admin-user-role">Administrator</span>
              </div>
            </div>
          )}
          <button className="admin-logout-btn" onClick={handleLogout} title="Sign out">
            <LogOut size={16} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  )
}
