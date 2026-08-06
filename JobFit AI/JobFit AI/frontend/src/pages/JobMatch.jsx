import { useState } from 'react'
import { jobMatchAPI } from '../services/api'
import { Briefcase, CheckCircle, XCircle, BarChart3, Loader } from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

function SkillChip({ skill, type }) {
  const colors = {
    match: { bg: 'rgba(16,185,129,0.15)', color: '#6ee7b7', border: 'rgba(16,185,129,0.3)' },
    missing: { bg: 'rgba(244,63,94,0.15)', color: '#fda4af', border: 'rgba(244,63,94,0.3)' },
  }
  const c = colors[type]
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem',
      fontWeight: 600, margin: '2px', background: c.bg, color: c.color, border: `1px solid ${c.border}`,
    }}>
      {type === 'match' ? <CheckCircle size={11} /> : <XCircle size={11} />}
      {skill}
    </span>
  )
}

export default function JobMatch() {
  const [formData, setFormData] = useState({ job_title: '', company: '', job_description: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.job_title.trim() || !formData.job_description.trim()) {
      setError('Job title and description are required.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await jobMatchAPI.analyze(formData)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please upload a resume first.')
    } finally {
      setLoading(false)
    }
  }

  const radarData = result ? [
    { subject: 'Skills', value: result.breakdown?.skill_match?.score || 0 },
    { subject: 'Text Match', value: result.breakdown?.text_similarity?.score || 0 },
    { subject: 'Experience', value: result.breakdown?.experience_match?.score || 0 },
    { subject: 'Education', value: result.breakdown?.education_match?.score || 0 },
    { subject: 'Overall', value: result.match_percentage || 0 },
  ] : []

  const matchColor = result?.match_percentage >= 75 ? '#10b981' : result?.match_percentage >= 50 ? '#f59e0b' : '#f43f5e'

  return (
    <div style={{ padding: '2rem', maxWidth: 1100 }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title">Job Match Analyzer</h1>
        <p className="section-subtitle">Paste a job description and see how well your resume matches the role.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1.5fr' : '1fr', gap: '1.5rem' }}>
        {/* Input Form */}
        <div className="card">
          <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Briefcase size={18} style={{ color: '#3b82f6' }} /> Job Details
          </h2>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="form-label">Job Title *</label>
              <input className="input-field" placeholder="e.g. Senior Software Engineer" value={formData.job_title}
                onChange={e => setFormData(p => ({ ...p, job_title: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">Company Name</label>
              <input className="input-field" placeholder="e.g. Google, Microsoft" value={formData.company}
                onChange={e => setFormData(p => ({ ...p, company: e.target.value }))} />
            </div>
            <div>
              <label className="form-label">Job Description *</label>
              <textarea className="textarea-field" rows={10} style={{ minHeight: 200 }}
                placeholder="Paste the full job description here..."
                value={formData.job_description}
                onChange={e => setFormData(p => ({ ...p, job_description: e.target.value }))} />
            </div>
            {error && (
              <div style={{ padding: '0.75rem', borderRadius: 8, background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#fb7185', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? <><Loader size={16} className="animate-spin" /> Analyzing...</> : <><BarChart3 size={16} /> Analyze Match</>}
            </button>
          </form>
        </div>

        {/* Results */}
        {result && (
          <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Match Score */}
            <div className="card" style={{ background: `${matchColor}12`, borderColor: `${matchColor}30` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '4rem', fontWeight: 900, fontFamily: 'Outfit, sans-serif', color: matchColor, lineHeight: 1 }}>
                    {Math.round(result.match_percentage)}%
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Job Match</p>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{result.job_title}</p>
                  {result.company && <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{result.company}</p>}
                  <p style={{ marginTop: 8, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {result.match_percentage >= 75 ? '🎉 Excellent match! Apply with confidence.' :
                      result.match_percentage >= 50 ? '👍 Good match. Address the missing skills to strengthen your application.' :
                        '📚 Low match. Focus on building the missing skills first.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Radar Chart */}
            <div className="card">
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>Match Breakdown</h3>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Radar name="Score" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.25} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Matching Skills */}
            <div className="card">
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, color: '#6ee7b7' }}>
                <CheckCircle size={16} /> Matching Skills ({result.matching_skills?.length || 0})
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                {(result.matching_skills || []).map(s => <SkillChip key={s} skill={s} type="match" />)}
              </div>
            </div>

            {/* Missing Skills */}
            {result.missing_skills?.length > 0 && (
              <div className="card">
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6, color: '#fda4af' }}>
                  <XCircle size={16} /> Missing Skills ({result.missing_skills.length})
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                  {result.missing_skills.map(s => <SkillChip key={s} skill={s} type="missing" />)}
                </div>
                <p style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  💡 Go to <a href="/roadmap" style={{ color: '#a78bfa' }}>Learning Roadmap</a> to get a personalized plan to acquire these skills.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
