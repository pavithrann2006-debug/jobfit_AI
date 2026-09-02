import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { jobMatchAPI } from '../services/api'
import {
  Briefcase, CheckCircle, XCircle, BarChart3, Loader, Sparkles,
  ArrowRight, ShieldCheck, HelpCircle, History, FileText, Zap, Compass
} from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'

const SAMPLE_JOBS = [
  {
    title: 'Full Stack Engineer',
    company: 'TechCorp Solutions',
    description: `We are looking for a skilled Full Stack Engineer to join our core product team.
Key Responsibilities:
- Build responsive, accessible frontends using React, TypeScript, and modern CSS/Tailwind.
- Develop scalable REST APIs and microservices using Python (FastAPI/Django) or Node.js.
- Work with relational (PostgreSQL) and NoSQL databases, optimizing queries and schemas.
- Implement automated testing (Jest, Pytest), containerization with Docker, and CI/CD pipelines.
Requirements:
- 3+ years experience with React, TypeScript, Python or Node.js.
- Solid understanding of SQL, REST API architecture, Git, and Docker.
- Experience with AWS or cloud deployments is a plus.`
  },
  {
    title: 'DevOps / Cloud Infrastructure Engineer',
    company: 'ScaleCloud Networks',
    description: `Seeking an experienced DevOps / SRE Engineer to manage scalable cloud systems.
Key Responsibilities:
- Design and maintain Infrastructure as Code (IaC) using Terraform across AWS/GCP.
- Manage container orchestration with Kubernetes (EKS/GKE), Helm charts, and ArgoCD.
- Build automated CI/CD deployment pipelines using GitHub Actions.
- Implement comprehensive monitoring and observability using Prometheus, Grafana, and ELK.
Requirements:
- Strong Linux systems administration and Bash/Python scripting.
- Hands-on experience with Docker, Kubernetes, Terraform, and AWS cloud services.
- Familiarity with GitOps and Site Reliability Engineering practices.`
  },
  {
    title: 'Data Scientist & AI Specialist',
    company: 'Nova AI Analytics',
    description: `Nova AI is seeking a Data Scientist to build predictive models and machine learning pipelines.
Key Responsibilities:
- Perform exploratory data analysis (EDA), data cleaning, and statistical inference on large datasets.
- Develop, evaluate, and tune supervised and unsupervised ML models using Scikit-Learn and PyTorch.
- Integrate LLM APIs, vector databases, and RAG architectures for intelligent enterprise search.
- Deploy models into production services using FastAPI, Docker, and MLflow tracking.
Requirements:
- Strong proficiency in Python, Pandas, NumPy, SQL, and Scikit-Learn.
- Experience with Deep Learning (PyTorch or TensorFlow) and NLP/LLM concepts.
- Understanding of model deployment and data visualization (Plotly, Streamlit).`
  }
]

function SkillChip({ skill, type }) {
  const colors = {
    match: { bg: 'rgba(16,185,129,0.15)', color: '#6ee7b7', border: 'rgba(16,185,129,0.3)' },
    missing: { bg: 'rgba(244,63,94,0.15)', color: '#fda4af', border: 'rgba(244,63,94,0.3)' },
  }
  const c = colors[type]
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '4px 11px', borderRadius: 20, fontSize: '0.78rem',
      fontWeight: 600, margin: '3px', background: c.bg, color: c.color, border: `1px solid ${c.border}`,
    }}>
      {type === 'match' ? <CheckCircle size={12} /> : <XCircle size={12} />}
      {skill}
    </span>
  )
}

