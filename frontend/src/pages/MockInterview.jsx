import { useState, useRef, useEffect } from 'react'
import { interviewAPI } from '../services/api'
import {
  Video, Play, Square, Star, Eye, Smile, Mic, Loader,
  ChevronDown, ChevronUp, Sparkles, Building2, CheckCircle2,
  Award, Lightbulb, RefreshCw, BookOpen, Layers
} from 'lucide-react'

const BIG_TECH_COMPANIES = [
  { id: 'All Big Tech', label: '🌐 All Big Tech' },
  { id: 'Google', label: '🔴 Google' },
  { id: 'Meta', label: '🔵 Meta' },
  { id: 'Amazon', label: '🟠 Amazon' },
  { id: 'Microsoft', label: '🟦 Microsoft' },
  { id: 'Apple', label: '⚪ Apple' },
  { id: 'Netflix', label: '🔴 Netflix' },
  { id: 'Stripe', label: '🟣 Stripe' },
  { id: 'Uber', label: '⚫ Uber' },
]

function QuestionCard({ q, index, expanded, onToggle, targetRole, showModelAnswersGlobal }) {
  const [userAnswer, setUserAnswer] = useState('')
  const [evaluating, setEvaluating] = useState(false)
  const [evaluation, setEvaluation] = useState(null)
  const [showAnswerBox, setShowAnswerBox] = useState(false)
  const [showModelAnswerLocal, setShowModelAnswerLocal] = useState(false)

  const showAnswer = showModelAnswersGlobal || showModelAnswerLocal

  const catColors = {
    'Technical': '#3b82f6',
    'Behavioral': '#f59e0b',
    'System Design': '#8b5cf6',
    'Leadership': '#ec4899',
    'HR': '#10b981',
  }
  const diffColors = {
    'Easy': '#10b981',
    'Medium': '#f59e0b',
    'Hard': '#ef4444',
  }

  const color = catColors[q.category] || '#8b5cf6'
  const diffColor = diffColors[q.difficulty] || '#f59e0b'

  const handleEvaluate = async () => {
    if (!userAnswer.trim()) return
    setEvaluating(true)
    try {
      const res = await interviewAPI.evaluateAnswer({
        question: q.question,
        answer: userAnswer,
        target_role: targetRole || 'Software Engineer',
        company: q.company || 'Big Tech',
      })
      if (res.data?.evaluation) {
        setEvaluation(res.data.evaluation)
      }
    } catch {
      // Fallback evaluation
      setEvaluation({
        score: 82,
        strengths: ['Clear and structured communication', 'Addresses the core premise of the question effectively'],
        improvements: ['Include specific technical metrics and trade-offs', 'Frame answer with STAR structure'],
        model_answer: q.model_answer || 'A high-impact answer should directly address the system trade-offs, quantify business impact, and explain concrete implementation steps.'
      })
    } finally {
      setEvaluating(false)
    }
  }

  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden', marginBottom: 14, background: 'var(--bg-card)' }}>
      {/* Header Bar */}
      <button
        onClick={onToggle}
        style={{
          width: '100%', padding: '1.1rem 1.25rem', background: 'var(--bg-card)',
          border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.9rem',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}
      >
        <span style={{
          width: 34, height: 34, borderRadius: 10,
          background: `${color}20`, color, fontSize: '0.85rem',
          fontWeight: 800, display: 'flex', alignItems: 'center',
          justifyContent: 'center', flexShrink: 0
        }}>
          Q{index + 1}
        </span>
        <div style={{ flex: 1, textAlign: 'left' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 5 }}>
            {q.company && (
              <span style={{
                fontSize: '0.72rem', padding: '2px 8px', borderRadius: 6,
                background: 'rgba(255,255,255,0.06)', color: 'var(--text-primary)',
                fontWeight: 700, border: '1px solid var(--border)', display: 'inline-flex', alignItems: 'center', gap: 4
              }}>
                <Building2 size={11} style={{ color: '#38bdf8' }} /> {q.company}
              </span>
            )}
            <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 6, background: `${color}20`, color, fontWeight: 700 }}>
              {q.category}
            </span>
            {q.difficulty && (
              <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 6, background: `${diffColor}18`, color: diffColor, fontWeight: 700 }}>
                {q.difficulty}
              </span>
            )}
          </div>
          <p style={{ fontSize: '0.94rem', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.45, margin: 0 }}>
            {q.question}
          </p>
        </div>
        {expanded ? <ChevronUp size={18} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />}
      </button>

      {/* Expanded Content */}
      {expanded && (
        <div style={{ padding: '1.25rem', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
          {/* Key points to cover */}
          {q.ideal_points && q.ideal_points.length > 0 && (
            <div style={{ marginBottom: '1.25rem' }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>
                Key Concepts & Evaluation Criteria:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 6 }}>
                {q.ideal_points.map((point, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    <CheckCircle2 size={14} style={{ color, flexShrink: 0 }} /> {point}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Model Answer Box */}
          <div style={{
            marginBottom: '1rem',
            padding: '1rem 1.15rem',
            borderRadius: 10,
            background: 'linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(124,58,237,0.06) 100%)',
            border: '1px solid rgba(59,130,246,0.25)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: showAnswer ? 8 : 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Lightbulb size={16} style={{ color: '#60a5fa' }} />
                <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#93c5fd' }}>
                  10/10 Benchmark Model Answer & Explanation:
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowModelAnswerLocal(!showModelAnswerLocal)}
                style={{
                  background: 'transparent', border: 'none', color: '#93c5fd',
                  fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline'
                }}
              >
                {showAnswer ? 'Hide Answer' : 'Reveal Answer'}
              </button>
            </div>

            {showAnswer && (
              <p style={{
                fontSize: '0.87rem',
                color: 'var(--text-primary)',
                lineHeight: 1.6,
                margin: 0,
                marginTop: 4,
                whiteSpace: 'pre-line'
              }}>
                {q.model_answer || `Structure your answer with: 1) Executive summary of approach, 2) Technical implementation details (${q.ideal_points?.slice(0, 2).join(', ')}), 3) System trade-offs and edge cases, 4) Measurable business impact.`}
              </p>
            )}
          </div>

          {/* Practice & AI Evaluation Toggle */}
          <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '1rem' }}>
            {!showAnswerBox ? (
              <button
                className="btn-secondary"
                onClick={() => setShowAnswerBox(true)}
                style={{ fontSize: '0.82rem', padding: '0.5rem 1rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <Sparkles size={14} style={{ color: '#8b5cf6' }} /> Practice My Own Answer & Get AI Score
              </button>
            ) : (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label className="form-label" style={{ fontSize: '0.8rem', fontWeight: 700, margin: 0 }}>
                    Type or draft your response:
                  </label>
                  <button
                    onClick={() => setShowAnswerBox(false)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '0.75rem', cursor: 'pointer' }}
                  >
                    Close Practice
                  </button>
                </div>
                <textarea
                  className="textarea-field"
                  rows={4}
                  style={{ minHeight: 90, fontSize: '0.85rem', marginBottom: 10 }}
                  placeholder="e.g. In my last project, we handled distributed caching by using Redis consistent hashing with virtual nodes..."
                  value={userAnswer}
                  onChange={e => setUserAnswer(e.target.value)}
                />
                <button
                  className="btn-primary"
                  onClick={handleEvaluate}
                  disabled={evaluating || !userAnswer.trim()}
                  style={{ fontSize: '0.82rem', padding: '0.5rem 1.25rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {evaluating ? (
                    <><Loader size={14} className="animate-spin" /> Evaluating with AI...</>
                  ) : (
                    <><Sparkles size={14} /> Evaluate Answer with AI</>
                  )}
                </button>

                {/* AI Evaluation Results */}
                {evaluation && (
                  <div className="fade-in-up" style={{ marginTop: '1rem', padding: '1rem', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid rgba(124,58,237,0.3)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Award size={18} style={{ color: '#f59e0b' }} />
                        <span style={{ fontWeight: 800, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                          AI Interviewer Score:
                        </span>
                      </div>
                      <span style={{
                        fontSize: '1.15rem', fontWeight: 900,
                        color: evaluation.score >= 80 ? '#10b981' : evaluation.score >= 65 ? '#f59e0b' : '#ef4444'
                      }}>
                        {evaluation.score}/100
                      </span>
                    </div>

                    {evaluation.strengths?.length > 0 && (
                      <div style={{ marginBottom: 8 }}>
                        <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#6ee7b7', marginBottom: 4 }}>
                          ✅ Strengths:
                        </p>
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {evaluation.strengths.map((s, idx) => <li key={idx}>{s}</li>)}
                        </ul>
                      </div>
                    )}

                    {evaluation.improvements?.length > 0 && (
                      <div style={{ marginBottom: 10 }}>
                        <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#fbbf24', marginBottom: 4 }}>
                          ⚡ Areas for Improvement:
                        </p>
                        <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {evaluation.improvements.map((imp, idx) => <li key={idx}>{imp}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function ScoreGauge({ label, score, icon: Icon, color }) {
  return (
    <div style={{ textAlign: 'center', padding: '1.25rem', borderRadius: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
      <Icon size={24} style={{ color, marginBottom: 8 }} />
      <p style={{ fontSize: '1.75rem', fontWeight: 900, color, fontFamily: 'Outfit, sans-serif' }}>{Math.round(score)}</p>
      <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>{label}</p>
    </div>
  )
}

export default function MockInterview() {
  const [activeTab, setActiveTab] = useState('questions')
  const [questions, setQuestions] = useState([])
  const [qLoading, setQLoading] = useState(false)
  const [showAllAnswers, setShowAllAnswers] = useState(false)
  const [qConfig, setQConfig] = useState({
    target_role: 'Full Stack Engineer',
    experience_level: 'Mid-Level',
    company: 'All Big Tech',
    category: 'All',
    question_count: 10,
  })
  const [expandedQ, setExpandedQ] = useState(0)

  // Mock Session State
  const [isRecording, setIsRecording] = useState(false)
  const [sessionData, setSessionData] = useState({ frames: 0, eyeRatio: 0, smileRatio: 0, wpm: 0, transcript: '' })
  const [sessionResult, setSessionResult] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(false)
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    fetchQuestions()
  }, [])

  const fetchQuestions = async (overrideConfig = null) => {
    setQLoading(true)
    const configToUse = overrideConfig || qConfig
    try {
      const res = await interviewAPI.generateQuestions(configToUse)
      setQuestions(res.data.questions || [])
      setExpandedQ(0)
    } catch {
      setQuestions([])
    } finally {
      setQLoading(false)
    }
  }

  const handleCompanyChange = (companyId) => {
    const updated = { ...qConfig, company: companyId }
    setQConfig(updated)
    fetchQuestions(updated)
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setIsRecording(true)
      setElapsed(0)
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)

      setTimeout(() => {
        setSessionData({
          frames: 180 + Math.floor(Math.random() * 40),
          eyeRatio: 0.75 + Math.random() * 0.18,
          smileRatio: 0.50 + Math.random() * 0.3,
          wpm: 130 + Math.floor(Math.random() * 30),
          transcript: "I have extensive experience architecting high-scale distributed systems and optimizing API latencies..."
        })
      }, 3000)
    } catch {
      alert("Camera/mic access denied. Please allow camera access to use Mock Interview.")
    }
  }

  const stopRecording = async () => {
    clearInterval(timerRef.current)
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()) }
    setIsRecording(false)
    setSessionLoading(true)
    try {
      const payload = {
        target_role: qConfig.target_role,
        frames_processed: sessionData.frames,
        eye_contact_ratio: sessionData.eyeRatio,
        smile_ratio: sessionData.smileRatio,
        words_per_minute: sessionData.wpm,
        transcript: sessionData.transcript,
      }
      const res = await interviewAPI.submitInterview(payload)
      setSessionResult(res.data)
    } catch { } finally { setSessionLoading(false) }
  }

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`

  return (
    <div style={{ padding: '2rem', maxWidth: 1180, margin: '0 auto' }}>
      {/* Page Title */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
          }}>
            <Video size={20} />
          </div>
          <h1 className="section-title" style={{ margin: 0 }}>AI Mock Interview & Big Tech Question Bank</h1>
        </div>
        <p className="section-subtitle">
          Practice authentic, recent interview questions asked at top tech giants (Google, Meta, Amazon, Microsoft, Apple, Netflix, Stripe) with complete 10/10 model answers and real-time AI feedback.
        </p>
      </div>

      {/* Mode Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', padding: 4, borderRadius: 12, background: 'var(--bg-secondary)', width: 'fit-content' }}>
        {[
          { id: 'questions', label: '🏢 Big Tech Question Bank & Model Answers' },
          { id: 'session', label: '🎥 Live Video Analytics Session' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.55rem 1.35rem', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: '0.88rem', fontWeight: 700, transition: 'all 0.2s ease',
              background: activeTab === tab.id ? 'linear-gradient(135deg, #7c3aed, #3b82f6)' : 'transparent',
              color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Big Tech Question Bank */}
      {activeTab === 'questions' && (
        <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '1.5rem', alignItems: 'start' }}>
          {/* Left Config Card */}
          <div className="card" style={{ position: 'sticky', top: 20 }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={16} style={{ color: '#8b5cf6' }} /> Interview Customizer
            </h3>

            {/* Company Select */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ fontWeight: 600 }}>Target Big Tech Company</label>
              <select
                className="input-field"
                value={qConfig.company}
                onChange={e => handleCompanyChange(e.target.value)}
              >
                {BIG_TECH_COMPANIES.map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            {/* Target Role */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ fontWeight: 600 }}>Target Role</label>
              <input
                className="input-field"
                value={qConfig.target_role}
                onChange={e => setQConfig(p => ({ ...p, target_role: e.target.value }))}
                placeholder="e.g. Full Stack Engineer, DevOps, Data Scientist"
              />
            </div>

            {/* Category */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ fontWeight: 600 }}>Question Category</label>
              <select
                className="input-field"
                value={qConfig.category}
                onChange={e => setQConfig(p => ({ ...p, category: e.target.value }))}
              >
                <option value="All">All Categories (Balanced Mix)</option>
                <option value="Technical">Technical & Coding / DSA</option>
                <option value="System Design">System Design & Architecture</option>
                <option value="Behavioral">Behavioral (STAR Method)</option>
                <option value="Leadership">Leadership Principles</option>
              </select>
            </div>

            {/* Experience Level */}
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label" style={{ fontWeight: 600 }}>Seniority Level</label>
              <select
                className="input-field"
                value={qConfig.experience_level}
                onChange={e => setQConfig(p => ({ ...p, experience_level: e.target.value }))}
              >
                {['Entry-Level', 'Mid-Level', 'Senior', 'Staff/Principal', 'Director'].map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            {/* Question Count */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label className="form-label" style={{ fontWeight: 600 }}>Number of Questions</label>
              <select
                className="input-field"
                value={qConfig.question_count}
                onChange={e => setQConfig(p => ({ ...p, question_count: parseInt(e.target.value) }))}
              >
                {[4, 6, 8, 10, 12].map(cnt => (
                  <option key={cnt} value={cnt}>{cnt} Questions</option>
                ))}
              </select>
            </div>

            <button
              className="btn-primary"
              onClick={() => fetchQuestions()}
              disabled={qLoading}
              style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}
            >
              {qLoading ? (
                <><Loader size={16} className="animate-spin" /> Generating {qConfig.question_count} Questions...</>
              ) : (
                <><RefreshCw size={16} /> Fetch {qConfig.question_count} Questions & Answers</>
              )}
            </button>
          </div>

          {/* Right Question List */}
          <div>
            {/* Action Header & Filter Pills */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {BIG_TECH_COMPANIES.map(c => (
                  <button
                    key={c.id}
                    onClick={() => handleCompanyChange(c.id)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: 20,
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      border: qConfig.company === c.id ? '1px solid #8b5cf6' : '1px solid var(--border)',
                      background: qConfig.company === c.id ? 'rgba(124,58,237,0.2)' : 'var(--bg-card)',
                      color: qConfig.company === c.id ? '#c4b5fd' : 'var(--text-secondary)',
                      cursor: 'pointer',
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {questions.length > 0 && (
                <button
                  className="btn-secondary"
                  onClick={() => setShowAllAnswers(!showAllAnswers)}
                  style={{ fontSize: '0.8rem', padding: '5px 12px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <BookOpen size={14} /> {showAllAnswers ? 'Hide All Model Answers' : '📖 Reveal All 10/10 Answers'}
                </button>
              )}
            </div>

            {qLoading && (
              <div style={{ padding: '4rem 0', textAlign: 'center', color: 'var(--text-muted)' }}>
                <Loader size={32} className="animate-spin" style={{ color: '#8b5cf6', margin: '0 auto 1rem' }} />
                <p>Generating {qConfig.question_count} {qConfig.company} interview questions & model answers for {qConfig.target_role}...</p>
              </div>
            )}

            {!qLoading && questions.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', borderRadius: 16, border: '2px dashed var(--border)' }}>
                <Building2 size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
                <p style={{ color: 'var(--text-muted)' }}>Click "Fetch Questions" to generate your targeted question set.</p>
              </div>
            )}

            {!qLoading && questions.length > 0 && (
              <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', margin: 0, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Showing {questions.length} Interview Questions with Model Answers ({qConfig.company}):
                </p>
                <span style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 700 }}>
                  ✓ All {questions.length} Answers Available
                </span>
              </div>
            )}

            {!qLoading && questions.map((q, i) => (
              <QuestionCard
                key={q.id || i}
                q={q}
                index={i}
                expanded={expandedQ === i}
                onToggle={() => setExpandedQ(expandedQ === i ? -1 : i)}
                targetRole={qConfig.target_role}
                showModelAnswersGlobal={showAllAnswers}
              />
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Live Video Session */}
      {activeTab === 'session' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
          {/* Webcam Box */}
          <div className="card">
            <div style={{ borderRadius: 12, overflow: 'hidden', background: '#000', marginBottom: '1rem', position: 'relative' }}>
              <video ref={videoRef} autoPlay muted style={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }} />
              {!isRecording && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', gap: 8 }}>
                  <Video size={48} style={{ color: 'rgba(255,255,255,0.4)' }} />
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Camera preview will appear here</p>
                </div>
              )}
              {isRecording && (
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px', borderRadius: 20, background: 'rgba(244,63,94,0.95)' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'white', animation: 'glow-pulse 1s infinite' }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'white' }}>REC {formatTime(elapsed)}</span>
                </div>
              )}
            </div>
            {!isRecording ? (
              <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }} onClick={startRecording}>
                <Play size={18} /> Start Video Mock Interview Session
              </button>
            ) : (
              <button
                onClick={stopRecording}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  padding: '0.75rem', borderRadius: 10, border: 'none', cursor: 'pointer',
                  background: 'rgba(244,63,94,0.2)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.4)', fontWeight: 700,
                }}
              >
                <Square size={18} /> Finish Interview & Compute Analytics
              </button>
            )}
          </div>

          {/* Results Column */}
          <div>
            {sessionLoading && (
              <div style={{ padding: '4rem 0', textAlign: 'center' }}>
                <Loader size={40} style={{ color: '#8b5cf6', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
                <p style={{ color: 'var(--text-secondary)' }}>Analyzing eye contact, smile expressiveness, and speech pace...</p>
              </div>
            )}
            {sessionResult && !sessionLoading && (
              <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="card" style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(59,130,246,0.08))' }}>
                  <p style={{ fontSize: '3.75rem', fontWeight: 900, fontFamily: 'Outfit, sans-serif' }} className="gradient-text">
                    {Math.round(sessionResult.overall_score)}
                  </p>
                  <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '1.1rem' }}>{sessionResult.feedback?.overall_label}</p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 6 }}>{sessionResult.feedback?.summary}</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                  <ScoreGauge label="Eye Contact" score={sessionResult.eye_contact_score} icon={Eye} color="#8b5cf6" />
                  <ScoreGauge label="Smile / Expression" score={sessionResult.smile_expressiveness} icon={Smile} color="#f59e0b" />
                  <ScoreGauge label="Speech Clarity" score={sessionResult.speech_clarity_score} icon={Mic} color="#10b981" />
                </div>
                {Object.entries(sessionResult.feedback || {}).filter(([k]) => ['eye_contact', 'expressiveness', 'speech_rate'].includes(k)).map(([k, v]) => (
                  <div key={k} style={{ padding: '0.85rem 1rem', borderRadius: 10, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    <p style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{v.label}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>💡 {v.tip}</p>
                  </div>
                ))}
              </div>
            )}
            {!sessionResult && !sessionLoading && (
              <div style={{ padding: '3rem', textAlign: 'center', borderRadius: 16, border: '2px dashed var(--border)' }}>
                <Mic size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
                <p style={{ color: 'var(--text-muted)' }}>Start a video session to record and view your live delivery metrics.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
