import React from 'react'
import type { AgentStep } from '../../utils/types'
import clsx from 'clsx'

const statusColor: Record<string, string> = {
  thinking: 'var(--accent)',
  success: 'var(--success)',
  warning: 'var(--warning)',
  error: 'var(--error)',
}

interface AgentStepsProps {
  steps: AgentStep[]
  isLoading?: boolean
}

export default function AgentSteps({ steps, isLoading }: AgentStepsProps) {
  return (
    <div className="space-y-2">
      <div className="text-xs font-medium mb-3" style={{ color: 'var(--text-muted)' }}>
        AGENT TRACE
      </div>
      {steps.map((step, i) => (
        <div key={i} className="flex gap-3 animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
          {/* Line */}
          <div className="flex flex-col items-center">
            <div className="w-2.5 h-2.5 rounded-full shrink-0 mt-1 transition-all"
              style={{
                background: statusColor[step.status] || 'var(--text-muted)',
                boxShadow: step.status === 'thinking' ? `0 0 8px ${statusColor[step.status]}` : 'none',
              }} />
            {i < steps.length - 1 && (
              <div className="w-px flex-1 mt-1" style={{ background: 'var(--border)', minHeight: '16px' }} />
            )}
          </div>

          <div className="pb-2 min-w-0 flex-1">
            <div className="text-xs font-semibold mb-0.5 font-display" style={{ color: 'var(--text-primary)' }}>
              {step.step}
            </div>
            <div className="text-xs leading-relaxed font-mono break-all" style={{ color: 'var(--text-secondary)' }}>
              {step.detail}
            </div>
          </div>
        </div>
      ))}

      {isLoading && (
        <div className="flex gap-3">
          <div className="w-2.5 h-2.5 rounded-full shrink-0 mt-1 animate-pulse-slow"
            style={{ background: 'var(--accent)' }} />
          <div className="thinking-dots flex gap-1 items-center pt-0.5">
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: 'var(--text-muted)' }} />
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: 'var(--text-muted)' }} />
            <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: 'var(--text-muted)' }} />
          </div>
        </div>
      )}
    </div>
  )
}
