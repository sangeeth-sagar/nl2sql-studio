export interface User {
  id: number
  email: string
  name: string
  role: 'admin' | 'viewer'
  is_active: boolean
  created_at: string
}

export interface AuthResponse {
  access_token: string
  token_type: string
  user: User
}

export interface AgentStep {
  step: string
  detail: string
  status: 'thinking' | 'success' | 'warning' | 'error'
}

export interface QueryResponse {
  id: number
  question: string
  sql: string
  columns: string[]
  rows: (string | number | null)[][]
  row_count: number
  execution_time_ms: number
  status: 'success' | 'error'
  agent_steps: AgentStep[]
  optimization_hints: string[]
  error?: string
}

export interface QueryHistoryItem {
  id: number
  natural_language: string
  generated_sql: string | null
  execution_status: string
  row_count: number | null
  execution_time_ms: number | null
  created_at: string
}

export interface ColumnInfo {
  name: string
  type: string
  nullable: boolean
  primary_key: boolean
  foreign_key: string | null
}

export interface TableInfo {
  name: string
  columns: ColumnInfo[]
  row_count: number
  sample_rows: Record<string, unknown>[]
}

export interface SchemaRelationship {
  from_table: string
  from_column: string
  to_table: string
  to_column: string
}

export interface SchemaAnalysis {
  tables: TableInfo[]
  relationships: SchemaRelationship[]
  ai_summary: string
  suggested_questions: string[]
}
