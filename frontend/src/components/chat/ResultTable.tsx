import React, { useState } from 'react'
import { ChevronDown, ChevronUp, Download } from 'lucide-react'
import type { QueryResponse } from '../../utils/types'

interface ResultTableProps {
  result: QueryResponse
}

export default function ResultTable({ result }: ResultTableProps) {
  const [showSQL, setShowSQL] = useState(true)
  const { columns, rows, sql, row_count, execution_time_ms, optimization_hints } = result

  const downloadCSV = () => {
    const header = columns.join(',')
    const body = rows.map(r => r.map(v => `"${v ?? ''}"`).join(',')).join('\n')
    const blob = new Blob([header + '\n' + body], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'query_result.csv'
    a.click()
  }

  return (
    <div className="space-y-3 animate-slide-up">
      {/* SQL Block */}
      <div className="glass-card overflow-hidden">
        <button
          onClick={() => setShowSQL(!showSQL)}
          className="w-full flex items-center justify-between px-4 py-3 text-xs font-medium hover:bg-white/5 transition-colors"
          style={{ color: 'var(--text-secondary)' }}>
          <span className="font-display">GENERATED SQL</span>
          <div className="flex items-center gap-3">
            <span style={{ color: 'var(--text-muted)' }}>{execution_time_ms.toFixed(1)}ms · {row_count} rows</span>
            {showSQL ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </div>
        </button>
        {showSQL && (
          <div className="px-4 pb-4">
            <pre className="sql-block">{sql}</pre>
          </div>
        )}
      </div>

      {/* Optimization hints */}
      {optimization_hints && optimization_hints.length > 0 && (
        <div className="p-3 rounded-lg text-xs space-y-1"
          style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
          <div className="font-semibold mb-1.5" style={{ color: '#fbbf24' }}>⚡ Optimization Hints</div>
          {optimization_hints.map((hint, i) => (
            <div key={i} style={{ color: 'var(--text-secondary)' }}>• {hint}</div>
          ))}
        </div>
      )}

      {/* Results table */}
      {columns.length > 0 && (
        <div className="glass-card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b"
            style={{ borderColor: 'var(--border)' }}>
            <span className="text-xs font-medium font-display" style={{ color: 'var(--text-secondary)' }}>
              RESULTS — {row_count} ROW{row_count !== 1 ? 'S' : ''}
            </span>
            <button onClick={downloadCSV} className="flex items-center gap-1.5 text-xs btn-ghost py-1 px-2"
              style={{ color: 'var(--text-muted)' }}>
              <Download size={11} /> CSV
            </button>
          </div>
          <div className="overflow-x-auto max-h-80">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {columns.map(col => (
                    <th key={col}
                      className="text-left px-4 py-2.5 font-semibold font-mono sticky top-0"
                      style={{ color: 'var(--accent)', background: 'var(--bg-elevated)', whiteSpace: 'nowrap' }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, ri) => (
                  <tr key={ri}
                    className="transition-colors hover:bg-white/[0.03]"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-2.5 font-mono" style={{ color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                        {cell === null ? <span style={{ color: 'var(--text-muted)' }}>null</span> : String(cell)}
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
  )
}
