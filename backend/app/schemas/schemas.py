from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any, Dict
from datetime import datetime


# ── Auth ──────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str
    role: Optional[str] = "viewer"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ── Query ──────────────────────────────────────────
class QueryRequest(BaseModel):
    question: str


class AgentStep(BaseModel):
    step: str
    detail: str
    status: str  # thinking | success | warning | error


class QueryResponse(BaseModel):
    id: int
    question: str
    sql: str
    columns: List[str]
    rows: List[List[Any]]
    row_count: int
    execution_time_ms: float
    status: str
    agent_steps: List[AgentStep]
    optimization_hints: Optional[List[str]] = []
    error: Optional[str] = None


class QueryHistoryItem(BaseModel):
    id: int
    natural_language: str
    generated_sql: Optional[str]
    execution_status: str
    row_count: Optional[int]
    execution_time_ms: Optional[float]
    created_at: datetime

    class Config:
        from_attributes = True


# ── Schema ──────────────────────────────────────────
class ColumnInfo(BaseModel):
    name: str
    type: str
    nullable: bool
    primary_key: bool
    foreign_key: Optional[str] = None


class TableInfo(BaseModel):
    name: str
    columns: List[ColumnInfo]
    row_count: int
    sample_rows: List[Dict[str, Any]]


class SchemaRelationship(BaseModel):
    from_table: str
    from_column: str
    to_table: str
    to_column: str


class SchemaAnalysis(BaseModel):
    tables: List[TableInfo]
    relationships: List[SchemaRelationship]
    ai_summary: str
    suggested_questions: List[str]
