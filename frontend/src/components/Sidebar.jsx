import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  LayoutDashboard, FileText, Briefcase, Map, Wand2,
  Video, MessageSquare, GitBranch, Target, Users, UserSearch,
  DollarSign, LogOut, Zap, ChevronRight, Settings
} from 'lucide-react'

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    ]
  },
  {
    label: 'Career Tools',
    items: [
      { to: '/resume', icon: FileText, label: 'Resume Analyzer' },
      { to: '/job-match', icon: Briefcase, label: 'Job Matching' },
      { to: '/roadmap', icon: Map, label: 'Learning Roadmap' },
      { to: '/ai-writer', icon: Wand2, label: 'AI Writing Tools' },
    ]
  },
  {
    label: 'Practice',
    items: [
      { to: '/interview', icon: Video, label: 'Mock Interview' },
      { to: '/chat', icon: MessageSquare, label: 'Career Chat AI' },
    ]
  },
  {
    label: 'Analytics',
    items: [
      { to: '/github-linkedin', icon: GitBranch, label: 'Profile Analyzer' },
      { to: '/salary', icon: DollarSign, label: 'Salary Insights' },
    ]
  },
  {
    label: 'Manage',
    items: [
      { to: '/tracker', icon: Target, label: 'Job Tracker' },
      { to: '/community', icon: Users, label: 'Community Hub' },
      { to: '/recruiter', icon: UserSearch, label: 'Recruiter Tools' },
    ]
  },
]

export default function Sidebar({ collapsed, onCollapse }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside style={{
      width: collapsed ? 72 : 256,
      transition: 'width 0.3s cubic-bezier(0.4,0,0.2,1)',
      background: 'var(--bg-secondary)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 40,
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        padding: '1.25rem 1rem',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        minHeight: 64,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: 'linear-gradient(135deg, #7c3aed, #3b82f6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(124,58,237,0.4)',
        }}>
          <Zap size={18} fill="white" color="white" />
        </div>
        {!collapsed && (
          <span style={{ fontFamily: 'Outfit, sans-serif', fontWeight: 900, fontSize: '1.1rem', whiteSpace: 'nowrap' }}>
            <span className="gradient-text">JobFit</span> AI
          </span>
        )}
        <button onClick={onCollapse} style={{
          marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--text-muted)', padding: 4, borderRadius: 6,
          display: 'flex', alignItems: 'center',
          transform: collapsed ? 'rotate(0deg)' : 'rotate(180deg)',
          transition: 'transform 0.3s ease',
        }}>
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 0.5rem', scrollbarWidth: 'none' }}>
        {navGroups.map((group) => (
          <div key={group.label} style={{ marginBottom: '1.25rem' }}>
            {!collapsed && (
              <p style={{
                fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em',
                color: 'var(--text-muted)', textTransform: 'uppercase',
                padding: '0 0.5rem', marginBottom: '0.4rem',
              }}>{group.label}</p>
            )}
            {group.items.map(({ to, icon: Icon, label }) => (
              <NavLink key={to} to={to} style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.55rem 0.75rem', borderRadius: 10,
                marginBottom: 2, textDecoration: 'none',
                fontSize: '0.875rem', fontWeight: 500,
                transition: 'all 0.2s ease',
                justifyContent: collapsed ? 'center' : 'flex-start',
                background: isActive ? 'rgba(124,58,237,0.18)' : 'transparent',
                color: isActive ? '#a78bfa' : 'var(--text-secondary)',
                borderLeft: isActive && !collapsed ? '3px solid #7c3aed' : '3px solid transparent',
              })} title={collapsed ? label : undefined}>
                <Icon size={18} style={{ flexShrink: 0 }} />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* User + Logout */}
      <div style={{ padding: '0.75rem 0.5rem', borderTop: '1px solid var(--border)' }}>
        {!collapsed && user && (
          <div style={{
            padding: '0.6rem 0.75rem', borderRadius: 10, marginBottom: 6,
            background: 'var(--bg-card)',
          }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.full_name}
            </p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.email}
            </p>
          </div>
        )}
        <button onClick={handleLogout} style={{
          display: 'flex', alignItems: 'center', gap: '0.75rem',
          width: '100%', padding: '0.55rem 0.75rem', borderRadius: 10,
          background: 'none', border: 'none', cursor: 'pointer',
          color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 500,
          justifyContent: collapsed ? 'center' : 'flex-start',
          transition: 'all 0.2s ease',
        }}
          onMouseEnter={e => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.background = 'rgba(244,63,94,0.1)' }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none' }}>
          <LogOut size={18} />
          {!collapsed && 'Sign Out'}
        </button>
      </div>
    </aside>
  )
}
