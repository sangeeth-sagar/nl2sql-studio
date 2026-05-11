import React, { useEffect, useState } from 'react'
import { History, CheckCircle, XCircle, Clock } from 'lucide-react'
import api from '../utils/api'
import type { QueryHistoryItem } from '../utils/types'
import { useNavigate } from 'react-router-dom'

const statusIcon: Record<string, React.ReactNode> = {
  success: <CheckCircle size={13} style={{ color: 'var(--success)' }} />,
  error: <XCircle size={13} style={{ color: 'var(--error)' }} />,
  corrected: <CheckCircle size={13} style={{ color: 'var(--warning)' }} />,
  pending: <Clock size={13} style={{ color: 'var(--text-muted)' }} />,
}

export default function HistoryPage() {
  const [history, setHistory] = useState<QueryHistoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get<QueryHistoryItem[]>('/query/history?limit=50')
      .then(({ data }) => setHistory(data))
      .finally(() => setLoading(false))
  }, [])

  const rerunQuery = (q: string) => {
    navigate('/chat', { state: { question: q } })
  }

  return (
    <div className="h-screen overflow-y-auto">
      <div className="sticky top-0 z-10 px-6 py-4 border-b flex items-center gap-3"
        style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }}>
        <History size={16} style={{ color: 'var(--accent)' }} />
        <div>
          <h1 className="text-sm font-semibold font-display" style={{ color: 'var(--text-primary)' }}>
            Query History
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Your recent queries</p>
        </div>
      </div>

      <div className="p-6">
        {loading && (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="glass-card p-4 animate-pulse" style={{ height: '72px' }} />
            ))}
          </div>
        )}

        {!loading && history.length === 0 && (
          <div className="text-center py-16">
            <div className="text-4xl mb-3 opacity-20 font-display">∅</div>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No queries yet. Start asking!</p>
          </div>
        )}

        {!loading && (
          <div className="space-y-2">
            {history.map(item => (
              <div key={item.id}
                className="glass-card p-4 hover:border-indigo-500/30 transition-all cursor-pointer group"
                onClick={() => rerunQuery(item.natural_language)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {statusIcon[item.execution_status] || statusIcon.pending}
                      <span className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                        {item.natural_language}
                      </span>
                    </div>
                    {item.generated_sql && (
                      <div className="text-xs font-mono truncate mt-1" style={{ color: 'var(--text-muted)' }}>
                        {item.generated_sql}
                      </div>
                    )}
                  </div>
                  <div className="text-xs shrink-0 text-right space-y-0.5">
                    <div style={{ color: 'var(--text-muted)' }}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </div>
                    {item.row_count !== null && (
                      <div style={{ color: 'var(--success)' }}>{item.row_count} rows</div>
                    )}
                    {item.execution_time_ms !== null && (
                      <div style={{ color: 'var(--text-muted)' }}>{item.execution_time_ms.toFixed(0)}ms</div>
                    )}
                  </div>
                </div>
                <div className="mt-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--accent)' }}>
                  Click to re-run →
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
