import React, { useState, useEffect, useCallback } from 'react'
import {
  collection, getDocs, addDoc, deleteDoc,
  doc, serverTimestamp, orderBy, query,
  writeBatch, updateDoc,
} from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { Plus, Search, Trash2, Youtube, Upload, X, Play, Edit2 } from 'lucide-react'
import './Admin.css'

const CATEGORIES = ['Web Dev', 'Data Science', 'Career', 'Design', 'DevOps', 'AI / ML', 'Mobile', 'Other']
const LEVELS     = ['Beginner', 'Intermediate', 'Advanced', 'All Levels']

const BLANK_VIDEO = {
  title: '', instructor: '', youtubeId: '', category: 'Web Dev',
  level: 'Beginner', duration: '', description: '', tags: '',
}

// Extract YouTube video ID from various URL formats
function extractYouTubeId(input) {
  if (!input) return ''
  // Already an ID (11 chars, no slash)
  if (/^[a-zA-Z0-9_-]{11}$/.test(input.trim())) return input.trim()
  // URL format
  const match = input.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  return match ? match[1] : ''
}

// ── Video modal ───────────────────────────────────────────────────────────────
function VideoModal({ video, onClose, onSave }) {
  const [form, setForm]     = useState(video || BLANK_VIDEO)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [preview, setPreview] = useState(video?.youtubeId || '')

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleIdChange = (val) => {
    update('youtubeId', val)
    const id = extractYouTubeId(val)
    setPreview(id)
  }

  const handleSave = async () => {
    const videoId = extractYouTubeId(form.youtubeId)
    if (!form.title || !videoId) return setError('Title and valid YouTube URL/ID are required.')

    setLoading(true)
    try {
      const payload = {
        ...form,
        youtubeId: videoId,
        thumbnail: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
        createdAt: serverTimestamp(),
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
        <h2>{video?.id ? 'Edit Video' : 'Add Video'}</h2>

        {error && (
          <div className="auth-error" style={{ marginBottom: 16 }}>
            <X size={14} /><span>{error}</span>
          </div>
        )}

        <div className="admin-modal-form">
          {/* Preview */}
          {preview && (
            <div style={{ aspectRatio: '16/9', borderRadius: 10, overflow: 'hidden', background: '#000' }}>
              <img
                src={`https://img.youtube.com/vi/${preview}/hqdefault.jpg`}
                alt="Preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">YouTube URL or Video ID *</label>
            <div style={{ position: 'relative' }}>
              <Youtube size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-error)' }} />
              <input className="form-input" style={{ paddingLeft: 36 }}
                placeholder="https://youtube.com/watch?v=... or video ID"
                value={form.youtubeId}
                onChange={e => handleIdChange(e.target.value)} />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Title *</label>
              <input className="form-input" placeholder="React.js Complete Course"
                value={form.title} onChange={e => update('title', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Instructor</label>
              <input className="form-input" placeholder="Traversy Media"
                value={form.instructor} onChange={e => update('instructor', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-input" value={form.category} onChange={e => update('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Level</label>
              <select className="form-input" value={form.level} onChange={e => update('level', e.target.value)}>
                {LEVELS.map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Duration</label>
              <input className="form-input" placeholder="e.g. 8h 30m"
                value={form.duration} onChange={e => update('duration', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Tags (comma-separated)</label>
              <input className="form-input" placeholder="React, JavaScript, Frontend"
                value={form.tags} onChange={e => update('tags', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" rows={3}
              placeholder="Brief description of what learners will get from this course..."
              value={form.description} onChange={e => update('description', e.target.value)} />
          </div>
        </div>

        <div className="admin-modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Saving...</> : 'Save Video'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Bulk import modal ─────────────────────────────────────────────────────────
function BulkImportModal({ onClose, onImport }) {
  const [text, setText]   = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const example = `React Complete Course,Traversy Media,w7ejDZ8SWv8,Web Dev,Beginner,12h 30m,React JavaScript Frontend
Python for ML,freeCodeCamp,LHBE6Q9oYDo,Data Science,Intermediate,6h 00m,Python ML AI`

  const handleImport = async () => {
    const lines = text.trim().split('\n').filter(Boolean)
    if (!lines.length) return setError('Paste at least one video line.')

    setLoading(true)
    try {
      const batch   = writeBatch(db)
      const colRef  = collection(db, 'videos')
      let   count   = 0

      for (const line of lines) {
        const [title, instructor, youtubeId, category, level, duration, tagsRaw] =
          line.split(',').map(s => s.trim())

        const id = extractYouTubeId(youtubeId)
        if (!title || !id) continue

        const ref = doc(colRef)
        batch.set(ref, {
          title,
          instructor: instructor || '',
          youtubeId:  id,
          category:   category  || 'Other',
          level:      level     || 'All Levels',
          duration:   duration  || '',
          tags:       tagsRaw ? tagsRaw.split(' ').filter(Boolean) : [],
          thumbnail:  `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
          description:'',
          createdAt:  serverTimestamp(),
        })
        count++
      }

      await batch.commit()
      onImport(count)
      onClose()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
        <h2>Bulk Import Videos</h2>
        <p style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>
          Paste one video per line in CSV format:<br />
          <code style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>
            title, instructor, youtubeId/URL, category, level, duration, tags(space-separated)
          </code>
        </p>

        <div className="form-group" style={{ marginBottom: 12 }}>
          <button className="btn btn-ghost" style={{ fontSize: '0.8rem' }}
            onClick={() => setText(example)}>
            Load example
          </button>
        </div>

        {error && (
          <div className="auth-error" style={{ marginBottom: 12 }}>
            <X size={14} /><span>{error}</span>
          </div>
        )}

        <textarea
          className="form-input"
          rows={12}
          placeholder={example}
          value={text}
          onChange={e => setText(e.target.value)}
          style={{ fontFamily: 'monospace', fontSize: '0.82rem' }}
        />

        <div className="admin-modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleImport} disabled={loading}>
            {loading
              ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Importing...</>
              : <><Upload size={14} /> Import Videos</>
            }
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function AdminVideos() {
  const [videos, setVideos]     = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [catFilter, setCat]     = useState('All')
  const [modal, setModal]       = useState(null)
  const [showBulk, setShowBulk] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const snap = await getDocs(query(collection(db, 'videos'), orderBy('createdAt', 'desc')))
      setVideos(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch { setVideos([]) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  const handleSave = async (payload) => {
    if (modal?.id) {
      await updateDoc(doc(db, 'videos', modal.id), payload)
    } else {
      await addDoc(collection(db, 'videos'), payload)
    }
    await load()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this video?')) return
    await deleteDoc(doc(db, 'videos', id))
    setVideos(v => v.filter(x => x.id !== id))
  }

  const cats = ['All', ...CATEGORIES]

  const filtered = videos.filter(v => {
    const matchesCat = catFilter === 'All' || v.category === catFilter
    const matchesQ   = !search ||
      v.title?.toLowerCase().includes(search.toLowerCase()) ||
      v.instructor?.toLowerCase().includes(search.toLowerCase())
    return matchesCat && matchesQ
  })

  return (
    <div>
      <div className="admin-page-header animate-fade-up">
        <div>
          <h1>Learning Hub Videos</h1>
          <p>Manage all video courses — add thousands via bulk import</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-outline" onClick={() => setShowBulk(true)}>
            <Upload size={15} /> Bulk Import
          </button>
          <button className="btn btn-primary" onClick={() => setModal('add')}>
            <Plus size={15} /> Add Video
          </button>
        </div>
      </div>

      {/* Category filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {cats.map(c => (
          <button
            key={c}
            className={`jobs-filter-btn ${catFilter === c ? 'jobs-filter-btn--active' : ''}`}
            onClick={() => setCat(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Video grid */}
      <div className="admin-table-wrap animate-fade-up">
        <div className="admin-table-header">
          <h2>{filtered.length} Video{filtered.length !== 1 ? 's' : ''}</h2>
          <div className="admin-table-search">
            <Search size={14} />
            <input placeholder="Search videos..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Youtube size={40} />
            <h3>No videos found</h3>
            <p>Add your first video or use Bulk Import to add thousands at once.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Thumbnail</th>
                <th>Title</th>
                <th>Instructor</th>
                <th>Category</th>
                <th>Level</th>
                <th>Duration</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(video => (
                <tr key={video.id}>
                  <td>
                    <div style={{ width: 72, height: 40, borderRadius: 6, overflow: 'hidden', background: '#000', position: 'relative' }}>
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <Play size={12} style={{ position: 'absolute', bottom: 4, right: 4, color: 'white', opacity: 0.8 }} />
                    </div>
                  </td>
                  <td>
                    <strong style={{ fontSize: '0.875rem' }}>{video.title}</strong>
                    {video.tags?.length > 0 && (
                      <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                        {video.tags.slice(0, 3).map(t => (
                          <span key={t} style={{ fontSize: '0.7rem', padding: '1px 6px', background: 'var(--color-bg-elevated)', borderRadius: 10, color: 'var(--color-text-muted)' }}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{video.instructor}</td>
                  <td><span className="badge badge-teal">{video.category}</span></td>
                  <td><span className="badge badge-orange">{video.level}</span></td>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{video.duration}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-ghost" style={{ padding: '4px 8px' }}
                        onClick={() => setModal(video)}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-ghost" style={{ padding: '4px 8px', color: 'var(--color-error)' }}
                        onClick={() => handleDelete(video.id)}>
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
        <VideoModal
          video={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {showBulk && (
        <BulkImportModal
          onClose={() => setShowBulk(false)}
          onImport={(count) => {
            alert(`✅ Imported ${count} videos successfully!`)
            load()
          }}
        />
      )}
    </div>
  )
}
