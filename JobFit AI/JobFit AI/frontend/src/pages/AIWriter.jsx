import { useState } from 'react'
import { aiWriterAPI } from '../services/api'
import { Wand2, FileText, RefreshCw, Copy, CheckCircle, Loader } from 'lucide-react'

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={handleCopy} className="btn-ghost" style={{ fontSize: '0.78rem' }}>
      {copied ? <><CheckCircle size={13} style={{ color: '#10b981' }} /> Copied!</> : <><Copy size={13} /> Copy</>}
    </button>
  )
}

export default function AIWriter() {
  const [activeTab, setActiveTab] = useState('bullet')

  // Bullet Rewriter
  const [bullet, setBullet] = useState({ weak_bullet: '', target_role: 'Software Engineer' })
  const [bulletResult, setBulletResult] = useState(null)
  const [bulletLoading, setBulletLoading] = useState(false)

  // Cover Letter
  const [clForm, setClForm] = useState({ company: '', role_title: '', job_description: '', user_notes: '' })
  const [clResult, setClResult] = useState(null)
  const [clLoading, setClLoading] = useState(false)

  const [error, setError] = useState('')

  const handleBulletRewrite = async () => {
    if (!bullet.weak_bullet.trim()) { setError('Please enter a bullet point to rewrite.'); return }
    setError('')
    setBulletLoading(true)
    try {
      const res = await aiWriterAPI.rewriteBullet(bullet)
      setBulletResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to rewrite. Please try again.')
    } finally {
      setBulletLoading(false)
    }
  }

  const handleCoverLetter = async () => {
    if (!clForm.company.trim() || !clForm.role_title.trim()) { setError('Company and role title are required.'); return }
    setError('')
    setClLoading(true)
    try {
      const res = await aiWriterAPI.generateCoverLetter(clForm)
      setClResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate cover letter.')
    } finally {
      setClLoading(false)
    }
  }

  const tabs = [
    { id: 'bullet', label: '⚡ Bullet Rewriter', icon: RefreshCw },
    { id: 'cover', label: '📄 Cover Letter', icon: FileText },
  ]

  return (
    <div style={{ padding: '2rem', maxWidth: 1000 }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title">AI Writing Tools</h1>
        <p className="section-subtitle">Transform weak resume bullets into powerful impact statements and craft tailored cover letters.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', padding: 4, borderRadius: 12, background: 'var(--bg-secondary)', width: 'fit-content' }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => { setActiveTab(tab.id); setError('') }}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: '0.875rem', fontWeight: 600, transition: 'all 0.2s ease',
              background: activeTab === tab.id ? 'linear-gradient(135deg, #7c3aed, #3b82f6)' : 'transparent',
              color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
              boxShadow: activeTab === tab.id ? '0 4px 12px rgba(124,58,237,0.3)' : 'none',
            }}>
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div style={{ marginBottom: '1rem', padding: '0.75rem 1rem', borderRadius: 8, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#fb7185', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {/* Bullet Rewriter */}
      {activeTab === 'bullet' && (
        <div style={{ display: 'grid', gridTemplateColumns: bulletResult ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
              <RefreshCw size={18} style={{ color: '#8b5cf6' }} /> Rewrite Resume Bullet
            </h2>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Target Role</label>
              <input className="input-field" value={bullet.target_role}
                onChange={e => setBullet(p => ({ ...p, target_role: e.target.value }))}
                placeholder="Software Engineer" />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Weak Bullet Point</label>
              <textarea className="textarea-field" rows={5}
                placeholder="e.g. Worked on the backend API for the company's main product..."
                value={bullet.weak_bullet}
                onChange={e => setBullet(p => ({ ...p, weak_bullet: e.target.value }))} />
            </div>
            <button className="btn-primary" onClick={handleBulletRewrite} disabled={bulletLoading}>
              {bulletLoading ? <><Loader size={16} className="animate-spin" /> Rewriting...</> : <><Wand2 size={16} /> Rewrite with AI</>}
            </button>
          </div>

          {bulletResult && (
            <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="card" style={{ background: 'rgba(244,63,94,0.06)', borderColor: 'rgba(244,63,94,0.2)' }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#fda4af', textTransform: 'uppercase', marginBottom: 8 }}>Before</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{bulletResult.original_bullet}</p>
              </div>
              <div className="card" style={{ background: 'rgba(16,185,129,0.06)', borderColor: 'rgba(16,185,129,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6ee7b7', textTransform: 'uppercase' }}>After ✨</p>
                  <CopyButton text={bulletResult.rewritten_bullet} />
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.6, fontWeight: 500 }}>{bulletResult.rewritten_bullet}</p>
              </div>
              <div className="card">
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Improvements Made</p>
                {bulletResult.improvements?.map((imp, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <CheckCircle size={14} style={{ color: '#10b981', flexShrink: 0, marginTop: 1 }} />
                    <span>{imp}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Cover Letter Generator */}
      {activeTab === 'cover' && (
        <div style={{ display: 'grid', gridTemplateColumns: clResult ? '1fr 1.2fr' : '1fr', gap: '1.5rem' }}>
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
              <FileText size={18} style={{ color: '#3b82f6' }} /> Cover Letter Generator
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Company Name *</label>
                <input className="input-field" value={clForm.company}
                  onChange={e => setClForm(p => ({ ...p, company: e.target.value }))}
                  placeholder="e.g. Google, Amazon, Stripe" />
              </div>
              <div>
                <label className="form-label">Role Title *</label>
                <input className="input-field" value={clForm.role_title}
                  onChange={e => setClForm(p => ({ ...p, role_title: e.target.value }))}
                  placeholder="e.g. Senior Software Engineer" />
              </div>
              <div>
                <label className="form-label">Job Description (optional)</label>
                <textarea className="textarea-field" rows={4}
                  placeholder="Paste key requirements from the job posting..."
                  value={clForm.job_description}
                  onChange={e => setClForm(p => ({ ...p, job_description: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Personal Notes (optional)</label>
                <textarea className="textarea-field" rows={3}
                  placeholder="Why are you excited about this company? Any specific projects you admire?"
                  value={clForm.user_notes}
                  onChange={e => setClForm(p => ({ ...p, user_notes: e.target.value }))} />
              </div>
              <button className="btn-primary" onClick={handleCoverLetter} disabled={clLoading}>
                {clLoading ? <><Loader size={16} className="animate-spin" /> Generating...</> : <><Wand2 size={16} /> Generate Cover Letter</>}
              </button>
            </div>
          </div>

          {clResult && (
            <div className="card fade-in-up">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Cover Letter — {clResult.company}
                </h3>
                <CopyButton text={clResult.cover_letter} />
              </div>
              <div style={{
                padding: '1.5rem', borderRadius: 10, background: 'var(--bg-secondary)',
                border: '1px solid var(--border)', fontSize: '0.875rem', lineHeight: 1.8,
                color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', maxHeight: 500, overflowY: 'auto',
              }}>
                {clResult.cover_letter}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
