import { useState, useEffect } from 'react'
import { recruiterAPI } from '../services/api'
import {
  DollarSign, MapPin, Briefcase, Award, TrendingUp, Sparkles,
  BarChart2, Info, CheckCircle2, Sliders
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const ROLES = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'DevOps Engineer',
  'Data Scientist',
  'Machine Learning Engineer',
  'Product Manager',
  'Data Analyst',
]

const LOCATIONS = [
  'United States',
  'San Francisco',
  'New York',
  'Seattle',
  'Austin',
  'Remote',
  'United Kingdom',
  'Canada',
  'Germany',
  'India',
]

const POPULAR_SKILLS = [
  'Python', 'React', 'AWS', 'Kubernetes', 'Machine Learning',
  'LLM', 'Go', 'Rust', 'TypeScript', 'Docker', 'Spark', 'SQL'
]

export default function SalaryInsights() {
  const [role, setRole] = useState('Software Engineer')
  const [experience, setExperience] = useState(3)
  const [location, setLocation] = useState('United States')
  const [selectedSkills, setSelectedSkills] = useState(['Python', 'React', 'AWS'])
  const [estimate, setEstimate] = useState(null)
  const [loading, setLoading] = useState(false)

  const toggleSkill = (skill) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill))
    } else {
      setSelectedSkills([...selectedSkills, skill])
    }
  }

  const fetchEstimate = async () => {
    setLoading(true)
    try {
      const res = await recruiterAPI.salaryEstimate({
        role,
        experience_years: experience,
        skills: selectedSkills.join(','),
        location,
      })
      setEstimate(res.data)
    } catch {
      // fallback calculation if offline
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEstimate()
  }, [role, experience, location, selectedSkills])

  const chartData = estimate ? [
    { name: 'Min Range', salary: estimate.salary_range.min },
    { name: 'Estimated Median', salary: estimate.salary_range.median },
    { name: 'Max Range', salary: estimate.salary_range.max },
  ] : []

  return (
    <div style={{ padding: '2rem', maxWidth: 1150 }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <DollarSign style={{ color: '#10b981' }} /> Salary & Compensation Insights
        </h1>
        <p className="section-subtitle">
          Calculate competitive compensation estimates tailored to your target role, experience, skill profile, and location.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {/* Controls Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sliders size={18} style={{ color: 'var(--accent-purple)' }} /> Compensation Parameters
          </h2>

          <div>
            <label className="form-label">Target Role</label>
            <select
              className="input-field"
              value={role}
              onChange={e => setRole(e.target.value)}
            >
              {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <label className="form-label">Years of Experience</label>
              <span style={{ fontWeight: 700, color: 'var(--accent-purple)', fontSize: '0.9rem' }}>{experience} Years</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="1"
              value={experience}
              onChange={e => setExperience(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-purple)' }}
            />
          </div>

          <div>
            <label className="form-label">Location / Market</label>
            <select
              className="input-field"
              value={location}
              onChange={e => setLocation(e.target.value)}
            >
              {LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>

          <div>
            <label className="form-label">Skills & Tech Stack</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: 4 }}>
              {POPULAR_SKILLS.map(sk => {
                const active = selectedSkills.includes(sk)
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkill(sk)}
                    style={{
                      padding: '0.3rem 0.7rem',
                      borderRadius: 16,
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      border: active ? '1px solid var(--accent-purple)' : '1px solid var(--border)',
                      background: active ? 'rgba(124,58,237,0.25)' : 'var(--bg-secondary)',
                      color: active ? '#a78bfa' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {sk} {active ? '✓' : '+'}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Results Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', justifyContent: 'space-between' }}>
          {loading ? (
            <div className="skeleton" style={{ height: 350 }} />
          ) : estimate ? (
            <>
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Estimated Compensation Range
                </p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginTop: 6 }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 900, fontFamily: 'Outfit, sans-serif', color: '#10b981' }}>
                    ${estimate.salary_range.median.toLocaleString()}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>/ year (Median)</span>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                  <div style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: 10, flex: 1, minWidth: 130 }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Min Estimated</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: 800 }}>${estimate.salary_range.min.toLocaleString()}</p>
                  </div>
                  <div style={{ background: 'var(--bg-secondary)', padding: '0.75rem 1rem', borderRadius: 10, flex: 1, minWidth: 130 }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Max Estimated</p>
                    <p style={{ fontSize: '1.1rem', fontWeight: 800 }}>${estimate.salary_range.max.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Chart */}
              <div style={{ width: '100%', height: 180, marginTop: '0.5rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                    <YAxis stroke="var(--text-muted)" fontSize={11} tickFormatter={v => `$${v/1000}k`} />
                    <Tooltip formatter={v => `$${v.toLocaleString()}`} contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'white' }} />
                    <Bar dataKey="salary" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Premium Skills detected */}
              {estimate.premium_skills_detected && estimate.premium_skills_detected.length > 0 && (
                <div style={{ background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 10, padding: '0.75rem 1rem' }}>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#a78bfa', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Sparkles size={14} /> High-Demand Premium Skills Detected:
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: 4 }}>
                    {estimate.premium_skills_detected.join(', ')} (adds high market value premium)
                  </p>
                </div>
              )}

              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Info size={14} /> {estimate.note}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
