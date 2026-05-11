import React, { useState, useRef, useEffect } from 'react'
import { Send, Sparkles, Clock } from 'lucide-react'
import toast from 'react-hot-toast'
import api from "../utils/api";
import type { QueryResponse } from '../../utils/types'
import AgentSteps from "../components/chat/AgentSteps";
import ResultTable from "../components/chat/ResultTable";
interface Message {
  id: string
  type: 'user' | 'result' | 'error'
  content: string
  result?: QueryResponse
  timestamp: Date
}

const QUICK_QUESTIONS = [
  'Show all employees with salary above 80,000',
  'What is the total revenue by month in 2024?',
  'Which department has the highest average salary?',
  'List top 5 products by total sales quantity',
  'Show all pending and processing orders',
  'Find employees hired after 2021 in Engineering',
]

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [liveSteps, setLiveSteps] = useState<QueryResponse['agent_steps']>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, liveSteps])

  const handleSubmit = async (question = input.trim()) => {
    if (!question || loading) return

    const userMsg: Message = {
      id: crypto.randomUUID(),
      type: 'user',
      content: question,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    setLiveSteps([])

    try {
      const { data } = await api.post<QueryResponse>('/query/ask', { question })
      setLiveSteps([])

      const resultMsg: Message = {
        id: crypto.randomUUID(),
        type: data.status === 'success' ? 'result' : 'error',
        content: question,
        result: data,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, resultMsg])
    } catch (err: any) {
      setLiveSteps([])
      const errMsg: Message = {
        id: crypto.randomUUID(),
        type: 'error',
        content: err.response?.data?.detail || 'Failed to process query',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errMsg])
      toast.error('Query failed')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="flex h-screen">
      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center gap-3"
          style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
          <Sparkles size={16} style={{ color: 'var(--accent)' }} />
          <div>
            <h1 className="text-sm font-semibold font-display" style={{ color: 'var(--text-primary)' }}>
              Query Chat
            </h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Ask anything about your data in plain English
            </p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {messages.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <div className="text-5xl mb-4 opacity-20 font-display">//</div>
              <h2 className="text-base font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                Ask your database anything
              </h2>
              <p className="text-sm mb-8 max-w-md" style={{ color: 'var(--text-secondary)' }}>
                Type a question in plain English and the AI will generate and execute the SQL for you.
              </p>
              <div className="grid grid-cols-2 gap-2 max-w-xl w-full">
                {QUICK_QUESTIONS.map((q, i) => (
                  <button key={i} onClick={() => handleSubmit(q)}
                    className="text-left text-xs p-3 rounded-lg transition-all hover:border-indigo-500/40"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map(msg => (
            <div key={msg.id} className="animate-slide-up">
              {msg.type === 'user' && (
                <div className="flex justify-end">
                  <div className="max-w-lg px-4 py-3 rounded-2xl rounded-tr-sm text-sm"
                    style={{ background: 'var(--accent)', color: 'white' }}>
                    {msg.content}
                  </div>
                </div>
              )}
              {(msg.type === 'result' || msg.type === 'error') && msg.result && (
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center mt-0.5"
                    style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.3)' }}>
                    <Sparkles size={13} style={{ color: 'var(--accent)' }} />
                  </div>
                  <div className="flex-1 min-w-0 space-y-3">
                    {msg.type === 'error' ? (
                      <div className="p-3 rounded-lg text-sm"
                        style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#f87171' }}>
                        {msg.result.error || 'Query failed'}
                      </div>
                    ) : (
                      <ResultTable result={msg.result} />
                    )}
                    {/* Agent steps for history */}
                    {msg.result.agent_steps?.length > 0 && (
                      <details className="glass-card p-4">
                        <summary className="text-xs cursor-pointer" style={{ color: 'var(--text-muted)' }}>
                          View agent trace ({msg.result.agent_steps.length} steps)
                        </summary>
                        <div className="mt-3">
                          <AgentSteps steps={msg.result.agent_steps} />
                        </div>
                      </details>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Live loading */}
          {loading && (
            <div className="flex gap-3 animate-fade-in">
              <div className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center mt-0.5"
                style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.3)', animation: 'glowPulse 2s infinite' }}>
                <Sparkles size={13} style={{ color: 'var(--accent)' }} />
              </div>
              <div className="flex-1 glass-card p-4">
                <AgentSteps steps={liveSteps} isLoading />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t px-6 py-4" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything… e.g. 'Show top 10 customers by order value'"
                className="input-field resize-none leading-relaxed"
                style={{ minHeight: '48px', maxHeight: '140px' }}
                disabled={loading}
              />
            </div>
            <button
              onClick={() => handleSubmit()}
              disabled={!input.trim() || loading}
              className="btn-primary flex items-center gap-2 shrink-0"
              style={{ height: '48px', paddingInline: '18px' }}>
              <Send size={15} />
              {loading ? 'Running…' : 'Ask'}
            </button>
          </div>
          <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
            Press Enter to submit · Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  )
}
