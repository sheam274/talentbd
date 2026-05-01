import React, { useState, useEffect } from 'react'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { Play, Clock, BookOpen, Star, ChevronRight, Search, Youtube } from 'lucide-react'
import './LearningHubPage.css'

const CATEGORIES = ['All', 'Web Dev', 'Data Science', 'Career', 'Design', 'DevOps', 'AI / ML', 'Mobile', 'Other']

// Static fallback videos
const STATIC_VIDEOS = [
  { id: 's1', title: 'React.js Complete Course 2024', instructor: 'Traversy Media', category: 'Web Dev', duration: '12h 30m', level: 'Beginner', youtubeId: 'w7ejDZ8SWv8', thumbnail: 'https://img.youtube.com/vi/w7ejDZ8SWv8/hqdefault.jpg', description: 'Learn React from scratch — hooks, context, routing, and real-world projects.', tags: ['React', 'JavaScript', 'Frontend'] },
  { id: 's2', title: 'Node.js & Express for Beginners', instructor: 'Traversy Media', category: 'Web Dev', duration: '8h 15m', level: 'Beginner', youtubeId: 'fBNz5xF-Kx4', thumbnail: 'https://img.youtube.com/vi/fBNz5xF-Kx4/hqdefault.jpg', description: 'Build REST APIs and server-side applications with Node.js and Express.', tags: ['Node.js', 'Express', 'Backend'] },
  { id: 's3', title: 'Python for Data Science', instructor: 'freeCodeCamp', category: 'Data Science', duration: '6h 00m', level: 'Intermediate', youtubeId: 'LHBE6Q9oYDo', thumbnail: 'https://img.youtube.com/vi/LHBE6Q9oYDo/hqdefault.jpg', description: 'Pandas, NumPy, Matplotlib — everything you need to start analyzing data.', tags: ['Python', 'Pandas', 'Data'] },
  { id: 's4', title: 'How to Write a Winning CV', instructor: 'CareerVidz', category: 'Career', duration: '45m', level: 'All Levels', youtubeId: 'aKjsy-b00QM', thumbnail: 'https://img.youtube.com/vi/aKjsy-b00QM/hqdefault.jpg', description: 'Learn the exact formula hiring managers look for. ATS-optimized CV tips.', tags: ['CV', 'Career', 'Jobs'] },
  { id: 's5', title: 'Figma UI/UX Design Masterclass', instructor: 'DesignCourse', category: 'Design', duration: '10h 20m', level: 'Beginner', youtubeId: 'FTFaQWZBqQ8', thumbnail: 'https://img.youtube.com/vi/FTFaQWZBqQ8/hqdefault.jpg', description: 'Design stunning UIs from wireframe to prototype. Learn design systems.', tags: ['Figma', 'UI/UX', 'Design'] },
  { id: 's6', title: 'Docker & Kubernetes Crash Course', instructor: 'TechWorld with Nana', category: 'DevOps', duration: '5h 00m', level: 'Intermediate', youtubeId: '3c-iBn73dDE', thumbnail: 'https://img.youtube.com/vi/3c-iBn73dDE/hqdefault.jpg', description: 'Containerize applications with Docker and orchestrate with Kubernetes.', tags: ['Docker', 'Kubernetes', 'DevOps'] },
  { id: 's7', title: 'Machine Learning with Python', instructor: 'Sentdex', category: 'AI / ML', duration: '14h 30m', level: 'Intermediate', youtubeId: 'OGxgnH8y2NM', thumbnail: 'https://img.youtube.com/vi/OGxgnH8y2NM/hqdefault.jpg', description: 'scikit-learn, neural networks, and real ML projects from scratch.', tags: ['ML', 'Python', 'AI'] },
  { id: 's8', title: 'Job Interview Tips — Tech Industry', instructor: 'CS Dojo', category: 'Career', duration: '1h 15m', level: 'All Levels', youtubeId: '1qw5ITr3k9E', thumbnail: 'https://img.youtube.com/vi/1qw5ITr3k9E/hqdefault.jpg', description: 'Ace coding interviews, behavioral questions, and salary negotiation.', tags: ['Interview', 'Career', 'Tech'] },
]

const LEVEL_COLORS = { 'Beginner': 'badge-green', 'Intermediate': 'badge-orange', 'All Levels': 'badge-teal', 'Advanced': 'badge-orange' }

function VideoModal({ video, onClose }) {
  return (
    <div className="lh-modal-overlay" onClick={onClose}>
      <div className="lh-modal" onClick={e => e.stopPropagation()}>
        <button className="lh-modal__close" onClick={onClose}>✕</button>
        <div className="lh-modal__video">
          <iframe src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen />
        </div>
        <div className="lh-modal__info">
          <h3>{video.title}</h3>
          <p>{video.instructor} · {video.duration}</p>
        </div>
      </div>
    </div>
  )
}

