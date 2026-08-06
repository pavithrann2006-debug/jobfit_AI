import { useState } from 'react'
import { recruiterAPI } from '../services/api'
import {
  UserSearch, UploadCloud, FileText, Trophy, Award, CheckCircle,
  AlertTriangle, ArrowUpRight, Sparkles, Filter, Users, ChevronDown, Check, X
} from 'lucide-react'

export default function RecruiterTools() {
  const [jobDescription, setJobDescription] = useState('')
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)
  const [error, setError] = useState(null)

  const handleFileChange = (e) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files))
    }
  }

  const handleRankCandidates = async (e) => {
    e.preventDefault()
    if (!jobDescription.trim()) {
      setError('Please provide a job description.')
      return
    }
    if (files.length === 0) {
      setError('Please upload at least one candidate resume.')
      return
    }

    setError(null)
    setLoading(true)

    try {
      const formData = new FormData()
      files.forEach((file) => {
        formData.append('files', file)
      })

      const res = await recruiterAPI.rankCandidates(formData, jobDescription)
      setResults(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to parse and rank candidate resumes.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <UserSearch style={{ color: 'var(--accent-purple)' }} /> Recruiter Candidate Ranker
        </h1>
        <p className="section-subtitle">
          Upload batch candidate resumes and instantly evaluate match scores against your target job requirements.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: results ? '1fr' : '1fr', gap: '1.5rem' }}>
        {/* Input Form */}
        <div className="card">
          <form onSubmit={handleRankCandidates} style={{ display: 'grid', gap: '1.25rem' }}>
            <div>
              <label className="form-label">Job Description / Requirements *</label>
              <textarea
                required
                placeholder="Paste the full job description, required skills, tools, and experience level here..."
                className="textarea-field"
                style={{ minHeight: 140 }}
                value={jobDescription}
                onChange={e => setJobDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">Upload Candidate Resumes (PDF / TXT) *</label>
              <div style={{
                border: '2px dashed var(--border-light)',
                borderRadius: 14,
                padding: '1.5rem',
                textAlign: 'center',
                background: 'var(--bg-secondary)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onClick={() => document.getElementById('resume-batch-input').click()}
              >
                <UploadCloud size={36} style={{ color: 'var(--accent-purple)', marginBottom: 8 }} />
                <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  Click to select multiple resume files
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Supports PDF or TXT up to 100 resumes per batch
                </p>
                <input
                  id="resume-batch-input"
                  type="file"
                  multiple
                  accept=".pdf,.txt"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </div>

              {files.length > 0 && (
                <div style={{ marginTop: '0.75rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {files.map((f, i) => (
                    <span key={i} className="badge badge-purple" style={{ padding: '0.3rem 0.6rem' }}>
                      <FileText size={12} /> {f.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div style={{ padding: '0.75rem 1rem', background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: 10, color: '#fda4af', fontSize: '0.85rem' }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={loading} style={{ justifyContent: 'center' }}>
              {loading ? (
                <>Analyzing & Ranking Candidates...</>
              ) : (
                <>
                  <Sparkles size={18} /> Rank {files.length ? `${files.length} Candidates` : 'Candidates'}
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Leaderboard */}
        {results && (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {/* Top Match Spotlight */}
            {results.top_candidate && (
              <div className="card" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(124,58,237,0.1))', border: '1px solid rgba(16,185,129,0.3)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: '#10b981', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.25rem' }}>
                    #1
                  </div>
                  <div>
                    <span className="badge badge-emerald" style={{ marginBottom: 4 }}>
                      <Trophy size={12} /> Top Candidate Match
                    </span>
                    <h3 style={{ fontSize: '1.3rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>
                      {results.top_candidate.candidate_name}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      File: {results.top_candidate.filename} {results.top_candidate.email ? `• ${results.top_candidate.email}` : ''}
                    </p>
                  </div>

                  <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                    <p style={{ fontSize: '2.2rem', fontWeight: 900, color: '#10b981', fontFamily: 'Outfit, sans-serif', lineHeight: 1 }}>
                      {results.top_candidate.match_percentage}%
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Match Score</p>
                  </div>
                </div>
              </div>
            )}

            {/* Candidate Table */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                  Ranked Candidates Leaderboard ({results.total_candidates})
                </h3>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                      <th style={{ padding: '0.75rem' }}>Rank</th>
                      <th style={{ padding: '0.75rem' }}>Candidate Name</th>
                      <th style={{ padding: '0.75rem' }}>Match %</th>
                      <th style={{ padding: '0.75rem' }}>ATS Score</th>
                      <th style={{ padding: '0.75rem' }}>Matching Skills</th>
                      <th style={{ padding: '0.75rem' }}>Missing Skills</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.ranked_candidates.map((cand) => (
                      <tr key={cand.rank} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.75rem', fontWeight: 800, color: cand.rank === 1 ? '#10b981' : 'var(--text-secondary)' }}>
                          #{cand.rank}
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <p style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{cand.candidate_name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cand.filename}</p>
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <span style={{
                            padding: '0.25rem 0.6rem', borderRadius: 8, fontWeight: 800, fontSize: '0.85rem',
                            background: cand.match_percentage >= 75 ? 'rgba(16,185,129,0.15)' : cand.match_percentage >= 50 ? 'rgba(245,158,11,0.15)' : 'rgba(244,63,94,0.15)',
                            color: cand.match_percentage >= 75 ? '#10b981' : cand.match_percentage >= 50 ? '#f59e0b' : '#f43f5e',
                          }}>
                            {cand.match_percentage}%
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          {cand.ats_score}%
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {cand.matching_skills?.slice(0, 4).map((sk, idx) => (
                              <span key={idx} className="badge badge-emerald" style={{ fontSize: '0.7rem' }}>
                                <Check size={10} /> {sk}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td style={{ padding: '0.75rem' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {cand.missing_skills?.slice(0, 3).map((sk, idx) => (
                              <span key={idx} className="badge badge-rose" style={{ fontSize: '0.7rem' }}>
                                <X size={10} /> {sk}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
