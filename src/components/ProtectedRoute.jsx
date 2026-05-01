import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * ProtectedRoute — wraps routes that require auth or admin role.
 *
 * Usage:
 *   <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
 */
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, userProfile, loading } = useAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <div className="spinner" style={{ width: 36, height: 36 }} />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (adminOnly && userProfile?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