export default function JobMatch() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ job_title: '', company: '', job_description: '' })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const res = await jobMatchAPI.history()
      if (res.data) setHistory(res.data)
    } catch {
      // Ignored
    }
  }

  const handleSubmit = async (e) => {
    if (e) e.preventDefault()
    if (!formData.job_title.trim() || !formData.job_description.trim()) {
      setError('Job title and description are required.')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await jobMatchAPI.analyze(formData)
      setResult(res.data)
      fetchHistory()
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please upload a resume first.')
    } finally {
      setLoading(false)
    }
  }

  const applySample = (sample) => {
    setFormData({
      job_title: sample.title,
      company: sample.company,
      job_description: sample.description,
    })
    setError('')
  }

  const radarData = result ? [
    { subject: 'Skills', value: result.breakdown?.skill_match?.score || 0 },
    { subject: 'Text Fit', value: result.breakdown?.text_similarity?.score || 0 },
    { subject: 'Experience', value: result.breakdown?.experience_match?.score || 0 },
    { subject: 'Education', value: result.breakdown?.education_match?.score || 0 },
    { subject: 'Overall', value: result.match_percentage || 0 },
  ] : []

  const matchScore = Math.round(result?.match_percentage || 0)
  const matchColor = matchScore >= 75 ? '#10b981' : matchScore >= 50 ? '#f59e0b' : '#f43f5e'

  return (
    <div style={{ padding: '2rem', maxWidth: 1180, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
            }}>
              <Briefcase size={20} />
            </div>
            <h1 className="section-title" style={{ margin: 0 }}>AI Job Match Analyzer</h1>
          </div>
          <p className="section-subtitle">
            Instantly compare your resume with any job description to evaluate your fit, uncover missing skill gaps, and get AI recruiter insights.
          </p>
        </div>

        {history.length > 0 && (
          <button
            className="btn-secondary"
            onClick={() => setShowHistory(!showHistory)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0.5rem 1rem' }}
          >
            <History size={16} /> {showHistory ? 'Hide History' : `Past Matches (${history.length})`}
          </button>
        )}
      </div>

      {/* History Drawer */}
      {showHistory && history.length > 0 && (
        <div className="card fade-in-up" style={{ marginBottom: '1.5rem', background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '0.85rem', display: 'flex', alignItems: 'center', gap: 6 }}>
            <History size={16} style={{ color: '#8b5cf6' }} /> Recent Job Match Analyses
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.75rem' }}>
            {history.map(item => (
              <div
                key={item.id}
                style={{
                  padding: '0.75rem 1rem',
                  borderRadius: 10,
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{item.job_title}</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.company || 'Direct Role'}</p>
                </div>
                <div style={{
                  fontSize: '0.95rem',
                  fontWeight: 800,
                  color: item.match_percentage >= 75 ? '#10b981' : item.match_percentage >= 50 ? '#f59e0b' : '#f43f5e',
                  padding: '4px 10px',
                  borderRadius: 8,
                  background: 'var(--bg-secondary)',
                }}>
                  {Math.round(item.match_percentage)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: result ? '1.1fr 1.5fr' : '1fr', gap: '1.5rem' }}>
        {/* Left Column: Form & Presets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Quick Presets */}
          <div className="card" style={{ padding: '1rem 1.25rem' }}>
            <p style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
              Try a Sample Job Description:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {SAMPLE_JOBS.map((sample, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => applySample(sample)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 16,
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    border: '1px solid var(--border)',
                    background: formData.job_title === sample.title ? 'rgba(59,130,246,0.2)' : 'var(--bg-secondary)',
                    color: formData.job_title === sample.title ? '#93c5fd' : 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  ⚡ {sample.title}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={18} style={{ color: '#3b82f6' }} /> Target Job Requirements
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label className="form-label">Job Title *</label>
                <input
                  className="input-field"
                  placeholder="e.g. Senior Software Engineer"
                  value={formData.job_title}
                  onChange={e => setFormData(p => ({ ...p, job_title: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">Company Name (Optional)</label>
                <input
                  className="input-field"
                  placeholder="e.g. Google, Microsoft, Stripe"
                  value={formData.company}
                  onChange={e => setFormData(p => ({ ...p, company: e.target.value }))}
                />
              </div>
              <div>
                <label className="form-label">Job Description *</label>
                <textarea
                  className="textarea-field"
                  rows={9}
                  style={{ minHeight: 180, fontSize: '0.85rem' }}
                  placeholder="Paste the full job description or requirements here..."
                  value={formData.job_description}
                  onChange={e => setFormData(p => ({ ...p, job_description: e.target.value }))}
                />
              </div>

              {error && (
                <div style={{
                  padding: '0.8rem 1rem',
                  borderRadius: 10,
                  background: 'rgba(244,63,94,0.12)',
                  border: '1px solid rgba(244,63,94,0.3)',
                  color: '#fb7185',
                  fontSize: '0.85rem'
                }}>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{ padding: '0.75rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                {loading ? (
                  <>
                    <Loader size={18} className="animate-spin" /> Running AI Match Analysis...
                  </>
                ) : (
                  <>
                    <BarChart3 size={18} /> Analyze Resume vs. Job
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Analysis Results */}
        {result && (
          <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Match Score & CTA Banner */}
            <div className="card" style={{ background: `${matchColor}12`, borderColor: `${matchColor}35`, position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.75rem', flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center', minWidth: 100 }}>
                  <p style={{ fontSize: '3.75rem', fontWeight: 900, fontFamily: 'Outfit, sans-serif', color: matchColor, lineHeight: 1 }}>
                    {matchScore}%
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>
                    Overall Match
                  </p>
                </div>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <p style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--text-primary)' }}>{result.job_title}</p>
                  {result.company && <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>{result.company}</p>}
                  <p style={{ marginTop: 8, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    {matchScore >= 75
                      ? '🎉 Outstanding alignment! Your profile strongly mirrors the requirements. You are ready to apply.'
                      : matchScore >= 50
                        ? '👍 Competitive match. Bridging a few key skill gaps will substantially elevate your interview odds.'
                        : '📚 Skill disparity identified. Follow the recommended learning roadmap to acquire the missing prerequisites.'}
                  </p>
                </div>
              </div>

              {/* Action Bar */}
              <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <button
                  className="btn-primary"
                  onClick={() => navigate('/roadmap')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: '0.85rem',
                    padding: '0.6rem 1.25rem',
                    background: 'linear-gradient(135deg, #7c3aed, #3b82f6)',
                  }}
                >
                  <Compass size={16} /> Open Learning Roadmap for {result.job_title} <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* AI Recruiter Fit Insights */}
            {result.ai_insights && (
              <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.08) 0%, rgba(59,130,246,0.05) 100%)', border: '1px solid rgba(124,58,237,0.25)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Sparkles size={18} style={{ color: '#a78bfa' }} />
                  <h3 style={{ fontSize: '0.98rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                    AI Recruiter Strategic Assessment
                  </h3>
                </div>

                {result.ai_insights.ai_fit_summary && (
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '1rem' }}>
                    {result.ai_insights.ai_fit_summary}
                  </p>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
                  {result.ai_insights.key_strengths?.length > 0 && (
                    <div style={{ padding: '0.85rem 1rem', borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                      <p style={{ fontWeight: 700, fontSize: '0.82rem', color: '#6ee7b7', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        <ShieldCheck size={15} /> Top Selling Points:
                      </p>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        {result.ai_insights.key_strengths.map((str, idx) => <li key={idx}>{str}</li>)}
                      </ul>
                    </div>
                  )}

                  {result.ai_insights.gap_strategy?.length > 0 && (
                    <div style={{ padding: '0.85rem 1rem', borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                      <p style={{ fontWeight: 700, fontSize: '0.82rem', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        <Zap size={15} /> Bridge Strategy:
                      </p>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        {result.ai_insights.gap_strategy.map((gap, idx) => <li key={idx}>{gap}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                {result.ai_insights.interview_talking_points?.length > 0 && (
                  <div style={{ marginTop: '0.85rem', padding: '0.85rem 1rem', borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    <p style={{ fontWeight: 700, fontSize: '0.82rem', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <HelpCircle size={15} /> Interview Talking Points to Emphasize:
                    </p>
                    <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {result.ai_insights.interview_talking_points.map((pt, idx) => <li key={idx}>{pt}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Radar & Breakdown */}
            <div className="card">
              <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>
                Multi-Dimensional Match Breakdown
              </h3>
              <ResponsiveContainer width="100%" height={210}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                  <Radar name="Score" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Matching & Missing Skills Side-by-Side */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="card">
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, color: '#6ee7b7' }}>
                  <CheckCircle size={16} /> Matching Skills ({result.matching_skills?.length || 0})
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                  {(result.matching_skills || []).length > 0
                    ? result.matching_skills.map(s => <SkillChip key={s} skill={s} type="match" />)
                    : <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No direct keyword match found.</p>}
                </div>
              </div>

              <div className="card">
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, color: '#fda4af' }}>
                  <XCircle size={16} /> Missing Skills ({result.missing_skills?.length || 0})
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap' }}>
                  {(result.missing_skills || []).length > 0
                    ? result.missing_skills.map(s => <SkillChip key={s} skill={s} type="missing" />)
                    : <p style={{ fontSize: '0.8rem', color: '#6ee7b7' }}>Awesome! No missing skills detected.</p>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
