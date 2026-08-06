import { useState } from 'react'
import { roadmapAPI } from '../services/api'
import { Map, BookOpen, Award, FolderOpen, Calendar, ChevronDown, ChevronUp, Loader, Zap } from 'lucide-react'

function WeekCard({ week }) {
  const [open, setOpen] = useState(week.week <= 2)
  const phaseColors = {
    'Foundation': '#f59e0b',
    'Core Development': '#8b5cf6',
    'Advanced Topics': '#3b82f6',
    'Projects & Polish': '#10b981',
  }
  const color = phaseColors[week.phase] || '#8b5cf6'

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', marginBottom: 8 }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width: '100%', padding: '1rem 1.25rem', background: 'var(--bg-card)',
        border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem',
        transition: 'background 0.2s ease',
      }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
        <div style={{
          width: 40, height: 40, borderRadius: 10, flexShrink: 0,
          background: `${color}20`, border: `1px solid ${color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.8rem', fontWeight: 800, color,
        }}>W{week.week}</div>
        <div style={{ flex: 1, textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Week {week.week}: {week.focus}
            </span>
            <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 20, background: `${color}20`, color, fontWeight: 700 }}>
              {week.phase}
            </span>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
            ~{week.estimated_hours}h · {week.goals?.length} goals
          </p>
        </div>
        <div style={{ color: 'var(--text-muted)' }}>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>
      {open && (
        <div style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Goals</p>
              {week.goals?.map((g, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  <span style={{ color, flexShrink: 0, fontWeight: 700 }}>›</span>
                  <span>{g}</span>
                </div>
              ))}
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Resources</p>
              {week.resources?.map((r, i) => (
                <div key={i} style={{ fontSize: '0.82rem', color: '#60a5fa', marginBottom: 4 }}>📚 {r}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function Roadmap() {
  const [roadmap, setRoadmap] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [config, setConfig] = useState({ target_role: 'Software Engineer', weeks: 12 })

  const generate = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await roadmapAPI.generate({ target_role: config.target_role, weeks: config.weeks })
      setRoadmap(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate roadmap. Please run a Job Match analysis first.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 1100 }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title">Learning Roadmap</h1>
        <p className="section-subtitle">Your personalized, week-by-week skill-building plan to close your career gaps.</p>
      </div>

      {/* Config */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Target Role</label>
            <input className="input-field" value={config.target_role}
              onChange={e => setConfig(p => ({ ...p, target_role: e.target.value }))}
              placeholder="e.g. Software Engineer, Data Scientist" />
          </div>
          <div style={{ width: 160 }}>
            <label className="form-label">Duration (weeks)</label>
            <select className="input-field" value={config.weeks}
              onChange={e => setConfig(p => ({ ...p, weeks: parseInt(e.target.value) }))}>
              {[4, 8, 12, 16, 24].map(w => <option key={w} value={w}>{w} weeks</option>)}
            </select>
          </div>
          <button className="btn-primary" onClick={generate} disabled={loading}>
            {loading ? <><Loader size={16} className="animate-spin" /> Generating...</> : <><Zap size={16} /> Generate Roadmap</>}
          </button>
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: '1.5rem', padding: '0.75rem 1rem', borderRadius: 10, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#fb7185', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {roadmap && (
        <div className="fade-in-up">
          {/* Summary */}
          <div className="card" style={{ marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(124,58,237,0.12), rgba(59,130,246,0.06))' }}>
            <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Target Role</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{roadmap.target_role}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Duration</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{roadmap.estimated_completion}</p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Skills Addressed</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>{roadmap.skill_gaps_addressed?.length || 0}</p>
              </div>
            </div>
            {roadmap.skill_gaps_addressed?.length > 0 && (
              <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {roadmap.skill_gaps_addressed.map(s => (
                  <span key={s} style={{ fontSize: '0.75rem', padding: '2px 10px', borderRadius: 20, background: 'rgba(124,58,237,0.15)', color: '#a78bfa', border: '1px solid rgba(124,58,237,0.25)' }}>{s}</span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '1.5rem' }}>
            {/* Weekly Plan */}
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
                <Calendar size={18} style={{ color: '#8b5cf6' }} /> Weekly Plan
              </h2>
              {roadmap.weekly_plan?.map(week => <WeekCard key={week.week} week={week} />)}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Certifications */}
              {roadmap.certifications?.length > 0 && (
                <div className="card">
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
                    <Award size={18} style={{ color: '#f59e0b' }} /> Certifications
                  </h2>
                  {roadmap.certifications.map((cert, i) => (
                    <div key={i} style={{ padding: '0.75rem', borderRadius: 10, background: 'var(--bg-secondary)', marginBottom: 8, border: '1px solid var(--border)' }}>
                      <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{cert.name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>{cert.provider} · {cert.duration}</p>
                      <a href={cert.link} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.75rem', color: '#60a5fa' }}>
                        View Certification →
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {/* Projects */}
              {roadmap.recommended_projects?.length > 0 && (
                <div className="card">
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
                    <FolderOpen size={18} style={{ color: '#10b981' }} /> Recommended Projects
                  </h2>
                  {roadmap.recommended_projects.map((proj, i) => (
                    <div key={i} style={{ padding: '0.75rem', borderRadius: 10, background: 'var(--bg-secondary)', marginBottom: 8, border: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <p style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{proj.name}</p>
                        <span style={{
                          fontSize: '0.7rem', padding: '2px 8px', borderRadius: 20, fontWeight: 700,
                          background: proj.difficulty === 'Advanced' ? 'rgba(244,63,94,0.15)' : proj.difficulty === 'Intermediate' ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)',
                          color: proj.difficulty === 'Advanced' ? '#fda4af' : proj.difficulty === 'Intermediate' ? '#fcd34d' : '#6ee7b7',
                        }}>{proj.difficulty}</span>
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>⏱ {proj.duration}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                        {proj.tech?.map(t => (
                          <span key={t} style={{ fontSize: '0.68rem', padding: '1px 7px', borderRadius: 20, background: 'rgba(59,130,246,0.15)', color: '#93c5fd', border: '1px solid rgba(59,130,246,0.25)' }}>{t}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
