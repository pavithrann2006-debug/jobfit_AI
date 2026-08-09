import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { Eye, EyeOff, Zap, ArrowRight, CheckCircle } from 'lucide-react'

const features = [
  'AI-powered Resume Analysis & ATS Scoring',
  'Semantic Job Matching Engine',
  'Personalized Learning Roadmaps',
  'Mock Interview with Facial Analytics',
  'GitHub & LinkedIn Profile Analyzer',
  'AI Cover Letter & Bullet Rewriter',
]

export default function AuthPage({ mode = 'login' }) {
  const { login, register, loading } = useAuth()
  const navigate = useNavigate()
  const isLogin = mode === 'login'

  const [formData, setFormData] = useState({
    full_name: '', email: '', password: '', education: '', target_role: 'Software Engineer',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => setFormData(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const result = isLogin
      ? await login(formData.email, formData.password)
      : await register(formData)

    if (result.success) navigate('/dashboard')
    else setError(result.error)
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0d0d26 0%, #0f0f35 100%)' }}>
        <div className="orb" style={{ width: 400, height: 400, background: '#7c3aed', top: -100, left: -100 }} />
        <div className="orb" style={{ width: 300, height: 300, background: '#3b82f6', bottom: 50, right: -50 }} />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}>
              <Zap size={20} fill="white" color="white" />
            </div>
            <span className="text-xl font-black" style={{ fontFamily: 'Outfit, sans-serif' }}>
              <span className="gradient-text">JobFit</span> AI
            </span>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Intelligent Career Success Platform</p>
        </div>

        <div className="relative z-10 space-y-4">
          <h1 className="text-4xl font-black leading-tight" style={{ fontFamily: 'Outfit, sans-serif', color: 'var(--text-primary)' }}>
            Land Your<br />
            <span className="gradient-text">Dream Role</span><br />
            With AI.
          </h1>
          <p className="text-base" style={{ color: 'var(--text-secondary)', maxWidth: 360 }}>
            The most comprehensive AI-powered career platform. From resume optimization to mock interviews — we've got you covered.
          </p>
          <div className="space-y-2.5 pt-2">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <CheckCircle size={16} style={{ color: '#10b981', flexShrink: 0 }} />
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{f}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-4">
          <div className="flex -space-x-2">
            {['🧑‍💻','👩‍💼','🧑‍🎓','👩‍🔬'].map((e, i) => (
              <div key={i} className="w-8 h-8 rounded-full flex items-center justify-center text-sm border-2"
                style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>{e}</div>
            ))}
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>12,400+</strong> career goals achieved
          </p>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}>
              <Zap size={16} fill="white" color="white" />
            </div>
            <span className="font-black text-lg gradient-text" style={{ fontFamily: 'Outfit, sans-serif' }}>JobFit AI</span>
          </div>

          <div className="fade-in-up">
            <h2 className="text-3xl font-black mb-1" style={{ fontFamily: 'Outfit, sans-serif' }}>
              {isLogin ? 'Welcome back' : 'Get started free'}
            </h2>
            <p className="mb-8" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
              <Link to={isLogin ? '/register' : '/login'}
                className="font-semibold" style={{ color: 'var(--accent-violet)' }}>
                {isLogin ? 'Create one' : 'Sign in'}
              </Link>
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-lg text-sm font-medium"
                style={{ background: 'rgba(244,63,94,0.15)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.3)' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="form-label">Full Name</label>
                  <input className="input-field" type="text" name="full_name" placeholder="John Doe"
                    value={formData.full_name} onChange={handleChange} required />
                </div>
              )}
              <div>
                <label className="form-label">Email Address</label>
                <input className="input-field" type="email" name="email" placeholder="john@example.com"
                  value={formData.email} onChange={handleChange} required />
              </div>
              <div>
                <label className="form-label">Password</label>
                <div className="relative">
                  <input className="input-field pr-12" type={showPassword ? 'text' : 'password'}
                    name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
                  <button type="button" onClick={() => setShowPassword(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                    style={{ color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer' }}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              {!isLogin && (
                <>
                  <div>
                    <label className="form-label">Target Role</label>
                    <input className="input-field" type="text" name="target_role"
                      placeholder="e.g. Software Engineer, Data Scientist"
                      value={formData.target_role} onChange={handleChange} />
                  </div>
                  <div>
                    <label className="form-label">Education (optional)</label>
                    <input className="input-field" type="text" name="education"
                      placeholder="e.g. B.Tech Computer Science, IIT Delhi"
                      value={formData.education} onChange={handleChange} />
                  </div>
                </>
              )}

              <button type="submit" className="btn-primary w-full justify-center py-3 mt-2"
                disabled={loading}>
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25" />
                      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                    </svg>
                    {isLogin ? 'Signing in...' : 'Creating account...'}
                  </span>
                ) : (
                  <>
                    {isLogin ? 'Sign In' : 'Create Account'}
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
