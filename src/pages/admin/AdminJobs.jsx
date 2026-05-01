import React, { useState, useEffect } from 'react'
import {
  collection, getDocs, addDoc, updateDoc, deleteDoc,
  doc, serverTimestamp, orderBy, query,
} from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { Plus, Search, Trash2, Edit2, X, Briefcase } from 'lucide-react'
import './Admin.css'

const BLANK_JOB = {
  title: '', company: '', location: '', type: 'Full-time',
  category: 'IT Jobs', salary_min: '', salary_max: '',
  description: '', redirect_url: '',
}

const JOB_TYPES = ['Full-time', 'Part-time', 'Remote', 'Contract', 'Internship']
const CATEGORIES = ['IT Jobs', 'Creative & Design Jobs', 'Finance', 'Marketing', 'Education', 'Other']

function JobModal({ job, onClose, onSave }) {
  const [form, setForm]     = useState(job || BLANK_JOB)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.title || !form.company || !form.description)
      return setError('Title, company, and description are required.')

    setLoading(true)
    try {
      const payload = {
        ...form,
        salary_min:  Number(form.salary_min) || 0,
        salary_max:  Number(form.salary_max) || 0,
        source:      'admin',
        created:     serverTimestamp(),
      }
      await onSave(payload)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" onClick={e => e.stopPropagation()}>
        <h2>{job?.id ? 'Edit Job Listing' : 'Add New Job Listing'}</h2>

        {error && (
          <div className="auth-error" style={{ marginBottom: 16 }}>
            <X size={14} /><span>{error}</span>
          </div>
        )}

        <div className="admin-modal-form">
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Job Title *</label>
              <input className="form-input" placeholder="Frontend Developer"
                value={form.title} onChange={e => update('title', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Company *</label>
              <input className="form-input" placeholder="bKash Limited"
                value={form.company} onChange={e => update('company', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Location</label>
              <input className="form-input" placeholder="Dhaka, Bangladesh"
                value={form.location} onChange={e => update('location', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Job Type</label>
              <select className="form-input"
                value={form.type} onChange={e => update('type', e.target.value)}>
                {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-input"
                value={form.category} onChange={e => update('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Apply URL</label>
              <input className="form-input" placeholder="https://..."
                value={form.redirect_url} onChange={e => update('redirect_url', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Min Salary (৳)</label>
              <input className="form-input" type="number" placeholder="30000"
                value={form.salary_min} onChange={e => update('salary_min', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Max Salary (৳)</label>
              <input className="form-input" type="number" placeholder="60000"
                value={form.salary_max} onChange={e => update('salary_max', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-input" rows={5} placeholder="Describe the role, requirements, responsibilities..."
              value={form.description} onChange={e => update('description', e.target.value)} />
          </div>
        </div>

        <div className="admin-modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : 'Save Job'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminJobs() {
  const [jobs, setJobs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [modal, setModal]       = useState(null) // null | 'add' | job object

  const load = async () => {
    setLoading(true)
    try {
      const snap = await getDocs(query(collection(db, 'jobs'), orderBy('created', 'desc')))
      setJobs(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch { setJobs([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleSave = async (payload) => {
    if (modal?.id) {
      await updateDoc(doc(db, 'jobs', modal.id), payload)
    } else {
      await addDoc(collection(db, 'jobs'), payload)
    }
    await load()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this job listing?')) return
    await deleteDoc(doc(db, 'jobs', id))
    setJobs(j => j.filter(x => x.id !== id))
  }

  const filtered = jobs.filter(j =>
    j.title?.toLowerCase().includes(search.toLowerCase()) ||
    j.company?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="admin-page-header animate-fade-up">
        <div>
          <h1>Job Listings</h1>
          <p>Manage all job postings shown on the platform</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModal('add')}>
          <Plus size={15} /> Add Job
        </button>
      </div>

      <div className="admin-table-wrap animate-fade-up">
        <div className="admin-table-header">
          <h2>{filtered.length} Job{filtered.length !== 1 ? 's' : ''}</h2>
          <div className="admin-table-search">
            <Search size={14} />
            <input placeholder="Search jobs..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={40} />
            <h3>No jobs found</h3>
            <p>Add your first job listing above.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Company</th>
                <th>Category</th>
                <th>Type</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(job => (
                <tr key={job.id}>
                  <td>
                    <strong>{job.title}</strong>
                  </td>
                  <td style={{ color: 'var(--color-text-muted)' }}>{job.company}</td>
                  <td><span className="badge badge-teal">{job.category}</span></td>
                  <td><span className="badge badge-orange">{job.type}</span></td>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{job.location}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost" style={{ padding: '4px 8px' }}
                        onClick={() => setModal(job)}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '4px 8px', color: 'var(--color-error)' }}
                        onClick={() => handleDelete(job.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <JobModal
          job={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
