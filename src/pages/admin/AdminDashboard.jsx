import React, { useState, useEffect } from 'react'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { Users, Briefcase, BookOpen, FileText,
         TrendingUp, Eye, Download } from 'lucide-react'
import './Admin.css'

// ── Mini bar chart (no external lib needed) ───────────────────────────────────
function BarChart({ data, color }) {
  const max = Math.max(...data.map(d => d.value), 1)
  return (
    <div className="bar-chart">
      {data.map(row => (
        <div key={row.label} className="bar-chart__row">
          <span className="bar-chart__label">{row.label}</span>
          <div className="bar-chart__track">
            <div
              className="bar-chart__fill"
              style={{ width: `${(row.value / max) * 100}%`, background: color }}
            />
          </div>
          <span className="bar-chart__value">{row.value}</span>
        </div>
      ))}
    </div>
  )
}

// ── Donut chart (pure SVG) ─────────────────────────────────────────────────────
function DonutChart({ segments }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1
  let offset  = 0
  const R = 60, circ = 2 * Math.PI * R

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
      <svg width={140} height={140} viewBox="0 0 140 140">
        {segments.map((seg, i) => {
          const dash    = (seg.value / total) * circ
          const gap     = circ - dash
          const current = offset
          offset += dash
          return (
            <circle
              key={i}
              cx={70} cy={70} r={R}
              fill="none"
              stroke={seg.color}
              strokeWidth={20}
              strokeDasharray={`${dash} ${gap}`}
              strokeDashoffset={-current}
              transform="rotate(-90 70 70)"
              style={{ transition: 'stroke-dasharray 1s ease' }}
            />
          )
        })}
        <text x={70} y={74} textAnchor="middle"
          style={{ fontSize: 20, fontFamily: 'Syne,sans-serif', fontWeight: 800, fill: '#e8eaf0' }}>
          {total}
        </text>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {segments.map(seg => (
          <div key={seg.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: seg.color, flexShrink: 0 }} />
            <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
              {seg.label} <strong style={{ color: 'var(--color-text)' }}>({seg.value})</strong>
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, change, iconBg, iconColor }) {
  return (
    <div className="admin-stat-card animate-fade-up">
      <div className="admin-stat-card__header">
        <div className="admin-stat-card__icon"
          style={{ background: iconBg }}>
          <Icon size={20} style={{ color: iconColor }} />
        </div>
        {change !== undefined && (
          <span className={`admin-stat-card__change change--${change >= 0 ? 'up' : 'down'}`}>
            {change >= 0 ? '+' : ''}{change}%
          </span>
        )}
      </div>
      <div className="admin-stat-card__value">{value ?? '—'}</div>
      <div className="admin-stat-card__label">{label}</div>
    </div>
  )
}

// ── Main ─────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0, jobs: 0, videos: 0, analyses: 0,
  })
  const [recentUsers, setRecentUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [usersSnap, jobsSnap, videosSnap] = await Promise.all([
          getDocs(collection(db, 'users')),
          getDocs(collection(db, 'jobs')),
          getDocs(collection(db, 'videos')),
        ])

        const users = usersSnap.docs.map(d => ({ id: d.id, ...d.data() }))

        setStats({
          users:    usersSnap.size,
          jobs:     jobsSnap.size,
          videos:   videosSnap.size,
          analyses: users.reduce((s, u) => s + (u.cvCount || 0), 0),
        })

        // Last 5 users
        setRecentUsers(
          users
            .sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds)
            .slice(0, 5)
        )
      } catch (err) {
        console.error('[Admin Dashboard]', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Chart data (static demonstration — connect to real analytics in production)
  const jobCategoryData = [
    { label: 'IT / Tech',  value: Math.max(stats.jobs, 8) },
    { label: 'Design',     value: 12 },
    { label: 'Finance',    value: 9 },
    { label: 'Marketing',  value: 7 },
    { label: 'Remote',     value: 15 },
  ]

  const userRoleSegments = [
    { label: 'Job Seekers', value: stats.users - 1, color: '#2dd4bf' },
    { label: 'Admins',      value: 1,                color: '#f97316' },
  ]

  const activityFeed = [
    { text: 'New user signed up',            time: '2m ago',  color: '#2dd4bf' },
    { text: 'CV analyzed successfully',       time: '8m ago',  color: '#a78bfa' },
    { text: 'Job listing added by admin',     time: '14m ago', color: '#f97316' },
    { text: 'New video added to Learning Hub',time: '1h ago',  color: '#34d399' },
    { text: 'User downloaded their CV',       time: '2h ago',  color: '#fbbf24' },
  ]

  return (
    <div>
      <div className="admin-page-header animate-fade-up">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back — here's what's happening on TalentBD today.</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="admin-stats">
        <StatCard
          icon={Users}    label="Total Users"     value={stats.users}
          change={12}     iconBg="rgba(45,212,191,0.12)"  iconColor="#2dd4bf"
        />
        <StatCard
          icon={Briefcase} label="Job Listings"   value={stats.jobs}
          change={8}       iconBg="rgba(249,115,22,0.12)" iconColor="#f97316"
        />
        <StatCard
          icon={BookOpen}  label="Videos"         value={stats.videos}
          change={24}      iconBg="rgba(167,139,250,0.12)" iconColor="#a78bfa"
        />
        <StatCard
          icon={FileText}  label="CV Analyses"    value={stats.analyses}
          change={5}       iconBg="rgba(52,211,153,0.12)"  iconColor="#34d399"
        />
      </div>

      {/* Charts */}
      <div className="admin-charts">
        <div className="admin-chart-card animate-fade-up">
          <h3>Jobs by Category</h3>
          <BarChart data={jobCategoryData} color="#2dd4bf" />
        </div>
        <div className="admin-chart-card animate-fade-up">
          <h3>User Distribution</h3>
          <DonutChart segments={userRoleSegments} />
          <div style={{ marginTop: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ background: 'var(--color-bg-elevated)', borderRadius: 8, padding: '8px 16px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-text)' }}>
                {stats.videos}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Videos</div>
            </div>
            <div style={{ background: 'var(--color-bg-elevated)', borderRadius: 8, padding: '8px 16px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: '1.2rem', color: 'var(--color-text)' }}>
                {stats.jobs}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Jobs</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity + Recent Users */}
      <div className="admin-charts">
        <div className="admin-activity animate-fade-up">
          <h3>Recent Activity</h3>
          <div className="activity-list">
            {activityFeed.map((item, i) => (
              <div key={i} className="activity-item">
                <div className="activity-dot" style={{ background: item.color }} />
                <span className="activity-text">{item.text}</span>
                <span className="activity-time">{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-chart-card animate-fade-up">
          <h3>Recent Users</h3>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 32 }}>
              <div className="spinner" />
            </div>
          ) : recentUsers.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              No users yet. Share the platform!
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {recentUsers.map(u => (
                <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="admin-user-avatar" style={{ width: 32, height: 32, fontSize: '0.85rem' }}>
                    {u.name?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-text)' }}>
                      {u.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                      {u.email}
                    </div>
                  </div>
                  <span className={`badge ${u.role === 'admin' ? 'badge-orange' : 'badge-teal'}`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
