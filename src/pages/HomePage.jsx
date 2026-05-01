import React from 'react'
import { NavLink } from 'react-router-dom'
import { Briefcase, FileText, Search, BookOpen,
         ArrowRight, CheckCircle, Users, TrendingUp } from 'lucide-react'
import './HomePage.css'

const FEATURES = [
  {
    icon: Briefcase,
    title: 'Live Job Market',
    desc: 'Real-time job listings from top Bangladeshi companies and global remote positions.',
    to: '/jobs',
    color: '#2dd4bf',
  },
  {
    icon: FileText,
    title: 'CV Builder',
    desc: 'Create a polished, ATS-optimized CV in minutes. Export to PDF instantly.',
    to: '/cv-builder',
    color: '#f97316',
  },
  {
    icon: Search,
    title: 'CV Analyzer',
    desc: 'AI-powered CV analysis. Get your score, fix weak spots, pass ATS filters.',
    to: '/cv-analyzer',
    color: '#a78bfa',
  },
  {
    icon: BookOpen,
    title: 'Learning Hub',
    desc: 'Free, curated video courses in tech, design, data science, and career development.',
    to: '/learning',
    color: '#34d399',
  },
]

const STATS = [
  { icon: Briefcase, value: '500+', label: 'Job Listings' },
  { icon: Users,     value: '10k+', label: 'Users' },
  { icon: TrendingUp,value: '95%',  label: 'Success Rate' },
]

export default function HomePage() {
  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero__bg" aria-hidden="true" />
        <div className="container hero__inner">
          <div className="hero__badge animate-fade-up">
            <span className="badge badge-teal">🇧🇩 Made for Bangladesh</span>
          </div>
          <h1 className="hero__title animate-fade-up">
            Your Career<br />
            <span className="hero__title-accent">Starts Here</span>
          </h1>
          <p className="hero__subtitle animate-fade-up">
            Bangladesh's smartest job & career platform. Find live jobs, build a
            professional CV, get AI feedback, and learn in-demand skills — all in one place.
          </p>
          <div className="hero__actions animate-fade-up">
            <NavLink to="/jobs" className="btn btn-primary hero__cta">
              Browse Live Jobs <ArrowRight size={16} />
            </NavLink>
            <NavLink to="/cv-builder" className="btn btn-outline">
              Build My CV
            </NavLink>
          </div>
          <div className="hero__checks animate-fade-up">
            {['100% Free', 'No Sign-up Required', 'BD-focused Jobs'].map(item => (
              <span key={item} className="hero__check">
                <CheckCircle size={14} /> {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-strip">
        <div className="container stats-strip__inner">
          {STATS.map(({ icon: Icon, value, label }) => (
            <div key={label} className="stat-item">
              <Icon size={20} style={{ color: 'var(--color-primary)' }} />
              <div>
                <strong>{value}</strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <div className="features__header">
            <h2 className="section-title">Everything You Need</h2>
            <p className="section-subtitle">
              A complete career toolkit — built for Bangladeshi students and professionals.
            </p>
          </div>
          <div className="features__grid">
            {FEATURES.map(({ icon: Icon, title, desc, to, color }) => (
              <NavLink key={title} to={to} className="feature-card">
                <div className="feature-card__icon" style={{ '--icon-color': color }}>
                  <Icon size={22} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                <span className="feature-card__link">
                  Explore <ArrowRight size={14} />
                </span>
              </NavLink>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-banner">
        <div className="container cta-banner__inner">
          <div>
            <h2>Ready to Build Your Future?</h2>
            <p>Start with your CV — it takes less than 5 minutes.</p>
          </div>
          <NavLink to="/cv-builder" className="btn btn-primary cta-banner__btn">
            Get Started Free <ArrowRight size={16} />
          </NavLink>
        </div>
      </section>
    </div>
  )
}
