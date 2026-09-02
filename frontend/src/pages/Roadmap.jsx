import { useState, useEffect } from 'react'
import { roadmapAPI } from '../services/api'
import {
  Map, BookOpen, Award, FolderOpen, Calendar, ChevronDown, ChevronUp,
  Loader, Zap, Sparkles, CheckCircle2, Compass, ArrowUpRight, Clock, Target, Layers
} from 'lucide-react'

const QUICK_ROLES = [
  'Full Stack Developer',
  'Data Scientist',
  'DevOps / SRE Engineer',
  'AI & Machine Learning Engineer',
  'Cybersecurity Analyst',
  'Cloud Solutions Architect',
  'Product Manager',
  'Backend Systems Engineer',
]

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
    <div style={{
      border: '1px solid var(--border)',
      borderRadius: 14,
      overflow: 'hidden',
      marginBottom: 12,
      background: 'var(--bg-card)',
      transition: 'all 0.2s ease',
    }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%',
          padding: '1.1rem 1.25rem',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          transition: 'background 0.2s ease',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <div style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          flexShrink: 0,
          background: `${color}18`,
          border: `1px solid ${color}35`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color,
        }}>
          <span style={{ fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', lineHeight: 1 }}>Week</span>
          <span style={{ fontSize: '1rem', fontWeight: 800, lineHeight: 1.1 }}>{week.week}</span>
        </div>

        <div style={{ flex: 1, textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {week.focus}
            </span>
            <span style={{
              fontSize: '0.7rem',
              padding: '2px 8px',
              borderRadius: 20,
              background: `${color}20`,
              color,
              fontWeight: 700,
            }}>
              {week.phase}
            </span>
          </div>
          <div style={{ display: 'flex', gap: '12px', marginTop: 4, alignItems: 'center' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Clock size={12} /> ~{week.estimated_hours}h estimated
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Target size={12} /> {week.goals?.length || 0} milestones
            </span>
            {week.difficulty && (
              <span style={{
                fontSize: '0.7rem',
                fontWeight: 600,
                color: week.difficulty === 'Advanced' ? '#f43f5e' : week.difficulty === 'Intermediate' ? '#f59e0b' : '#10b981'
              }}>
                • {week.difficulty}
              </span>
            )}
          </div>
        </div>

        <div style={{ color: 'var(--text-muted)' }}>
          {open ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </div>
      </button>

      {open && (
        <div style={{
          padding: '1.25rem',
          background: 'var(--bg-secondary)',
          borderTop: '1px solid var(--border)',
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {/* Goals */}
            <div>
              <p style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}>
                <CheckCircle2 size={14} /> Actionable Milestones
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {week.goals?.map((g, i) => (
                  <div key={i} style={{
                    display: 'flex',
                    gap: 10,
                    fontSize: '0.84rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.45,
                    background: 'rgba(255,255,255,0.02)',
                    padding: '6px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                  }}>
                    <span style={{ color, flexShrink: 0, fontWeight: 800 }}>›</span>
                    <span>{g}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Resources */}
            <div>
              <p style={{
                fontSize: '0.75rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 10,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}>
                <BookOpen size={14} /> Recommended Resources & Docs
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {week.resources?.map((r, i) => {
                  const isUrl = r.includes('http://') || r.includes('https://')
                  return (
                    <div key={i} style={{
                      fontSize: '0.82rem',
                      padding: '6px 10px',
                      borderRadius: 8,
                      background: 'rgba(59, 130, 246, 0.08)',
                      border: '1px solid rgba(59, 130, 246, 0.2)',
                      color: '#93c5fd',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>📖 {r}</span>
                      {isUrl && (
                        <a
                          href={r.match(/https?:\/\/[^\s)]+/)?.[0] || r}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#60a5fa', flexShrink: 0 }}
                        >
                          <ArrowUpRight size={14} />
                        </a>
                      )}
                    </div>
                  )
                })}
              </div>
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
  const [initialLoading, setInitialLoading] = useState(true)
  const [error, setError] = useState('')
  const [config, setConfig] = useState({ target_role: 'Full Stack Developer', weeks: 12 })

  useEffect(() => {
    fetchLatestRoadmap()
  }, [])

  const fetchLatestRoadmap = async () => {
    try {
      setInitialLoading(true)
      const res = await roadmapAPI.getLatest()
      if (res.data) {
        setRoadmap(res.data)
        if (res.data.target_role) {
          setConfig(prev => ({
            ...prev,
            target_role: res.data.target_role,
            weeks: res.data.total_weeks || res.data.weekly_plan?.length || 12,
          }))
        }
      }
    } catch {
      // No existing roadmap is fine on first load
    } finally {
      setInitialLoading(false)
    }
  }

  const generate = async (roleOverride = null, weeksOverride = null) => {
    const targetRole = roleOverride || config.target_role
    const targetWeeks = weeksOverride || config.weeks

    setLoading(true)
    setError('')
    try {
      const res = await roadmapAPI.generate({
        target_role: targetRole,
        weeks: targetWeeks,
      })
      setRoadmap(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate roadmap. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const selectQuickRole = (role) => {
    setConfig(prev => ({ ...prev, target_role: role }))
    generate(role, config.weeks)
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 1160, margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #7c3aed, #3b82f6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
          }}>
            <Compass size={20} />
          </div>
          <h1 className="section-title" style={{ margin: 0 }}>AI Learning Roadmap</h1>
        </div>
        <p className="section-subtitle">
          Dynamic, AI-curated step-by-step career path tailored to your exact target role, duration, and skill gaps.
        </p>
      </div>

      {/* Quick Select Chips */}
      <div style={{ marginBottom: '1.25rem' }}>
        <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
          Popular Target Roles (1-Click Generate)
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {QUICK_ROLES.map(role => (
            <button
              key={role}
              onClick={() => selectQuickRole(role)}
              disabled={loading}
              style={{
                padding: '6px 14px',
                borderRadius: 20,
                fontSize: '0.8rem',
                fontWeight: 600,
                border: config.target_role.toLowerCase() === role.toLowerCase()
                  ? '1px solid #8b5cf6'
                  : '1px solid var(--border)',
                background: config.target_role.toLowerCase() === role.toLowerCase()
                  ? 'rgba(124, 58, 237, 0.2)'
                  : 'var(--bg-card)',
                color: config.target_role.toLowerCase() === role.toLowerCase()
                  ? '#c4b5fd'
                  : 'var(--text-secondary)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => {
                if (config.target_role.toLowerCase() !== role.toLowerCase()) {
                  e.currentTarget.style.borderColor = 'rgba(124, 58, 237, 0.4)'
                  e.currentTarget.style.color = 'var(--text-primary)'
                }
              }}
              onMouseLeave={e => {
                if (config.target_role.toLowerCase() !== role.toLowerCase()) {
                  e.currentTarget.style.borderColor = 'var(--border)'
                  e.currentTarget.style.color = 'var(--text-secondary)'
                }
              }}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Config Bar */}
      <div className="card" style={{ marginBottom: '1.75rem', background: 'var(--bg-card)' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
          <div style={{ flex: 1, minWidth: 260 }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Custom Target Role</label>
            <input
              className="input-field"
              value={config.target_role}
              onChange={e => setConfig(p => ({ ...p, target_role: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && generate()}
              placeholder="e.g. Senior Machine Learning Engineer, iOS Developer, Cloud Architect"
            />
          </div>
          <div style={{ width: 190 }}>
            <label className="form-label" style={{ fontWeight: 600 }}>Duration Dropdown</label>
            <select
              className="input-field"
              value={config.weeks}
              onChange={e => {
                const w = parseInt(e.target.value)
                setConfig(p => ({ ...p, weeks: w }))
              }}
            >
              {[4, 8, 12, 16, 24].map(w => (
                <option key={w} value={w}>{w} weeks ({maxMonth(w)})</option>
              ))}
            </select>
          </div>
          <button
            className="btn-primary"
            onClick={() => generate()}
            disabled={loading}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0.75rem 1.5rem' }}
          >
            {loading ? (
              <>
                <Loader size={18} className="animate-spin" /> Generating {config.weeks}-Week Plan...
              </>
            ) : (
              <>
                <Zap size={18} /> Generate {config.weeks}-Week AI Roadmap
              </>
            )}
          </button>
        </div>

        {/* Duration Quick Selector Tabs */}
        <div>
          <label className="form-label" style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>
            Select Roadmap Timeline:
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[
              { weeks: 4, label: '4 Weeks (1 Mo · Rapid Sprint)' },
              { weeks: 8, label: '8 Weeks (2 Mos · Accelerated)' },
              { weeks: 12, label: '12 Weeks (3 Mos · Standard)' },
              { weeks: 16, label: '16 Weeks (4 Mos · Deep Dive)' },
              { weeks: 24, label: '⭐ 24 Weeks (6 Mos · Master Career Track)' },
            ].map(item => (
              <button
                key={item.weeks}
                onClick={() => {
                  setConfig(p => ({ ...p, weeks: item.weeks }))
                  generate(config.target_role, item.weeks)
                }}
                disabled={loading}
                style={{
                  padding: '6px 14px',
                  borderRadius: 10,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  border: config.weeks === item.weeks
                    ? '1px solid #3b82f6'
                    : '1px solid var(--border)',
                  background: config.weeks === item.weeks
                    ? 'rgba(59, 130, 246, 0.2)'
                    : 'var(--bg-secondary)',
                  color: config.weeks === item.weeks
                    ? '#93c5fd'
                    : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div style={{
          marginBottom: '1.5rem',
          padding: '0.9rem 1.25rem',
          borderRadius: 12,
          background: 'rgba(244,63,94,0.12)',
          border: '1px solid rgba(244,63,94,0.3)',
          color: '#fb7185',
          fontSize: '0.88rem',
        }}>
          {error}
        </div>
      )}

      {initialLoading && !roadmap && (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
          <Loader size={28} className="animate-spin" style={{ margin: '0 auto 1rem', color: '#8b5cf6' }} />
          <p>Loading your learning roadmap...</p>
        </div>
      )}

      {roadmap && (
        <div className="fade-in-up">
          {/* Summary & Overview Banner */}
          <div
            className="card"
            style={{
              marginBottom: '1.5rem',
              background: 'linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(59,130,246,0.08) 100%)',
              border: '1px solid rgba(124,58,237,0.25)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Target Role
                </p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>
                  {roadmap.target_role}
                </p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Total Timeline
                </p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#38bdf8', marginTop: 2 }}>
                  {roadmap.estimated_completion || `${roadmap.total_weeks || roadmap.weekly_plan?.length || 12} weeks`}
                </p>
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Core Competencies
                </p>
                <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#a78bfa', marginTop: 2 }}>
                  {roadmap.skill_gaps_addressed?.length || 0} Focus Areas
                </p>
              </div>
            </div>

            {/* Skill tags */}
            {roadmap.skill_gaps_addressed?.length > 0 && (
              <div style={{ marginTop: '1.25rem' }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  Target Technologies & Skill Stack:
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {roadmap.skill_gaps_addressed.map((s, idx) => (
                    <span
                      key={idx}
                      style={{
                        fontSize: '0.78rem',
                        padding: '3px 12px',
                        borderRadius: 20,
                        background: 'rgba(124,58,237,0.18)',
                        color: '#c4b5fd',
                        border: '1px solid rgba(124,58,237,0.35)',
                        fontWeight: 600,
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* AI Executive Study Strategy */}
          {roadmap.ai_study_strategy && (
            <div
              className="card"
              style={{
                marginBottom: '1.5rem',
                background: 'linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(59,130,246,0.06) 100%)',
                border: '1px solid rgba(16,185,129,0.25)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <Sparkles size={18} style={{ color: '#10b981' }} />
                <h2 style={{ fontSize: '1rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                  AI Executive Strategy & Blueprint
                </h2>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                {roadmap.ai_study_strategy}
              </p>
            </div>
          )}

          {/* Main Layout Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '1.5rem' }}>
            {/* Weekly Plan Column */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)', margin: 0 }}>
                  <Calendar size={18} style={{ color: '#8b5cf6' }} /> Week-by-Week Curriculum
                </h2>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {roadmap.weekly_plan?.length || 0} Weeks Planned
                </span>
              </div>

              {roadmap.weekly_plan?.map(week => (
                <WeekCard key={week.week} week={week} />
              ))}
            </div>

            {/* Sidebar Column: Certifications & Capstone Projects */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Industry Certifications */}
              {roadmap.certifications?.length > 0 && (
                <div className="card">
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
                    <Award size={18} style={{ color: '#f59e0b' }} /> Industry Certifications
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {roadmap.certifications.map((cert, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '0.85rem 1rem',
                          borderRadius: 12,
                          background: 'var(--bg-secondary)',
                          border: '1px solid var(--border)',
                          transition: 'border-color 0.2s ease',
                        }}
                      >
                        <p style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: 2 }}>
                          {cert.name}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                          {cert.provider} · ⏱ {cert.duration}
                        </p>
                        {cert.link && (
                          <a
                            href={cert.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: '0.78rem',
                              color: '#60a5fa',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontWeight: 600,
                            }}
                          >
                            Official Certification Portal <ArrowUpRight size={13} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Capstone & Portfolio Projects */}
              {roadmap.recommended_projects?.length > 0 && (
                <div className="card">
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
                    <FolderOpen size={18} style={{ color: '#10b981' }} /> Portfolio Projects
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {roadmap.recommended_projects.map((proj, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '0.9rem 1rem',
                          borderRadius: 12,
                          background: 'var(--bg-secondary)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                          <p style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                            {proj.name}
                          </p>
                          <span
                            style={{
                              fontSize: '0.7rem',
                              padding: '2px 8px',
                              borderRadius: 20,
                              fontWeight: 700,
                              flexShrink: 0,
                              background: proj.difficulty === 'Advanced'
                                ? 'rgba(244,63,94,0.15)'
                                : proj.difficulty === 'Intermediate'
                                  ? 'rgba(245,158,11,0.15)'
                                  : 'rgba(16,185,129,0.15)',
                              color: proj.difficulty === 'Advanced'
                                ? '#fda4af'
                                : proj.difficulty === 'Intermediate'
                                  ? '#fcd34d'
                                  : '#6ee7b7',
                            }}
                          >
                            {proj.difficulty}
                          </span>
                        </div>
                        {proj.description && (
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: 8 }}>
                            {proj.description}
                          </p>
                        )}
                        <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                          ⏱ Estimated Build Time: {proj.duration}
                        </p>
                        {proj.tech?.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {proj.tech.map((t, tidx) => (
                              <span
                                key={tidx}
                                style={{
                                  fontSize: '0.7rem',
                                  padding: '1px 8px',
                                  borderRadius: 20,
                                  background: 'rgba(59,130,246,0.12)',
                                  color: '#93c5fd',
                                  border: '1px solid rgba(59,130,246,0.25)',
                                }}
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function maxMonth(weeks) {
  const m = Math.max(1, Math.round(weeks / 4))
  return `${m} mo${m > 1 ? 's' : ''}`
}
