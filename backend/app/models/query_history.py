from sqlalchemy import Column, Integer, String, DateTime, Text, Float, ForeignKey, JSON
from sqlalchemy.sql import func
from app.db.database import Base


class QueryHistory(Base):
    __tablename__ = "query_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    natural_language = Column(Text, nullable=False)
    generated_sql = Column(Text)
    execution_status = Column(String, default="pending")  # pending|success|error|corrected
    error_message = Column(Text)
    row_count = Column(Integer)
    execution_time_ms = Column(Float)
    agent_steps = Column(JSON)  # LangGraph steps trace
    created_at = Column(DateTime(timezone=True), server_default=func.now())
