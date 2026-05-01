import React, { useState, useCallback } from 'react'
import { Search, MapPin, Clock, DollarSign, ExternalLink,
         Briefcase, RefreshCw, AlertCircle, Wifi } from 'lucide-react'
import { useJobs } from '../hooks/useJobs'
import './JobsPage.css'

const CATEGORIES = [
  { value: 'all',      label: 'All Jobs' },
  { value: 'IT Jobs',  label: 'IT & Tech' },
  { value: 'Creative', label: 'Design' },
  { value: 'Finance',  label: 'Finance' },
  { value: 'Marketing',label: 'Marketing' },
]

function formatSalary(min, max) {
  if (!min && !max) return null
  const fmt = n => n >= 1000 ? `৳${Math.round(n / 1000)}k` : `৳${n}`
  if (min && max) return `${fmt(min)} – ${fmt(max)}`
  if (min) return `From ${fmt(min)}`
  return `Up to ${fmt(max)}`
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return `${Math.floor(days / 7)}w ago`
}

function JobCard({ job }) {
  const salary = formatSalary(job.salary_min, job.salary_max)

  return (
    <article className="job-card animate-fade-up">
      <div className="job-card__header">
        <div className="job-card__company-avatar">
          {job.company?.display_name?.charAt(0) || '?'}
        </div>
        <div className="job-card__meta">
          <h3 className="job-card__title">{job.title}</h3>
          <span className="job-card__company">{job.company?.display_name}</span>
        </div>
        {job.source === 'live' && (
          <span className="badge badge-green job-card__live">
            <Wifi size={10} /> Live
          </span>
        )}
      </div>

      <p className="job-card__description">
        {job.description?.slice(0, 140)}
        {job.description?.length > 140 ? '...' : ''}
      </p>

      <div className="job-card__tags">
        {job.location?.display_name && (
          <span className="tag">
            <MapPin size={11} />
            {job.location.display_name}
          </span>
        )}
        {job.contract_type && (
          <span className="tag">
            <Briefcase size={11} />
            {job.contract_type}
          </span>
        )}
        {job.created && (
          <span className="tag">
            <Clock size={11} />
            {timeAgo(job.created)}
          </span>
        )}
        {salary && (
          <span className="tag">
            <DollarSign size={11} />
            {salary}
          </span>
        )}
      </div>

      <div className="job-card__footer">
        <span className="badge badge-teal">{job.category?.label || 'General'}</span>
        <a
          href={job.redirect_url || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline job-card__apply"
        >
          Apply Now <ExternalLink size={13} />
        </a>
      </div>
    </article>
  )
}

function JobsSkeleton() {
  return (
    <div className="jobs-grid">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="job-skeleton">
          <div className="job-skeleton__header">
            <div className="job-skeleton__avatar" />
            <div>
              <div className="job-skeleton__line job-skeleton__line--title" />
              <div className="job-skeleton__line job-skeleton__line--sub" />
            </div>
          </div>
          <div className="job-skeleton__line" />
          <div className="job-skeleton__line job-skeleton__line--short" />
          <div className="job-skeleton__tags">
            {[1,2,3].map(t => <div key={t} className="job-skeleton__tag" />)}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function JobsPage() {
  const [searchInput, setSearchInput] = useState('')
  const [activeSearch, setActiveSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  const { jobs, loading, error, refetch } = useJobs({
    query:  activeSearch,
    filter: activeFilter,
  })

  const handleSearch = useCallback((e) => {
    e.preventDefault()
    setActiveSearch(searchInput)
  }, [searchInput])

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Page Header */}
        <div className="jobs-header animate-fade-up">
          <div>
            <h1 className="section-title">Live Job Market</h1>
            <p className="section-subtitle">
              Real-time openings from top companies — Bangladesh & remote
            </p>
          </div>
          <button
            className="btn btn-ghost jobs-refresh"
            onClick={refetch}
            disabled={loading}
          >
            <RefreshCw size={15} className={loading ? 'spinning' : ''} />
            Refresh
          </button>
        </div>

        {/* Search Bar */}
        <form className="jobs-search" onSubmit={handleSearch}>
          <div className="jobs-search__input-wrap">
            <Search size={18} className="jobs-search__icon" />
            <input
              type="text"
              className="jobs-search__input"
              placeholder="Search jobs, companies, skills..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {/* Category Filters */}
        <div className="jobs-filters">
          {CATEGORIES.map(cat => (
            <button
              key={cat.value}
              className={`jobs-filter-btn ${activeFilter === cat.value ? 'jobs-filter-btn--active' : ''}`}
              onClick={() => setActiveFilter(cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* API Key Notice (dev only — shows when no keys configured) */}
        {error && (
          <div className="jobs-notice jobs-notice--warn">
            <AlertCircle size={16} />
            <div>
              <strong>Live jobs unavailable.</strong> Showing curated Bangladesh jobs.
              <span className="jobs-notice__detail"> ({error})</span>
            </div>
          </div>
        )}

        {/* Results Count */}
        {!loading && (
          <p className="jobs-count">
            Showing <strong>{jobs.length}</strong> job{jobs.length !== 1 ? 's' : ''}
            {activeSearch && ` for "${activeSearch}"`}
          </p>
        )}

        {/* Job Cards */}
        {loading ? (
          <JobsSkeleton />
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <Briefcase size={48} />
            <h3>No jobs found</h3>
            <p>Try a different search term or clear your filters.</p>
            <button
              className="btn btn-outline"
              style={{ marginTop: 16 }}
              onClick={() => { setActiveSearch(''); setSearchInput(''); setActiveFilter('all'); }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="jobs-grid">
            {jobs.map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
