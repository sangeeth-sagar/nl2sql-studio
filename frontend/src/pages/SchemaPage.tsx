import React, { useEffect, useState } from 'react'
import { Database, Key, Link, Rows, RefreshCw, Lightbulb, ChevronDown, ChevronRight } from 'lucide-react'
import api from '../utils/api'
import type { SchemaAnalysis, TableInfo } from '../utils/types'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export default function SchemaPage() {
  const [schema, setSchema] = useState<SchemaAnalysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string[]>([])
  const navigate = useNavigate()

  const loadSchema = async (force = false) => {
    setLoading(true)
    try {
      if (force) await api.delete('/schema/cache')
      const { data } = await api.get<SchemaAnalysis>('/schema/analyze')
      setSchema(data)
      // Auto-expand first table
      if (data.tables.length > 0) setExpanded([data.tables[0].name])
    } catch {
      toast.error('Failed to load schema')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadSchema() }, [])

  const toggle = (name: string) =>
    setExpanded(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name])

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center space-y-3">
        <div className="thinking-dots flex gap-2 justify-center">
          {[0,1,2].map(i => (
            <span key={i} className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ background: 'var(--accent)' }} />
          ))}
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>AI analyzing schema…</p>
      </div>
    </div>
  )

  if (!schema) return null

  return (
    <div className="h-screen overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 px-6 py-4 border-b flex items-center justify-between"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3">
          <Database size={16} style={{ color: 'var(--accent)' }} />
          <div>
            <h1 className="text-sm font-semibold font-display" style={{ color: 'var(--text-primary)' }}>
              Schema Explorer
            </h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {schema.tables.length} tables · {schema.relationships.length} relationships
            </p>
          </div>
        </div>
        <button onClick={() => loadSchema(true)}
          className="btn-ghost flex items-center gap-1.5 text-xs">
          <RefreshCw size={12} /> Refresh
        </button>
      </div>

      <div className="p-6 space-y-6">
        {/* AI Summary */}
        <div className="p-4 rounded-xl"
          style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
          <div className="flex items-center gap-2 mb-2">
            <Lightbulb size={14} style={{ color: 'var(--accent)' }} />
            <span className="text-xs font-semibold font-display" style={{ color: '#a5b4fc' }}>AI SCHEMA SUMMARY</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {schema.ai_summary}
          </p>
        </div>

        {/* Suggested questions */}
        <div>
          <h3 className="text-xs font-semibold font-display mb-3" style={{ color: 'var(--text-muted)' }}>
            SUGGESTED QUESTIONS
          </h3>
          <div className="grid grid-cols-1 gap-2">
            {schema.suggested_questions.map((q, i) => (
              <button key={i} onClick={() => navigate('/chat', { state: { question: q } })}
                className="text-left text-sm p-3 rounded-lg transition-all hover:border-indigo-500/40"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                <span style={{ color: 'var(--accent)', marginRight: '8px' }}>→</span>
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Relationships */}
        {schema.relationships.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold font-display mb-3" style={{ color: 'var(--text-muted)' }}>
              RELATIONSHIPS
            </h3>
            <div className="glass-card p-4 space-y-2">
              {schema.relationships.map((rel, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2 py-1 rounded" style={{ background: 'rgba(99,102,241,0.15)', color: '#a5b4fc' }}>
                    {rel.from_table}.{rel.from_column}
                  </span>
                  <Link size={12} style={{ color: 'var(--text-muted)' }} />
                  <span className="px-2 py-1 rounded" style={{ background: 'rgba(16,185,129,0.15)', color: '#6ee7b7' }}>
                    {rel.to_table}.{rel.to_column}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tables */}
        <div>
          <h3 className="text-xs font-semibold font-display mb-3" style={{ color: 'var(--text-muted)' }}>
            TABLES
          </h3>
          <div className="space-y-2">
            {schema.tables.map(table => (
              <div key={table.name} className="glass-card overflow-hidden">
                <button
                  onClick={() => toggle(table.name)}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors text-left">
                  <div className="flex items-center gap-3">
                    {expanded.includes(table.name) ? <ChevronDown size={14} style={{ color: 'var(--text-muted)' }} /> : <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />}
                    <Database size={14} style={{ color: 'var(--accent)' }} />
                    <span className="text-sm font-semibold font-mono" style={{ color: 'var(--text-primary)' }}>
                      {table.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <Rows size={11} />
                    {table.row_count} rows · {table.columns.length} cols
                  </div>
                </button>

                {expanded.includes(table.name) && (
                  <div className="border-t" style={{ borderColor: 'var(--border)' }}>
                    {/* Columns */}
                    <div className="p-4">
                      <table className="w-full text-xs">
                        <thead>
                          <tr style={{ borderBottom: '1px solid var(--border)' }}>
                            {['Column', 'Type', 'Flags'].map(h => (
                              <th key={h} className="text-left pb-2 pr-4 font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {table.columns.map(col => (
                            <tr key={col.name} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                              <td className="py-1.5 pr-4 font-mono" style={{ color: 'var(--text-primary)' }}>
                                {col.name}
                              </td>
                              <td className="py-1.5 pr-4 font-mono" style={{ color: '#a5b4fc' }}>
                                {col.type}
                              </td>
                              <td className="py-1.5 flex gap-1 flex-wrap">
                                {col.primary_key && (
                                  <span className="flex items-center gap-0.5 tag" style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' }}>
                                    <Key size={9} /> PK
                                  </span>
                                )}
                                {col.foreign_key && (
                                  <span className="flex items-center gap-0.5 tag" style={{ background: 'rgba(16,185,129,0.15)', color: '#6ee7b7', border: '1px solid rgba(16,185,129,0.2)' }}>
                                    <Link size={9} /> FK
                                  </span>
                                )}
                                {!col.nullable && (
                                  <span className="tag" style={{ background: 'rgba(99,102,241,0.1)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.2)' }}>
                                    NOT NULL
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Sample data */}
                    {table.sample_rows.length > 0 && (
                      <div className="border-t px-4 pb-4" style={{ borderColor: 'var(--border)' }}>
                        <div className="text-xs font-medium mt-3 mb-2" style={{ color: 'var(--text-muted)' }}>
                          SAMPLE DATA
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead>
                              <tr>
                                {Object.keys(table.sample_rows[0]).map(k => (
                                  <th key={k} className="text-left pr-4 pb-1 font-mono" style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{k}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {table.sample_rows.map((row, ri) => (
                                <tr key={ri}>
                                  {Object.values(row).map((v, ci) => (
                                    <td key={ci} className="pr-4 py-0.5 font-mono" style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                      {v === null ? <span style={{ color: 'var(--text-muted)' }}>null</span> : String(v)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
