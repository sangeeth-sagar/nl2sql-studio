import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Terminal, Eye, EyeOff, Zap } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import { useAuthStore } from '../../store/authStore'
import type { AuthResponse } from '../../utils/types'

interface AuthFormProps {
  mode: 'login' | 'register'
}

export default function AuthPage({ mode }: AuthFormProps) {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', name: '', role: 'viewer' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : form
      const { data } = await api.post<AuthResponse>(endpoint, payload)
      setAuth(data.user, data.access_token)
      toast.success(mode === 'login' ? `Welcome back, ${data.user.name}!` : 'Account created!')
      navigate('/chat')
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.08) 0%, var(--bg) 70%)' }}>

      {/* Logo */}
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2.5 rounded-xl" style={{ background: 'var(--accent)', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }}>
            <Terminal size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display tracking-tight" style={{ color: 'var(--text-primary)' }}>
              NL2SQL Studio
            </h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Powered by Gemini + LangGraph</p>
          </div>
        </div>

        <div className="glass-card p-8">
          <h2 className="text-xl font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
            {mode === 'login' ? 'Query your database in plain English' : 'Start querying with natural language'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs mb-1.5 font-medium" style={{ color: 'var(--text-secondary)' }}>Full Name</label>
                <input
                  className="input-field"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs mb-1.5 font-medium" style={{ color: 'var(--text-secondary)' }}>Email</label>
              <input
                type="email"
                className="input-field"
                placeholder="you@company.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-xs mb-1.5 font-medium" style={{ color: 'var(--text-secondary)' }}>Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input-field pr-10"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={6}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--text-muted)' }}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs mb-1.5 font-medium" style={{ color: 'var(--text-secondary)' }}>Role</label>
                <select
                  className="input-field"
                  value={form.role}
                  onChange={e => setForm({ ...form, role: e.target.value })}
                >
                  <option value="viewer">Viewer (read-only)</option>
                  <option value="admin">Admin (full access)</option>
                </select>
              </div>
            )}

            <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2 mt-2" disabled={loading}>
              {loading ? (
                <span className="thinking-dots flex gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
                  <span className="w-1.5 h-1.5 rounded-full bg-white inline-block" />
                </span>
              ) : (
                <>
                  <Zap size={14} />
                  {mode === 'login' ? 'Sign in' : 'Create account'}
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color: 'var(--text-secondary)' }}>
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <Link to={mode === 'login' ? '/register' : '/login'}
              className="font-medium hover:underline"
              style={{ color: 'var(--accent)' }}>
              {mode === 'login' ? 'Sign up' : 'Sign in'}
            </Link>
          </p>
        </div>

        {/* Demo hint */}
        {mode === 'login' && (
          <div className="mt-4 p-3 rounded-lg text-xs text-center" style={{ background: 'rgba(99,102,241,0.08)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
            Demo: register with any email to get started
          </div>
        )}
      </div>
    </div>
  )
}
