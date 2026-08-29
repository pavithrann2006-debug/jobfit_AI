import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { resumeAPI } from '../services/api'
import {
  Upload, FileText, CheckCircle, AlertCircle, Zap,
  Star, Shield, Code, GraduationCap, Briefcase, FolderOpen
} from 'lucide-react'

function SkillTag({ skill }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '3px 10px',
      borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, margin: '2px',
      background: 'rgba(124,58,237,0.15)', color: '#a78bfa',
      border: '1px solid rgba(124,58,237,0.25)',
    }}>{skill}</span>
  )
}

function ScoreMeter({ label, score, color }) {
  return (
    <div style={{ marginBottom: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 800, color }}>{score}/100</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${score}%`, background: color, transition: 'width 1.5s ease' }} />
      </div>
    </div>
  )
}

export default function ResumeAnalyzer() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [file, setFile] = useState(null)

  const onDrop = useCallback(async (acceptedFiles) => {
    const f = acceptedFiles[0]
    if (!f) return
    setFile(f)
    setError('')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('file', f)
      const res = await resumeAPI.upload(formData)
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to analyze resume. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'application/pdf': ['.pdf'], 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] }, maxFiles: 1,
  })

  const parsed = result?.parsed || {}

  return (
    <div style={{ padding: '2rem', maxWidth: 1100 }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title">Resume Analyzer</h1>
        <p className="section-subtitle">Upload your resume for an instant AI-powered ATS analysis and strength score.</p>
      </div>

      {/* Upload Zone */}
      <div {...getRootProps()} style={{
        border: `2px dashed ${isDragActive ? '#7c3aed' : 'var(--border-light)'}`,
        borderRadius: 16, padding: '3rem 2rem', textAlign: 'center', cursor: 'pointer',
        background: isDragActive ? 'rgba(124,58,237,0.08)' : 'var(--bg-card)',
        transition: 'all 0.3s ease', marginBottom: '2rem',
      }}>
        <input {...getInputProps()} />
        <div className="float-animation" style={{ display: 'inline-block', marginBottom: '1rem' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 20, margin: '0 auto',
            background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(59,130,246,0.2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Upload size={32} style={{ color: '#8b5cf6' }} />
          </div>
        </div>
        <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
          {isDragActive ? 'Drop your resume here!' : 'Drag & drop your resume'}
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Supports PDF and DOCX · Max 10MB
        </p>
        {file && !loading && (
          <p style={{ marginTop: 12, fontSize: '0.85rem', color: '#a78bfa', fontWeight: 600 }}>
            📄 {file.name}
          </p>
        )}
        {loading && (
          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#a78bfa' }}>
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeOpacity="0.25" />
              <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
            </svg>
            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Analyzing your resume with AI...</span>
          </div>
        )}
      </div>

      {error && (
        <div style={{ marginBottom: '1.5rem', padding: '1rem', borderRadius: 10, display: 'flex', gap: 10, alignItems: 'center', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#fb7185' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="fade-in-up">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            {/* Scores */}
            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>📊 Score Summary</h2>
              <ScoreMeter label="Overall Resume Score" score={Math.round(result.overall_score)} color="#8b5cf6" />
              <ScoreMeter label="ATS Compatibility" score={Math.round(result.ats_score)} color="#3b82f6" />
              <ScoreMeter label="Formatting Quality" score={Math.round(result.formatting_score)} color="#10b981" />

              {result.overall_score < 70 && (
                <div style={{ padding: '0.75rem', borderRadius: 10, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', marginTop: '1rem' }}>
                  <p style={{ fontSize: '0.8rem', color: '#fcd34d', fontWeight: 600 }}>
                    💡 Tip: Upload your resume and match against a job description to get specific improvement suggestions.
                  </p>
                </div>
              )}
            </div>

            {/* Contact & Skills */}
            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>👤 Extracted Information</h2>
              {parsed.name && <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)', marginBottom: 4 }}>{parsed.name}</p>}
              {parsed.email && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 2 }}>
                  ✉️ <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${parsed.email}`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>{parsed.email}</a>
                </p>
              )}
              {parsed.phone && (
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 2 }}>
                  📞 {parsed.phone}
                </p>
              )}
              {parsed.linkedin && (
                <p style={{ fontSize: '0.85rem', color: '#60a5fa', marginBottom: 2 }}>
                  🔗 <a href={parsed.linkedin.startsWith('http') ? parsed.linkedin : parsed.linkedin.includes('linkedin.com') ? `https://${parsed.linkedin}` : `https://www.linkedin.com/in/${parsed.linkedin}`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>{parsed.linkedin}</a>
                </p>
              )}
              {parsed.github && (
                <p style={{ fontSize: '0.85rem', color: '#a78bfa', marginBottom: 12 }}>
                  🐙 <a href={parsed.github.startsWith('http') ? parsed.github : `https://github.com/${parsed.github}`} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>{parsed.github}</a>
                </p>
              )}

              <h3 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                Skills Detected ({parsed.skills?.length || 0})
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {(parsed.skills || []).slice(0, 20).map(s => <SkillTag key={s} skill={s} />)}
                {(parsed.skills?.length || 0) > 20 && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', padding: '3px 8px' }}>+{parsed.skills.length - 20} more</span>
                )}
              </div>
            </div>
          </div>

          {/* Education & Experience */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            {parsed.education?.length > 0 && (
              <div className="card">
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <GraduationCap size={18} style={{ color: '#a78bfa' }} /> Education
                </h2>
                {parsed.education.map((edu, i) => (
                  <div key={i} style={{ padding: '0.75rem', borderRadius: 8, background: 'var(--bg-secondary)', marginBottom: 8 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{edu.degree}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{edu.institution}</p>
                    {edu.years && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{edu.years}</p>}
                    {edu.gpa && <p style={{ fontSize: '0.75rem', color: '#10b981' }}>GPA: {edu.gpa}</p>}
                  </div>
                ))}
              </div>
            )}
            {parsed.experience?.length > 0 && (
              <div className="card">
                <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Briefcase size={18} style={{ color: '#3b82f6' }} /> Experience
                </h2>
                {parsed.experience.map((exp, i) => (
                  <div key={i} style={{ padding: '0.75rem', borderRadius: 8, background: 'var(--bg-secondary)', marginBottom: 8 }}>
                    <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{exp.title}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{exp.company}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Projects */}
          {parsed.projects?.length > 0 && (
            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <FolderOpen size={18} style={{ color: '#f59e0b' }} /> Projects
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '0.75rem' }}>
                {parsed.projects.map((proj, i) => (
                  <div key={i} style={{ padding: '0.75rem', borderRadius: 10, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-primary)', marginBottom: 4 }}>{proj.name}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{proj.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
