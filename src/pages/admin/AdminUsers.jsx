import React, { useState, useEffect } from 'react'
import { collection, getDocs, updateDoc, deleteDoc, doc, orderBy, query } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { Search, Trash2, Shield, User, Mail } from 'lucide-react'
import './Admin.css'

export default function AdminUsers() {
  const [users, setUsers]     = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const snap = await getDocs(collection(db, 'users'))
      setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch { setUsers([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const toggleRole = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin'
    if (!confirm(`Change ${user.name}'s role to "${newRole}"?`)) return
    await updateDoc(doc(db, 'users', user.id), { role: newRole })
    setUsers(u => u.map(x => x.id === user.id ? { ...x, role: newRole } : x))
  }

  const handleDelete = async (user) => {
    if (!confirm(`Delete user "${user.name}"? This cannot be undone.`)) return
    await deleteDoc(doc(db, 'users', user.id))
    setUsers(u => u.filter(x => x.id !== user.id))
  }

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const formatDate = (ts) => {
    if (!ts?.seconds) return '—'
    return new Date(ts.seconds * 1000).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
    })
  }

  return (
    <div>
      <div className="admin-page-header animate-fade-up">
        <div>
          <h1>Users</h1>
          <p>Manage all registered users and their roles</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <span className="badge badge-teal">{users.length} Total</span>
          <span className="badge badge-orange">{users.filter(u => u.role === 'admin').length} Admins</span>
        </div>
      </div>

      <div className="admin-table-wrap animate-fade-up">
        <div className="admin-table-header">
          <h2>{filtered.length} User{filtered.length !== 1 ? 's' : ''}</h2>
          <div className="admin-table-search">
            <Search size={14} />
            <input placeholder="Search by name or email..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
            <div className="spinner" style={{ width: 32, height: 32 }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <User size={40} />
            <h3>No users found</h3>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>CV Analyses</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr key={user.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="admin-user-avatar" style={{ width: 32, height: 32, fontSize: '0.85rem' }}>
                        {user.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <strong>{user.name}</strong>
                    </div>
                  </td>
                  <td>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                      <Mail size={12} /> {user.email}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.role === 'admin' ? 'badge-orange' : 'badge-teal'}`}>
                      {user.role === 'admin' ? <Shield size={10} /> : <User size={10} />}
                      {' '}{user.role}
                    </span>
                  </td>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>
                    {formatDate(user.createdAt)}
                  </td>
                  <td>
                    <span className="badge badge-teal">{user.cvCount || 0}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn btn-outline"
                        style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                        onClick={() => toggleRole(user)}
                        title="Toggle admin role"
                      >
                        <Shield size={12} />
                        {user.role === 'admin' ? 'Revoke' : 'Make Admin'}
                      </button>
                      <button
                        className="btn btn-ghost"
                        style={{ padding: '4px 8px', color: 'var(--color-error)' }}
                        onClick={() => handleDelete(user)}
                      >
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
    </div>
  )
}
