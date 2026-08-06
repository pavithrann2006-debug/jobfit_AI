import { useState, useRef, useEffect } from 'react'
import { interviewAPI } from '../services/api'
import { Video, Play, Square, ChevronRight, Star, Eye, Smile, Mic, Loader, ChevronDown, ChevronUp } from 'lucide-react'

function QuestionCard({ q, index, expanded, onToggle }) {
  const catColors = {
    'Technical': '#3b82f6', 'Behavioral': '#f59e0b',
    'System Design': '#8b5cf6', 'HR': '#10b981',
  }
  const color = catColors[q.category] || '#8b5cf6'
  return (
    <div style={{ border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden', marginBottom: 8 }}>
      <button onClick={onToggle} style={{
        width: '100%', padding: '0.875rem 1rem', background: 'var(--bg-card)',
        border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.75rem',
      }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}>
        <span style={{ width: 28, height: 28, borderRadius: 8, background: `${color}20`, color, fontSize: '0.8rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>Q{index + 1}</span>
        <div style={{ flex: 1, textAlign: 'left' }}>
          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{q.question}</p>
          <span style={{ fontSize: '0.7rem', padding: '1px 8px', borderRadius: 20, background: `${color}20`, color, fontWeight: 700 }}>{q.category}</span>
        </div>
        {expanded ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />}
      </button>
      {expanded && q.ideal_points && (
        <div style={{ padding: '1rem', background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: '0.72rem', fontWeight: 700, color, textTransform: 'uppercase', marginBottom: 8 }}>Key Points to Cover</p>
          {q.ideal_points.map((point, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 4, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              <span style={{ color, fontWeight: 700 }}>›</span> {point}
            </div>
          ))}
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
  const [qConfig, setQConfig] = useState({ target_role: 'Software Engineer', experience_level: 'Mid-Level' })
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

  const fetchQuestions = async () => {
    setQLoading(true)
    try {
      const res = await interviewAPI.generateQuestions(qConfig)
      setQuestions(res.data.questions || [])
    } catch { setQuestions([]) }
    finally { setQLoading(false) }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      setIsRecording(true)
      setElapsed(0)
      timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000)

      // Simulate signal processing
      setTimeout(() => {
        setSessionData({
          frames: 180 + Math.floor(Math.random() * 40),
          eyeRatio: 0.72 + Math.random() * 0.2,
          smileRatio: 0.45 + Math.random() * 0.3,
          wpm: 125 + Math.floor(Math.random() * 40),
          transcript: "I have extensive experience building scalable systems using microservices architecture..."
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
    <div style={{ padding: '2rem', maxWidth: 1100 }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 className="section-title">Mock Interview</h1>
        <p className="section-subtitle">Practice with AI-generated questions and get analytical feedback on your performance.</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', padding: 4, borderRadius: 12, background: 'var(--bg-secondary)', width: 'fit-content' }}>
        {[{ id: 'questions', label: '📋 Question Bank' }, { id: 'session', label: '🎥 Live Session' }].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            padding: '0.5rem 1.25rem', borderRadius: 8, border: 'none', cursor: 'pointer',
            fontSize: '0.875rem', fontWeight: 600, transition: 'all 0.2s ease',
            background: activeTab === tab.id ? 'linear-gradient(135deg, #7c3aed, #3b82f6)' : 'transparent',
            color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'questions' && (
        <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '1.5rem' }}>
          <div className="card" style={{ height: 'fit-content' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--text-primary)' }}>Configure Questions</h3>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Target Role</label>
              <input className="input-field" value={qConfig.target_role}
                onChange={e => setQConfig(p => ({ ...p, target_role: e.target.value }))} />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label className="form-label">Experience Level</label>
              <select className="input-field" value={qConfig.experience_level}
                onChange={e => setQConfig(p => ({ ...p, experience_level: e.target.value }))}>
                {['Entry-Level', 'Mid-Level', 'Senior', 'Staff/Principal', 'Director'].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <button className="btn-primary w-full justify-center" onClick={fetchQuestions} disabled={qLoading} style={{ width: '100%', justifyContent: 'center' }}>
              {qLoading ? <><Loader size={15} className="animate-spin" /> Generating...</> : 'Generate Questions'}
            </button>
          </div>

          <div>
            {questions.length === 0 && !qLoading && (
              <div style={{ padding: '3rem', textAlign: 'center', borderRadius: 16, border: '2px dashed var(--border)' }}>
                <ChevronRight size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
                <p style={{ color: 'var(--text-muted)' }}>Configure and generate interview questions to get started.</p>
              </div>
            )}
            {questions.map((q, i) => (
              <QuestionCard key={i} q={q} index={i} expanded={expandedQ === i} onToggle={() => setExpandedQ(expandedQ === i ? -1 : i)} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'session' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Webcam */}
          <div className="card">
            <div style={{ borderRadius: 12, overflow: 'hidden', background: '#000', marginBottom: '1rem', position: 'relative' }}>
              <video ref={videoRef} autoPlay muted style={{ width: '100%', height: 280, objectFit: 'cover', display: 'block' }} />
              {!isRecording && (
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)' }}>
                  <Video size={48} style={{ color: 'rgba(255,255,255,0.3)' }} />
                </div>
              )}
              {isRecording && (
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: 'rgba(244,63,94,0.9)' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'white', animation: 'glow-pulse 1s infinite' }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'white' }}>REC {formatTime(elapsed)}</span>
                </div>
              )}
            </div>
            {!isRecording ? (
              <button className="btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={startRecording}>
                <Play size={18} /> Start Session
              </button>
            ) : (
              <button onClick={stopRecording} style={{
                width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '0.65rem', borderRadius: 10, border: 'none', cursor: 'pointer',
                background: 'rgba(244,63,94,0.15)', color: '#fb7185', border: '1px solid rgba(244,63,94,0.3)', fontWeight: 700,
              }}>
                <Square size={18} /> End Session & Analyze
              </button>
            )}
          </div>

          {/* Results */}
          <div>
            {sessionLoading && (
              <div style={{ padding: '3rem', textAlign: 'center' }}>
                <Loader size={40} style={{ color: '#8b5cf6', animation: 'spin 1s linear infinite', margin: '0 auto 1rem' }} />
                <p style={{ color: 'var(--text-secondary)' }}>Analyzing your performance...</p>
              </div>
            )}
            {sessionResult && !sessionLoading && (
              <div className="fade-in-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="card" style={{ textAlign: 'center', background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(59,130,246,0.08))' }}>
                  <p style={{ fontSize: '3.5rem', fontWeight: 900, fontFamily: 'Outfit, sans-serif' }} className="gradient-text">
                    {Math.round(sessionResult.overall_score)}
                  </p>
                  <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{sessionResult.feedback?.overall_label}</p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 8 }}>{sessionResult.feedback?.summary}</p>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                  <ScoreGauge label="Eye Contact" score={sessionResult.eye_contact_score} icon={Eye} color="#8b5cf6" />
                  <ScoreGauge label="Expression" score={sessionResult.smile_expressiveness} icon={Smile} color="#f59e0b" />
                  <ScoreGauge label="Speech Rate" score={sessionResult.speech_clarity_score} icon={Mic} color="#10b981" />
                </div>
                {Object.entries(sessionResult.feedback || {}).filter(([k]) => ['eye_contact','expressiveness','speech_rate'].includes(k)).map(([k, v]) => (
                  <div key={k} style={{ padding: '0.75rem', borderRadius: 10, background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>{v.label}</p>
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>💡 {v.tip}</p>
                  </div>
                ))}
              </div>
            )}
            {!sessionResult && !sessionLoading && (
              <div style={{ padding: '3rem', textAlign: 'center', borderRadius: 16, border: '2px dashed var(--border)' }}>
                <Mic size={48} style={{ color: 'var(--text-muted)', margin: '0 auto 1rem' }} />
                <p style={{ color: 'var(--text-muted)' }}>Start a session to see your performance analytics here.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