function CourseCard({ video, onPlay }) {
  return (
    <article className="course-card animate-fade-up">
      <div className="course-card__thumb" onClick={() => onPlay(video)}>
        <img src={video.thumbnail} alt={video.title} loading="lazy" />
        <div className="course-card__play">
          <div><Play size={20} fill="currentColor" /></div>
        </div>
        <span className={`badge ${LEVEL_COLORS[video.level] || 'badge-teal'} course-card__level`}>
          {video.level}
        </span>
      </div>
      <div className="course-card__body">
        <div className="course-card__meta">
          <span className="tag">{video.category}</span>
        </div>
        <h3 className="course-card__title" onClick={() => onPlay(video)}>
          {video.title}
        </h3>
        {video.description && (
          <p className="course-card__desc">{video.description.slice(0, 100)}{video.description.length > 100 ? '…' : ''}</p>
        )}
        <div className="course-card__footer">
          <span className="course-card__instructor">{video.instructor}</span>
          {video.duration && (
            <span className="course-card__duration"><Clock size={12} /> {video.duration}</span>
          )}
        </div>
        {video.tags?.length > 0 && (
          <div className="course-card__tags">
            {video.tags.slice(0, 3).map(t => <span key={t} className="tag">{t}</span>)}
          </div>
        )}
        <button className="btn btn-outline course-card__cta" onClick={() => onPlay(video)}>
          Watch Now <ChevronRight size={14} />
        </button>
      </div>
    </article>
  )
}

export default function LearningHubPage() {
  const [videos, setVideos]           = useState([])
  const [loading, setLoading]         = useState(true)
  const [activeCategory, setCategory] = useState('All')
  const [search, setSearch]           = useState('')
  const [activeVideo, setVideo]       = useState(null)
  const [page, setPage]               = useState(1)
  const PER_PAGE = 12

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const snap = await getDocs(query(collection(db, 'videos'), orderBy('createdAt', 'desc')))
        const dbVideos = snap.docs.map(d => ({ id: d.id, ...d.data() }))
        // Show Firestore videos first, then static fallbacks for any gaps
        setVideos(dbVideos.length > 0 ? dbVideos : STATIC_VIDEOS)
      } catch {
        setVideos(STATIC_VIDEOS)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const filtered = videos.filter(v => {
    const matchesCat = activeCategory === 'All' || v.category === activeCategory
    const matchesQ   = !search ||
      v.title?.toLowerCase().includes(search.toLowerCase()) ||
      v.tags?.some(t => t.toLowerCase().includes(search.toLowerCase())) ||
      v.instructor?.toLowerCase().includes(search.toLowerCase())
    return matchesCat && matchesQ
  })

  const paginated = filtered.slice(0, page * PER_PAGE)
  const hasMore   = paginated.length < filtered.length

  // Reset page on filter change
  useEffect(() => setPage(1), [activeCategory, search])

  return (
    <div className="page-wrapper">
      <div className="container">
        <div className="lh-header animate-fade-up">
          <div>
            <h1 className="section-title">Learning Hub</h1>
            <p className="section-subtitle">
              {loading ? 'Loading courses...' : `${filtered.length} free courses — grow your skills today`}
            </p>
          </div>
          <div className="lh-stats">
            <div className="lh-stat">
              <strong>{videos.length}+</strong>
              <span>Courses</span>
            </div>
            <div className="lh-stat">
              <strong>Free</strong>
              <span>Always</span>
            </div>
          </div>
        </div>

        <div className="lh-search-wrap">
          <Search size={16} className="lh-search__icon" />
          <input type="text" className="form-input lh-search"
            placeholder="Search courses, skills, instructors..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div className="lh-categories">
          {CATEGORIES.map(cat => (
            <button key={cat}
              className={`jobs-filter-btn ${activeCategory === cat ? 'jobs-filter-btn--active' : ''}`}
              onClick={() => setCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>

        <p className="jobs-count">
          <strong>{filtered.length}</strong> course{filtered.length !== 1 ? 's' : ''} available
        </p>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="spinner" style={{ width: 40, height: 40 }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <BookOpen size={48} />
            <h3>No courses found</h3>
            <p>Try a different search or category.</p>
          </div>
        ) : (
          <>
            <div className="courses-grid">
              {paginated.map(video => (
                <CourseCard key={video.id} video={video} onPlay={setVideo} />
              ))}
            </div>
            {hasMore && (
              <div style={{ textAlign: 'center', marginTop: 40 }}>
                <button className="btn btn-outline" onClick={() => setPage(p => p + 1)}
                  style={{ padding: '12px 40px' }}>
                  Load More Courses
                </button>
              </div>
            )}
          </>
        )}
      </div>
      {activeVideo && <VideoModal video={activeVideo} onClose={() => setVideo(null)} />}
    </div>
  )
}
