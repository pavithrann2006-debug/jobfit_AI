import { useState, useEffect } from 'react'
import { communityAPI } from '../services/api'
import { useAuth } from '../context/useAuth'
import {
  Users, MessageSquare, ThumbsUp, Trash2, Plus, Filter,
  Sparkles, Share2, Tag, Search, CheckCircle2
} from 'lucide-react'

const CATEGORIES = [
  { id: 'all', label: 'All Discussions' },
  { id: 'General', label: 'General' },
  { id: 'Resume Review', label: 'Resume Review' },
  { id: 'Interview Experience', label: 'Interview Experience' },
  { id: 'Career Advice', label: 'Career Advice' },
  { id: 'Referral', label: 'Referral & Networking' },
]

export default function CommunityHub() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'General',
  })
  const [submitting, setSubmitting] = useState(false)

  const fetchPosts = async () => {
    setLoading(true)
    try {
      const res = await communityAPI.getPosts(selectedCategory)
      setPosts(res.data || [])
    } catch {
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [selectedCategory])

  const handleCreatePost = async (e) => {
    e.preventDefault()
    if (!formData.title.trim() || !formData.content.trim()) return
    setSubmitting(true)
    try {
      await communityAPI.createPost(formData)
      setIsModalOpen(false)
      setFormData({ title: '', content: '', category: 'General' })
      fetchPosts()
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to create post')
    } finally {
      setSubmitting(false)
    }
  }

  const handleLike = async (postId) => {
    try {
      const res = await communityAPI.likePost(postId)
      setPosts(posts.map(p => p.id === postId ? { ...p, likes_count: res.data.likes_count } : p))
    } catch {
      // ignore
    }
  }

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this post?')) return
    try {
      await communityAPI.deletePost(postId)
      setPosts(posts.filter(p => p.id !== postId))
    } catch {
      alert('Failed to delete post')
    }
  }

  const filteredPosts = posts.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.author_name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div style={{ padding: '2rem', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Users style={{ color: 'var(--accent-purple)' }} /> Community Career Hub
          </h1>
          <p className="section-subtitle">
            Connect with peers, share interview experiences, get resume feedback, and find referral opportunities.
          </p>
        </div>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={18} /> Start a Discussion
        </button>
      </div>

      {/* Categories & Search */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: 10, border: '1px solid var(--border)' }}>
          <Search size={18} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search discussions, topics, or authors..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%', fontSize: '0.9rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: 4 }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className="btn-ghost"
              style={{
                borderRadius: 20,
                padding: '0.4rem 1rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                background: selectedCategory === cat.id ? 'var(--accent-purple)' : 'var(--bg-secondary)',
                color: selectedCategory === cat.id ? 'white' : 'var(--text-secondary)',
                border: selectedCategory === cat.id ? 'none' : '1px solid var(--border)'
              }}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Posts */}
      {loading ? (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 140 }} />)}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
          <MessageSquare size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Discussions Found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
            Be the first to share your thoughts or ask a question in this category!
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          {filteredPosts.map(post => (
            <div key={post.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: 'linear-gradient(135deg, #7c3aed, #3b82f6)',
                    color: 'white', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {post.author_name ? post.author_name[0].toUpperCase() : 'U'}
                  </div>
                  <div>
                    <p style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {post.author_name}
                    </p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(post.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                <span className="badge badge-purple" style={{ textTransform: 'capitalize' }}>
                  <Tag size={12} /> {post.category}
                </span>
              </div>

              <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: 4 }}>
                {post.title}
              </h2>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, whitespace: 'pre-line' }}>
                {post.content}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
                <button
                  className="btn-ghost"
                  onClick={() => handleLike(post.id)}
                  style={{ gap: '0.4rem', color: post.likes_count > 0 ? '#3b82f6' : 'var(--text-muted)' }}
                >
                  <ThumbsUp size={16} /> {post.likes_count} Likes
                </button>

                {post.is_mine && (
                  <button
                    className="btn-ghost"
                    onClick={() => handleDelete(post.id)}
                    style={{ color: '#f43f5e', fontSize: '0.8rem' }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Post Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(7, 7, 20, 0.8)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: 540, background: 'var(--bg-card)', border: '1px solid var(--border-light)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', fontFamily: 'Outfit, sans-serif' }}>
              Create New Discussion Post
            </h2>
            <form onSubmit={handleCreatePost} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="form-label">Category</label>
                <select
                  className="input-field"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                >
                  {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tips for passing Meta System Design interview"
                  className="input-field"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Content *</label>
                <textarea
                  required
                  placeholder="Write your discussion details, question, or advice here..."
                  className="textarea-field"
                  style={{ minHeight: 140 }}
                  value={formData.content}
                  onChange={e => setFormData({ ...formData, content: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Publishing...' : 'Publish Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
