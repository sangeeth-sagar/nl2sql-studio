from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import time

from app.db.database import get_db
from app.core.security import get_current_user
from app.schemas.schemas import QueryRequest, QueryResponse, QueryHistoryItem
from app.models.query_history import QueryHistory
from app.agents.nl2sql_agent import run_nl2sql_agent
from typing import List

router = APIRouter(prefix="/api/query", tags=["query"])


@router.post("/ask", response_model=QueryResponse)
async def ask_question(
    req: QueryRequest,
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Create history entry
    history = QueryHistory(
        user_id=current_user.id,
        natural_language=req.question,
        execution_status="pending",
    )
    db.add(history)
    await db.commit()
    await db.refresh(history)

    try:
        result = await run_nl2sql_agent(req.question, history.id)

        # Update history
        history.generated_sql = result.sql
        history.execution_status = result.status
        history.row_count = result.row_count
        history.execution_time_ms = result.execution_time_ms
        history.agent_steps = [s.model_dump() for s in result.agent_steps]
        if result.error:
            history.error_message = result.error
        await db.commit()

        return result

    except Exception as e:
        history.execution_status = "error"
        history.error_message = str(e)
        await db.commit()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/history", response_model=List[QueryHistoryItem])
async def get_history(
    db: AsyncSession = Depends(get_db),
    current_user=Depends(get_current_user),
    limit: int = 20,
):
    result = await db.execute(
        select(QueryHistory)
        .where(QueryHistory.user_id == current_user.id)
        .order_by(QueryHistory.created_at.desc())
        .limit(limit)
    )
    return result.scalars().all()
