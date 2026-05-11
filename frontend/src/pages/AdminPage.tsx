import React, { useEffect, useState } from 'react'
import { Shield, Users } from 'lucide-react'
import api from '../utils/api'
import type { User } from '../utils/types'

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<User[]>('/auth/users')
      .then(({ data }) => setUsers(data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="h-screen overflow-y-auto">
      <div className="sticky top-0 z-10 px-6 py-4 border-b flex items-center gap-3"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <Shield size={16} style={{ color: '#f87171' }} />
        <div>
          <h1 className="text-sm font-semibold font-display" style={{ color: 'var(--text-primary)' }}>Admin Panel</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>User management</p>
        </div>
      </div>

      <div className="p-6">
        <div className="glass-card overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <Users size={14} style={{ color: 'var(--text-muted)' }} />
            <span className="text-xs font-semibold font-display" style={{ color: 'var(--text-secondary)' }}>
              ALL USERS ({users.length})
            </span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Name', 'Email', 'Role', 'Status', 'Joined'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td className="px-4 py-3 font-medium" style={{ color: 'var(--text-primary)' }}>{u.name}</td>
                  <td className="px-4 py-3 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td className="px-4 py-3">
                    <span className={`tag ${u.role === 'admin' ? 'tag-admin' : 'tag-viewer'}`}>{u.role}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`tag`} style={u.is_active
                      ? { background: 'rgba(16,185,129,0.1)', color: '#6ee7b7', border: '1px solid rgba(16,185,129,0.2)' }
                      : { background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
