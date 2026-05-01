import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, Eye, EyeOff, Zap, AlertCircle, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './AuthPages.css'

export default function SignupPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '', role: 'user',
  })
  const [showPwd, setShowPwd]       = useState(false)
  const [error, setError]           = useState('')
  const [loading, setLoading]       = useState(false)
  const [adminCode, setAdminCode]   = useState('')
  const ADMIN_SECRET                = 'TALENTBD2025' // simple access code

  const { signup } = useAuth()
  const navigate   = useNavigate()

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const validate = () => {
    if (!form.name.trim())  return 'Full name is required.'
    if (!form.email.trim()) return 'Email is required.'
    if (form.password.length < 6) return 'Password must be at least 6 characters.'
    if (form.password !== form.confirm) return 'Passwords do not match.'
    if (form.role === 'admin' && adminCode !== ADMIN_SECRET)
      return 'Invalid admin access code.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) return setError(err)

    setLoading(true)
    setError('')
    try {
      await signup(form.email, form.password, form.name, form.role)
      navigate(form.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      const msgs = {
        'auth/email-already-in-use': 'An account with this email already exists.',
        'auth/invalid-email':        'Invalid email address.',
        'auth/weak-password':        'Password is too weak.',
      }
      setError(msgs[err.code] || 'Signup failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--wide card animate-fade-up">
        <div className="auth-logo">
          <div className="auth-logo__icon"><Zap size={18} /></div>
          <span>Talent<strong>BD</strong></span>
        </div>

        <div className="auth-header">
          <h1>Create your account</h1>
          <p>Join thousands of Bangladeshi professionals</p>
        </div>

        {error && (
          <div className="auth-error">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {/* Role Selector */}
        <div className="auth-role-selector">
          <button
            type="button"
            className={`auth-role-btn ${form.role === 'user' ? 'auth-role-btn--active' : ''}`}
            onClick={() => update('role', 'user')}
          >
            <User size={18} />
            <span>Job Seeker</span>
            <small>Find jobs, build CV, learn skills</small>
          </button>
          <button
            type="button"
            className={`auth-role-btn ${form.role === 'admin' ? 'auth-role-btn--active' : ''}`}
            onClick={() => update('role', 'admin')}
          >
            <Shield size={18} />
            <span>Admin</span>
            <small>Manage platform content</small>
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="auth-input-wrap">
                <User size={15} className="auth-input-icon" />
                <input className="form-input auth-input" placeholder="Your full name"
                  value={form.name} onChange={e => update('name', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="auth-input-wrap">
                <Mail size={15} className="auth-input-icon" />
                <input type="email" className="form-input auth-input"
                  placeholder="you@example.com"
                  value={form.email} onChange={e => update('email', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="auth-input-wrap">
                <Lock size={15} className="auth-input-icon" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="form-input auth-input auth-input--pwd"
                  placeholder="Min. 6 characters"
                  value={form.password} onChange={e => update('password', e.target.value)} />
                <button type="button" className="auth-pwd-toggle"
                  onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="auth-input-wrap">
                <Lock size={15} className="auth-input-icon" />
                <input type="password" className="form-input auth-input"
                  placeholder="Repeat password"
                  value={form.confirm} onChange={e => update('confirm', e.target.value)} />
              </div>
            </div>
          </div>

          {form.role === 'admin' && (
            <div className="form-group">
              <label className="form-label">Admin Access Code</label>
              <div className="auth-input-wrap">
                <Shield size={15} className="auth-input-icon" />
                <input className="form-input auth-input" placeholder="Enter admin code"
                  value={adminCode} onChange={e => setAdminCode(e.target.value)} />
              </div>
              <small style={{ color: 'var(--color-text-faint)', fontSize: '0.8rem' }}>
                Contact the platform owner for the admin access code.
              </small>
            </div>
          )}

          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading
              ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Creating account...</>
              : 'Create Account'
            }
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
