import { useState, useEffect } from 'react'
import { trackerAPI } from '../services/api'
import {
  Briefcase, Plus, Trash2, Edit2, MapPin, DollarSign,
  Calendar, CheckCircle, Clock, XCircle, Award, Filter, Search, Sparkles
} from 'lucide-react'

const STATUSES = [
  { id: 'Applied', label: 'Applied', color: '#3b82f6', icon: Clock },
  { id: 'Interview Scheduled', label: 'Interview Scheduled', color: '#f59e0b', icon: Calendar },
  { id: 'Offer Received', label: 'Offer Received', color: '#10b981', icon: Award },
  { id: 'Rejected', label: 'Rejected', color: '#f43f5e', icon: XCircle },
  { id: 'Withdrawn', label: 'Withdrawn', color: '#6b7280', icon: CheckCircle },
]

export default function JobTracker() {
  const [applications, setApplications] = useState([])
  const [stats, setStats] = useState({ total: 0 })
  const [loading, setLoading] = useState(true)
  const [activeStatusFilter, setActiveStatusFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    status: 'Applied',
    salary: '',
    location: '',
    applied_date: new Date().toISOString().split('T')[0],
    notes: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [listRes, statsRes] = await Promise.all([
        trackerAPI.list().catch(() => ({ data: [] })),
        trackerAPI.stats().catch(() => ({ data: { total: 0 } })),
      ])
      setApplications(listRes.data || [])
      setStats(statsRes.data || { total: 0 })
    } catch {
      setApplications([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleOpenModal = (app = null) => {
    if (app) {
      setEditingId(app.id)
      setFormData({
        company: app.company || '',
        position: app.position || '',
        status: app.status || 'Applied',
        salary: app.salary || '',
        location: app.location || '',
        applied_date: app.applied_date || new Date().toISOString().split('T')[0],
        notes: app.notes || '',
      })
    } else {
      setEditingId(null)
      setFormData({
        company: '',
        position: '',
        status: 'Applied',
        salary: '',
        location: '',
        applied_date: new Date().toISOString().split('T')[0],
        notes: '',
      })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.company.trim() || !formData.position.trim()) return
    setSubmitting(true)
    try {
      if (editingId) {
        await trackerAPI.update(editingId, formData)
      } else {
        await trackerAPI.create(formData)
      }
      setIsModalOpen(false)
      fetchData()
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to save application')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job application?')) return
    try {
      await trackerAPI.delete(id)
      fetchData()
    } catch (err) {
      alert('Failed to delete application')
    }
  }

  const handleStatusChange = async (app, newStatus) => {
    try {
      await trackerAPI.update(app.id, { ...app, status: newStatus })
      fetchData()
    } catch (err) {
      alert('Failed to update status')
    }
  }

  const filteredApps = applications.filter(app => {
    const matchesStatus = activeStatusFilter === 'All' || app.status === activeStatusFilter
    const matchesSearch = app.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          app.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (app.location && app.location.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesStatus && matchesSearch
  })

  return (
    <div style={{ padding: '2rem', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Briefcase style={{ color: 'var(--accent-purple)' }} /> Job Application Tracker
          </h1>
          <p className="section-subtitle">
            Organize, monitor, and optimize your job application pipeline.
          </p>
        </div>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add Application
        </button>
      </div>

      {/* Stats Summary Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(124,58,237,0.15)', color: '#a78bfa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={22} />
          </div>
          <div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Total Applications</p>
            <p style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif' }}>{stats.total || 0}</p>
          </div>
        </div>

        {STATUSES.map(st => {
          const key = st.id.lower().replace(/\s+/g, '_')
          const count = stats[key] || applications.filter(a => a.status === st.id).length
          const Icon = st.icon
          return (
            <div key={st.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer', borderColor: activeStatusFilter === st.id ? st.color : 'var(--border)' }} onClick={() => setActiveStatusFilter(activeStatusFilter === st.id ? 'All' : st.id)}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${st.color}20`, color: st.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={22} />
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{st.label}</p>
                <p style={{ fontSize: '1.75rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', color: st.color }}>{count}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: 240, background: 'var(--bg-secondary)', padding: '0.5rem 1rem', borderRadius: 10, border: '1px solid var(--border)' }}>
          <Search size={18} style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search company, position, location..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', outline: 'none', width: '100%', fontSize: '0.9rem' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: 2 }}>
          <button
            onClick={() => setActiveStatusFilter('All')}
            className={`btn-ghost ${activeStatusFilter === 'All' ? 'badge-purple' : ''}`}
            style={{ borderRadius: 8, padding: '0.4rem 0.8rem', fontWeight: 600 }}
          >
            All ({applications.length})
          </button>
          {STATUSES.map(st => (
            <button
              key={st.id}
              onClick={() => setActiveStatusFilter(activeStatusFilter === st.id ? 'All' : st.id)}
              className="btn-ghost"
              style={{
                borderRadius: 8,
                padding: '0.4rem 0.8rem',
                fontWeight: 600,
                background: activeStatusFilter === st.id ? `${st.color}25` : 'transparent',
                color: activeStatusFilter === st.id ? st.color : 'var(--text-secondary)',
                border: activeStatusFilter === st.id ? `1px solid ${st.color}40` : '1px solid transparent'
              }}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* Applications List */}
      {loading ? (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton" style={{ height: 100 }} />)}
        </div>
      ) : filteredApps.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
          <Briefcase size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No Applications Found</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 4 }}>
            {searchQuery || activeStatusFilter !== 'All' ? 'Try adjusting your filters or search query.' : 'Click "Add Application" above to start tracking your job search!'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {filteredApps.map(app => {
            const stObj = STATUSES.find(s => s.id === app.status) || STATUSES[0]
            return (
              <div key={app.id} className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flex: 1, minWidth: 280 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                    background: `${stObj.color}18`, border: `1px solid ${stObj.color}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: stObj.color
                  }}>
                    <Briefcase size={22} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{app.position}</h3>
                      <span style={{ fontSize: '0.9rem', color: 'var(--accent-violet)', fontWeight: 600 }}>@ {app.company}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: 4, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {app.location && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <MapPin size={14} /> {app.location}
                        </span>
                      )}
                      {app.salary && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#10b981', fontWeight: 600 }}>
                          <DollarSign size={14} /> {app.salary}
                        </span>
                      )}
                      {app.applied_date && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={14} /> Applied: {app.applied_date}
                        </span>
                      )}
                    </div>
                    {app.notes && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 6, background: 'var(--bg-secondary)', padding: '0.3rem 0.6rem', borderRadius: 6, display: 'inline-block' }}>
                        📝 {app.notes}
                      </p>
                    )}
                  </div>
                </div>

                {/* Status Switcher & Actions */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <select
                    value={app.status}
                    onChange={e => handleStatusChange(app, e.target.value)}
                    style={{
                      background: 'var(--bg-secondary)',
                      color: stObj.color,
                      border: `1px solid ${stObj.color}60`,
                      borderRadius: 8,
                      padding: '0.4rem 0.75rem',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      outline: 'none',
                    }}
                  >
                    {STATUSES.map(s => (
                      <option key={s.id} value={s.id} style={{ background: 'var(--bg-card)', color: 'var(--text-primary)' }}>
                        {s.label}
                      </option>
                    ))}
                  </select>

                  <button className="btn-ghost" onClick={() => handleOpenModal(app)} title="Edit Application">
                    <Edit2 size={16} />
                  </button>
                  <button className="btn-ghost" onClick={() => handleDelete(app.id)} title="Delete Application" style={{ color: '#f43f5e' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(7, 7, 20, 0.8)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: 520, background: 'var(--bg-card)', border: '1px solid var(--border-light)' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', fontFamily: 'Outfit, sans-serif' }}>
              {editingId ? 'Edit Job Application' : 'Add New Job Application'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="form-label">Company Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google, Stripe, Microsoft"
                  className="input-field"
                  value={formData.company}
                  onChange={e => setFormData({ ...formData, company: e.target.value })}
                />
              </div>

              <div>
                <label className="form-label">Position Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Senior Frontend Engineer"
                  className="input-field"
                  value={formData.position}
                  onChange={e => setFormData({ ...formData, position: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Status</label>
                  <select
                    className="input-field"
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value })}
                  >
                    {STATUSES.map(st => (
                      <option key={st.id} value={st.id}>{st.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Applied Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={formData.applied_date}
                    onChange={e => setFormData({ ...formData, applied_date: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Location</label>
                  <input
                    type="text"
                    placeholder="e.g. Remote, San Francisco, CA"
                    className="input-field"
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label">Salary Range</label>
                  <input
                    type="text"
                    placeholder="e.g. $140,000 - $160,000"
                    className="input-field"
                    value={formData.salary}
                    onChange={e => setFormData({ ...formData, salary: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Notes / Follow-ups</label>
                <textarea
                  placeholder="Recruiter contact, interview notes, referral details..."
                  className="textarea-field"
                  style={{ minHeight: 80 }}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Saving...' : editingId ? 'Update Application' : 'Save Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
