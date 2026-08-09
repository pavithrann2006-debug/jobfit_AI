import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import Sidebar from './components/Sidebar'

// Pages
import Dashboard from './pages/Dashboard'
import ResumeAnalyzer from './pages/ResumeAnalyzer'
import JobMatch from './pages/JobMatch'
import Roadmap from './pages/Roadmap'
import AIWriter from './pages/AIWriter'
import MockInterview from './pages/MockInterview'
import CareerChat from './pages/CareerChat'
import ProfileAnalyzer from './pages/ProfileAnalyzer'
import JobTracker from './pages/JobTracker'
import CommunityHub from './pages/CommunityHub'
import RecruiterTools from './pages/RecruiterTools'
import SalaryInsights from './pages/SalaryInsights'
import AuthPage from './pages/AuthPage'

import { Bell, Search, User, Zap } from 'lucide-react'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) {
    return <Navigate to="/login" replace />
  }
  return children
}

function PublicRoute({ children }) {
  const { user } = useAuth()
  if (user) {
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function HomeRedirect() {
  const { user } = useAuth()
  return <Navigate to={user ? '/dashboard' : '/login'} replace />
}

function MainLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const { user } = useAuth()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <Sidebar collapsed={collapsed} onCollapse={() => setCollapsed(!collapsed)} />

      {/* Main Content Area */}
      <div style={{
        flex: 1,
        marginLeft: collapsed ? 72 : 256,
        transition: 'margin-left 0.3s cubic-bezier(0.4,0,0.2,1)',
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
      }}>
        {/* Top Header */}
        <header style={{
          height: 64,
          borderBottom: '1px solid var(--border)',
          background: 'rgba(13, 13, 38, 0.7)',
          backdropFilter: 'blur(16px)',
          display: 'flex',
          alignItems: 'center',
          justify: 'space-between',
          padding: '0 2rem',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              JobFit AI Workspace
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="badge badge-purple" style={{ padding: '0.35rem 0.75rem' }}>
              <Zap size={14} fill="#a78bfa" color="#a78bfa" /> Pro AI Plan
            </div>

            {user && (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                background: 'var(--bg-card)', padding: '0.35rem 0.75rem',
                borderRadius: 20, border: '1px solid var(--border)',
              }}>
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #7c3aed, #3b82f6)',
                  color: 'white', fontWeight: 700, fontSize: '0.8rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {user.full_name ? user.full_name[0].toUpperCase() : 'U'}
                </div>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {user.full_name}
                </span>
              </div>
            )}
          </div>
        </header>

        {/* View Content */}
        <main style={{ flex: 1 }}>
          {children}
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<PublicRoute><AuthPage mode="login" /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><AuthPage mode="register" /></PublicRoute>} />

          {/* Protected Application Routes */}
          <Route path="/dashboard" element={<ProtectedRoute><MainLayout><Dashboard /></MainLayout></ProtectedRoute>} />
          <Route path="/resume" element={<ProtectedRoute><MainLayout><ResumeAnalyzer /></MainLayout></ProtectedRoute>} />
          <Route path="/job-match" element={<ProtectedRoute><MainLayout><JobMatch /></MainLayout></ProtectedRoute>} />
          <Route path="/roadmap" element={<ProtectedRoute><MainLayout><Roadmap /></MainLayout></ProtectedRoute>} />
          <Route path="/ai-writer" element={<ProtectedRoute><MainLayout><AIWriter /></MainLayout></ProtectedRoute>} />
          <Route path="/interview" element={<ProtectedRoute><MainLayout><MockInterview /></MainLayout></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><MainLayout><CareerChat /></MainLayout></ProtectedRoute>} />
          <Route path="/github-linkedin" element={<ProtectedRoute><MainLayout><ProfileAnalyzer /></MainLayout></ProtectedRoute>} />
          <Route path="/tracker" element={<ProtectedRoute><MainLayout><JobTracker /></MainLayout></ProtectedRoute>} />
          <Route path="/community" element={<ProtectedRoute><MainLayout><CommunityHub /></MainLayout></ProtectedRoute>} />
          <Route path="/recruiter" element={<ProtectedRoute><MainLayout><RecruiterTools /></MainLayout></ProtectedRoute>} />
          <Route path="/salary" element={<ProtectedRoute><MainLayout><SalaryInsights /></MainLayout></ProtectedRoute>} />

          {/* Fallback Redirection */}
          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<HomeRedirect />} />
        </Routes>
      </Router>
    </AuthProvider>
  )
}
