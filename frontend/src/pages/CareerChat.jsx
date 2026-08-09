import { useState, useRef, useEffect } from 'react'
import { chatAPI } from '../services/api'
import { MessageSquare, Send, Bot, User, Loader, Sparkles } from 'lucide-react'

const SUGGESTIONS = [
  "How can I improve my ATS score?",
  "What skills am I missing for my target role?",
  "How should I prepare for a technical interview?",
  "What certifications would boost my profile?",
  "How do I write a better resume summary?",
  "Should I include a cover letter?",
]

function Message({ msg }) {
  const isBot = msg.role === 'assistant'
  return (
    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '1rem', justifyContent: isBot ? 'flex-start' : 'flex-end', flexDirection: isBot ? 'row' : 'row-reverse' }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10, flexShrink: 0,
        background: isBot ? 'linear-gradient(135deg, #7c3aed, #3b82f6)' : 'rgba(255,255,255,0.1)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {isBot ? <Bot size={18} color="white" /> : <User size={18} color="white" />}
      </div>
      <div style={{
        maxWidth: '75%', padding: '0.75rem 1rem', borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
        background: isBot ? 'var(--bg-card)' : 'linear-gradient(135deg, #7c3aed, #3b82f6)',
        border: isBot ? '1px solid var(--border)' : 'none',
        color: 'var(--text-primary)', fontSize: '0.875rem', lineHeight: 1.65,
        whiteSpace: 'pre-wrap',
      }}>
        {msg.content}
        {isBot && msg.sources?.length > 0 && (
          <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
            {msg.sources.map(s => (
              <span key={s} style={{ fontSize: '0.7rem', padding: '1px 8px', borderRadius: 20, background: 'rgba(124,58,237,0.15)', color: '#a78bfa', marginRight: 4 }}>📎 {s}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function CareerChat() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "👋 Hi! I'm your JobFit AI Career Assistant. I can answer questions about your resume, ATS score, job matches, missing skills, and career strategy — all based on your personal data. What would you like to know?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const sendMessage = async (text) => {
    const userMsg = text || input.trim()
    if (!userMsg || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)
    try {
      const res = await chatAPI.sendMessage({ message: userMsg })
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply, sources: res.data.sources_used }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting right now. Please ensure your resume has been uploaded and try again." }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 900, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 4rem)' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 className="section-title">Career Chat AI</h1>
        <p className="section-subtitle">Ask anything about your resume, job fit, or career path. Powered by your personal data.</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '1rem', minHeight: 0 }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', borderRadius: 16, background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          {messages.map((msg, i) => <Message key={i} msg={msg} />)}
          {loading && (
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #7c3aed, #3b82f6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Bot size={18} color="white" />
              </div>
              <div style={{ padding: '0.75rem 1rem', borderRadius: '4px 16px 16px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[0, 0.2, 0.4].map(d => (
                    <div key={d} style={{ width: 7, height: 7, borderRadius: '50%', background: '#8b5cf6', animation: 'glow-pulse 1.2s ease-in-out infinite', animationDelay: `${d}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => sendMessage(s)} style={{
                padding: '0.4rem 0.85rem', borderRadius: 20, border: '1px solid var(--border-light)',
                background: 'var(--bg-card)', color: 'var(--text-secondary)', fontSize: '0.78rem',
                fontWeight: 500, cursor: 'pointer', transition: 'all 0.2s ease',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#7c3aed'; e.currentTarget.style.color = '#a78bfa' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-light)'; e.currentTarget.style.color = 'var(--text-secondary)' }}>
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
          <textarea
            className="textarea-field" style={{ minHeight: 52, maxHeight: 120, resize: 'none' }}
            placeholder="Ask about your resume, job match, missing skills..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button className="btn-primary" onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{ flexShrink: 0, padding: '0.75rem' }}>
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
