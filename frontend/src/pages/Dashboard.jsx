import { useState, useEffect } from 'react'
import { resumeAPI, jobMatchAPI, interviewAPI } from '../services/api'
import { useAuth } from '../context/useAuth'
import {
  FileText, Briefcase, Video, Star, TrendingUp, Award,
  AlertCircle, ChevronRight, Zap, Target, Clock, ArrowUp,
  BarChart3, Sparkles
} from 'lucide-react'
import {
  RadialBarChart, RadialBar, ResponsiveContainer,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'

function ScoreCard({ label, score, icon: Icon, color, description }) {
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => {
    const start = 0
    const end = score || 0
    const duration = 1200
    const step = (end - start) / (duration / 16)
    let current = start
    const timer = setInterval(() => {
      current = Math.min(current + step, end)
      setDisplayed(Math.round(current))
      if (current >= end) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [score])

  const radius = 38
  const circumference = 2 * Math.PI * radius
  const pct = (score || 0) / 100
  const strokeDashoffset = circumference - pct * circumference

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
          <p style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif', lineHeight: 1.1, marginTop: 4 }}>
            {displayed}<span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>/100</span>
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: 4 }}>{description}</p>
        </div>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <svg width={90} height={90} style={{ transform: 'rotate(-90deg)' }}>
            <circle cx={45} cy={45} r={radius} stroke="var(--border)" strokeWidth={6} fill="none" />
            <circle cx={45} cy={45} r={radius} stroke={color} strokeWidth={6} fill="none"
              strokeDasharray={circumference} strokeDashoffset={strokeDashoffset}
              strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1.2s ease' }} />
          </svg>
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: 'rotate(90deg)',
          }}>
            <Icon size={22} style={{ color }} />
          </div>
        </div>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${score || 0}%`, background: color }} />
      </div>
    </div>
  )
}

function OverallCareerScore({ score }) {
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => {
    const end = score || 0
    const step = end / 80
    let current = 0
    const t = setInterval(() => {
      current = Math.min(current + step, end)
      setDisplayed(Math.round(current))
      if (current >= end) clearInterval(t)
    }, 16)
    return () => clearInterval(t)
  }, [score])

  const grade = score >= 85 ? 'A+' : score >= 75 ? 'A' : score >= 65 ? 'B+' : score >= 55 ? 'B' : 'C'
  const gradeColor = score >= 75 ? '#10b981' : score >= 55 ? '#f59e0b' : '#f43f5e'

  return (
    <div className="card" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(59,130,246,0.08))', gridColumn: 'span 2' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
        <div>
          <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
            Overall Career Score
          </p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <span style={{ fontSize: '4rem', fontWeight: 900, fontFamily: 'Outfit, sans-serif', lineHeight: 1 }} className="gradient-text">
              {displayed}
            </span>
            <span style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>/100</span>
            <span style={{
              marginLeft: 12, padding: '2px 12px', borderRadius: 8, fontWeight: 800,
              fontSize: '1.2rem', background: `${gradeColor}22`, color: gradeColor
            }}>{grade}</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 8 }}>
            {score >= 75 ? '🌟 Excellent! You are highly competitive for your target roles.' :
              score >= 55 ? '📈 Good progress! A few improvements can make you stand out.' :
                '🎯 Getting started — upload your resume to boost your score.'}
          </p>
        </div>
        <div className="float-animation" style={{ marginLeft: 'auto' }}>
          <Sparkles size={80} style={{ color: 'rgba(124,58,237,0.4)' }} />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [scores, setScores] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const resumeRes = await resumeAPI.getLatest().catch(() => null)
        const matchRes = await jobMatchAPI.history().catch(() => null)
        const intRes = await interviewAPI.history().catch(() => null)

        const resumeScore = resumeRes?.data?.overall_score || 0
        const atsScore = resumeRes?.data?.ats_score || 0
        const formattingScore = resumeRes?.data?.formatting_score || 0
        const matchScore = matchRes?.data?.[0]?.match_percentage || 0
        const interviewScore = intRes?.data?.[0]?.overall_score || 0
        const githubScore = 0
        const linkedinScore = 0

        const overall = Math.round(
          (resumeScore * 0.25) + (atsScore * 0.20) + (matchScore * 0.25) +
          (interviewScore * 0.15) + (githubScore * 0.075) + (linkedinScore * 0.075)
        )

        setScores({ resume: resumeScore, ats: atsScore, formatting: formattingScore, match: matchScore, interview: interviewScore, github: githubScore, linkedin: linkedinScore, overall })
      } catch {
        setScores({ resume: 0, ats: 0, formatting: 0, match: 0, interview: 0, github: 0, linkedin: 0, overall: 0 })
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const scoreCards = [
    { label: 'Resume Score', score: scores.resume, icon: FileText, color: '#8b5cf6', description: 'Content & impact quality' },
    { label: 'ATS Score', score: scores.ats, icon: Target, color: '#3b82f6', description: 'Keyword optimization' },
    { label: 'Job Match', score: scores.match, icon: Briefcase, color: '#10b981', description: 'Latest role match %' },
    { label: 'Interview Score', score: scores.interview, icon: Video, color: '#f59e0b', description: 'Mock interview performance' },
    { label: 'GitHub Score', score: scores.github || 0, icon: BarChart3, color: '#06b6d4', description: 'Profile & repo quality' },
    { label: 'LinkedIn Score', score: scores.linkedin || 0, icon: Award, color: '#f43f5e', description: 'Professional network' },
  ]

  const trendData = [
    { week: 'W1', resume: 55, match: 45, interview: 40 },
    { week: 'W2', resume: 62, match: 52, interview: 48 },
    { week: 'W3', resume: 68, match: 60, interview: 55 },
    { week: 'W4', resume: Math.round(scores.resume || 70), match: Math.round(scores.match || 66), interview: Math.round(scores.interview || 62) },
  ]

  return (
    <div style={{ padding: '2rem', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title" style={{ fontSize: '1.75rem' }}>
          Welcome back, <span className="gradient-text">{user?.full_name?.split(' ')[0] || 'there'}</span> 👋
        </h1>
        <p className="section-subtitle">
          Here's your career health overview — {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
          {Array(8).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 160 }} />)}
        </div>
      ) : (
        <>
          {/* Score Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <OverallCareerScore score={scores.overall} />
            {scoreCards.map(card => <ScoreCard key={card.label} {...card} />)}
          </div>

          {/* Progress Trend Chart */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Career Score Trend</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Your progress over the last 4 weeks</p>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <defs>
                  <linearGradient id="resumeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="matchGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="intGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="week" stroke="var(--text-muted)" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)' }} />
                <Legend />
                <Area type="monotone" dataKey="resume" name="Resume" stroke="#8b5cf6" fill="url(#resumeGrad)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="match" name="Job Match" stroke="#10b981" fill="url(#matchGrad)" strokeWidth={2} dot={false} />
                <Area type="monotone" dataKey="interview" name="Interview" stroke="#f59e0b" fill="url(#intGrad)" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>
              🚀 Quick Actions
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
              {[
                { label: 'Upload Resume', desc: 'Analyze & score your resume', href: '/resume', color: '#8b5cf6' },
                { label: 'Match a Job', desc: 'Find your fit percentage', href: '/job-match', color: '#3b82f6' },
                { label: 'Practice Interview', desc: 'AI mock interview session', href: '/interview', color: '#f59e0b' },
                { label: 'Get Roadmap', desc: 'Personalized skill roadmap', href: '/roadmap', color: '#10b981' },
              ].map(action => (
                <a key={action.href} href={action.href} style={{
                  display: 'flex', flexDirection: 'column', gap: '0.25rem',
                  padding: '1rem', borderRadius: 12, textDecoration: 'none',
                  background: `${action.color}15`, border: `1px solid ${action.color}30`,
                  transition: 'all 0.2s ease',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = `${action.color}25`; e.currentTarget.style.transform = 'translateY(-2px)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = `${action.color}15`; e.currentTarget.style.transform = 'translateY(0)' }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: action.color }}>{action.label}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{action.desc}</span>
                </a>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
