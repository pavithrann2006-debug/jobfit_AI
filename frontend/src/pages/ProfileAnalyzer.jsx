import { useState } from 'react'
import { analyzeAPI } from '../services/api'
import { GitBranch, Share2, Star, ChevronRight, Loader } from 'lucide-react'

function SuggestionItem({ text }) {
  return (
    <div style={{ display: 'flex', gap: 10, padding: '0.6rem 0', borderBottom: '1px solid var(--border)', alignItems: 'flex-start' }}>
      <ChevronRight size={16} style={{ color: '#8b5cf6', flexShrink: 0, marginTop: 2 }} />
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{text}</p>
    </div>
  )
}

function ScoreBar({ label, score, max = 100, color }) {
  return (
    <div style={{ marginBottom: '0.75rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: '0.82rem', fontWeight: 800, color }}>{score}/{max}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${(score / max) * 100}%`, background: color, transition: 'width 1.5s ease' }} />
      </div>
    </div>
  )
}

export default function ProfileAnalyzer() {
  const [activeTab, setActiveTab] = useState('github')
  const [githubUsername, setGithubUsername] = useState('')
  const [linkedinText, setLinkedinText] = useState('')
  const [githubResult, setGithubResult] = useState(null)
  const [linkedinResult, setLinkedinResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyzeGithub = async () => {
    if (!githubUsername.trim()) { setError('Please enter a GitHub username.'); return }
    setError(''); setLoading(true)
    try {
      const res = await analyzeAPI.github({ github_username: githubUsername })
      setGithubResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze GitHub profile.')
    } finally { setLoading(false) }
  }

  const analyzeLinkedin = async () => {
    if (!linkedinText.trim()) { setError('Please paste your LinkedIn profile text.'); return }
    setError(''); setLoading(true)
    try {
      const res = await analyzeAPI.linkedin({ profile_text: linkedinText })
      setLinkedinResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze LinkedIn profile.')
    } finally { setLoading(false) }
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 1000 }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title">Profile Analyzer</h1>
        <p className="section-subtitle">Analyze your GitHub and LinkedIn profiles for career impact optimization.</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', padding: 4, borderRadius: 12, background: 'var(--bg-secondary)', width: 'fit-content' }}>
        {[{ id: 'github', label: '🐙 GitHub' }, { id: 'linkedin', label: '🔗 LinkedIn' }].map(tab => (
          <button key={tab.id} onClick={() => { setActiveTab(tab.id); setError('') }} style={{
            padding: '0.5rem 1.25rem', borderRadius: 8, border: 'none', cursor: 'pointer',
            fontSize: '0.875rem', fontWeight: 600, transition: 'all 0.2s ease',
            background: activeTab === tab.id ? 'linear-gradient(135deg, #7c3aed, #3b82f6)' : 'transparent',
            color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {error && <div style={{ marginBottom: '1rem', padding: '0.75rem', borderRadius: 8, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#fb7185', fontSize: '0.85rem' }}>{error}</div>}

      {activeTab === 'github' && (
        <div style={{ display: 'grid', gridTemplateColumns: githubResult ? '1fr 1.4fr' : '1fr', gap: '1.5rem' }}>
          <div className="card" style={{ height: 'fit-content' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
              <GitBranch size={18} style={{ color: '#8b5cf6' }} /> GitHub Analyzer
            </h2>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">GitHub Username</label>
              <input className="input-field" value={githubUsername} onChange={e => setGithubUsername(e.target.value)} placeholder="e.g. torvalds" />
            </div>
            <button className="btn-primary" onClick={analyzeGithub} disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
              {loading ? <><Loader size={15} className="animate-spin" /> Analyzing...</> : <><GitBranch size={15} /> Analyze Profile</>}
            </button>
            <p style={{ marginTop: 12, fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              Analyzes public repositories, stars, languages, and profile completeness.
            </p>
          </div>

          {githubResult && (
            <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="card" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '3.5rem', fontWeight: 900, fontFamily: 'Outfit, sans-serif' }} className="gradient-text">{Math.round(githubResult.github_score)}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>GitHub Score</p>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>@{githubResult.username}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    {[
                      { label: 'Repos', val: githubResult.breakdown?.repositories?.count },
                      { label: 'Stars', val: githubResult.breakdown?.stars?.count },
                      { label: 'Followers', val: githubResult.breakdown?.followers?.count },
                      { label: 'Languages', val: githubResult.breakdown?.language_diversity?.count },
                    ].map(m => (
                      <div key={m.label} style={{ padding: '0.4rem 0.75rem', borderRadius: 8, background: 'var(--bg-secondary)', textAlign: 'center' }}>
                        <p style={{ fontSize: '1rem', fontWeight: 800, color: '#a78bfa' }}>{m.val}</p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{m.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {githubResult.breakdown?.language_diversity?.languages?.length > 0 && (
                <div className="card">
                  <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>LANGUAGES</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {githubResult.breakdown.language_diversity.languages.map(l => (
                      <span key={l} style={{ padding: '3px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600, background: 'rgba(59,130,246,0.15)', color: '#93c5fd', border: '1px solid rgba(59,130,246,0.25)' }}>{l}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="card">
                <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>IMPROVEMENT SUGGESTIONS</p>
                {githubResult.suggestions?.map((s, i) => <SuggestionItem key={i} text={s} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'linkedin' && (
        <div style={{ display: 'grid', gridTemplateColumns: linkedinResult ? '1fr 1.4fr' : '1fr', gap: '1.5rem' }}>
          <div className="card" style={{ height: 'fit-content' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
              <Share2 size={18} style={{ color: '#0077b5' }} /> LinkedIn Analyzer
            </h2>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">LinkedIn Profile Text</label>
              <textarea className="textarea-field" rows={12}
                placeholder="Paste your LinkedIn profile text here (About section, experience, skills, etc.)"
                value={linkedinText} onChange={e => setLinkedinText(e.target.value)} />
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              💡 Export your profile as PDF or copy-paste the text from your LinkedIn profile.
            </p>
            <button className="btn-primary" onClick={analyzeLinkedin} disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
              {loading ? <><Loader size={15} className="animate-spin" /> Analyzing...</> : <><Share2 size={15} /> Analyze Profile</>}
            </button>
          </div>

          {linkedinResult && (
            <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                  <p style={{ fontSize: '3.5rem', fontWeight: 900, fontFamily: 'Outfit, sans-serif' }} className="gradient-text">{Math.round(linkedinResult.linkedin_score)}</p>
                  <div>
                    <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>LinkedIn Score</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {linkedinResult.linkedin_score >= 75 ? '⭐ Strong Profile' : linkedinResult.linkedin_score >= 55 ? '📈 Room for Improvement' : '🔧 Needs Optimization'}
                    </p>
                  </div>
                </div>
                {linkedinResult.breakdown && Object.entries(linkedinResult.breakdown).map(([key, score]) => (
                  <ScoreBar key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} score={score}
                    max={key === 'headline' || key === 'summary' ? 20 : key === 'experience' ? 25 : key === 'skills' ? 20 : 15}
                    color="#0077b5" />
                ))}
              </div>
              <div className="card">
                <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>IMPROVEMENT SUGGESTIONS</p>
                {linkedinResult.suggestions?.map((s, i) => <SuggestionItem key={i} text={s} />)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
