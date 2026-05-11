import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Terminal, MessageSquare, Database, History, LogOut, Shield, ChevronRight } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import clsx from 'clsx'

const navItems = [
  { to: '/chat', icon: MessageSquare, label: 'Query Chat' },
  { to: '/schema', icon: Database, label: 'Schema Explorer' },
  { to: '/history', icon: History, label: 'Query History' },
]

export default function Sidebar() {
  const { user, logout, isAdmin } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <aside className="flex flex-col w-56 h-screen border-r shrink-0"
      style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>

      {/* Logo */}
      <div className="flex items-center gap-2.5 px-4 py-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="p-1.5 rounded-lg" style={{ background: 'var(--accent)' }}>
          <Terminal size={16} className="text-white" />
        </div>
        <div>
          <div className="text-sm font-bold font-display" style={{ color: 'var(--text-primary)' }}>NL2SQL</div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Studio</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group',
              isActive
                ? 'text-white'
                : 'hover:bg-white/5'
            )}
            style={({ isActive }) => isActive ? {
              background: 'rgba(99,102,241,0.2)',
              color: '#a5b4fc',
              borderLeft: '2px solid var(--accent)',
            } : { color: 'var(--text-secondary)' }}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}

        {isAdmin() && (
          <NavLink
            to="/admin"
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
              isActive ? 'text-red-300' : ''
            )}
            style={({ isActive }) => isActive ? {
              background: 'rgba(239,68,68,0.1)',
              color: '#fca5a5',
            } : { color: 'var(--text-secondary)' }}
          >
            <Shield size={16} />
            Admin Panel
          </NavLink>
        )}
      </nav>

      {/* User */}
      <div className="border-t p-3" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg mb-1"
          style={{ background: 'var(--bg-elevated)' }}>
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
            style={{ background: 'var(--accent)', color: 'white' }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>{user?.name}</div>
            <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{user?.role}</div>
          </div>
          <span className={`tag ${user?.role === 'admin' ? 'tag-admin' : 'tag-viewer'}`}>
            {user?.role}
          </span>
        </div>
        <button onClick={handleLogout}
          className="btn-ghost w-full flex items-center gap-2 justify-center text-xs py-2"
          style={{ color: 'var(--text-muted)' }}>
          <LogOut size={13} />
          Sign out
        </button>
      </div>
    </aside>
  )
}
