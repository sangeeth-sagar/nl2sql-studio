"""
LangGraph-powered NL2SQL Agent with:
- Multi-step query planning
- Schema-aware table selection
- Auto-correct on SQL error & retry
- Query optimization suggestions
"""

import sqlite3
import time
import re
from typing import TypedDict, List, Optional, Annotated
from langgraph.graph import StateGraph, END
import google.generativeai as genai

from app.core.config import settings
from app.services.schema_service import get_schema_for_prompt
from app.schemas.schemas import AgentStep, QueryResponse

# Configure Gemini
genai.configure(api_key=settings.GEMINI_API_KEY)


# ── Agent State ────────────────────────────────────────────
class AgentState(TypedDict):
    question: str
    schema_context: str
    query_plan: Optional[str]
    sql: Optional[str]
    execution_result: Optional[dict]
    error: Optional[str]
    retry_count: int
    steps: List[AgentStep]
    optimization_hints: List[str]
    final_sql: Optional[str]


# ── Helper: call Gemini ────────────────────────────────────
def call_gemini(prompt: str, system: str = "") -> str:
    model = genai.GenerativeModel(
        model_name="gemini-3.1-flash-lite",
        system_instruction=system or (
            "You are an expert SQL analyst. Be precise and concise. "
            "Return only what is asked, no markdown fences unless specified."
        ),
    )
    response = model.generate_content(prompt)
    return response.text.strip()


def extract_sql(text: str) -> str:
    """Extract clean SQL from LLM output."""
    # Remove markdown fences
    text = re.sub(r"```sql\s*", "", text)
    text = re.sub(r"```\s*", "", text)
    # Take first SQL statement
    lines = [l.strip() for l in text.strip().splitlines() if l.strip()]
    return " ".join(lines)


# ── Node 1: Plan ───────────────────────────────────────────
def plan_query(state: AgentState) -> AgentState:
    steps = state["steps"]
    steps.append(AgentStep(
        step="🧠 Planning",
        detail=f"Analyzing: \"{state['question']}\"",
        status="thinking",
    ))

    prompt = f"""
Given this database schema:
{state['schema_context']}

User question: "{state['question']}"

Create a brief query plan:
1. Which tables are needed?
2. What JOIN conditions?
3. What filters/aggregations?
4. Final approach in 2-3 sentences.

Keep it concise.
"""
    plan = call_gemini(prompt)
    steps[-1] = AgentStep(
        step="🧠 Planning",
        detail=plan[:200] + "..." if len(plan) > 200 else plan,
        status="success",
    )
    return {**state, "query_plan": plan, "steps": steps}


# ── Node 2: Generate SQL ───────────────────────────────────
def generate_sql(state: AgentState) -> AgentState:
    steps = state["steps"]
    is_retry = state["retry_count"] > 0
    label = f"🔧 Correcting SQL (attempt {state['retry_count'] + 1})" if is_retry else "⚡ Generating SQL"

    steps.append(AgentStep(
        step=label,
        detail="Generating optimized SQL query...",
        status="thinking",
    ))

    error_context = ""
    if is_retry and state.get("error"):
        error_context = f"""
PREVIOUS SQL FAILED:
{state['sql']}

ERROR: {state['error']}

Fix this specific error and generate corrected SQL.
"""

    prompt = f"""
{state['schema_context']}

QUERY PLAN:
{state.get('query_plan', 'N/A')}

{error_context}

User question: "{state['question']}"

Rules:
- Write SQLite-compatible SQL only
- Use proper JOINs with aliases
- Avoid SELECT * - name columns explicitly
- Add meaningful column aliases
- Return ONLY the SQL statement, no explanation, no markdown

SQL:
"""

    raw = call_gemini(prompt)
    sql = extract_sql(raw)

    steps[-1] = AgentStep(
        step=label,
        detail=sql[:300] + "..." if len(sql) > 300 else sql,
        status="success",
    )
    return {**state, "sql": sql, "steps": steps}


# ── Node 3: Execute SQL ────────────────────────────────────
def execute_sql(state: AgentState) -> AgentState:
    steps = state["steps"]
    steps.append(AgentStep(
        step="🗄️ Executing",
        detail=f"Running query against database...",
        status="thinking",
    ))

    try:
        db_path = settings.DEMO_DB_URL.replace("sqlite:///", "")
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()

        start = time.time()
        cur.execute(state["sql"])
        rows = cur.fetchall()
        elapsed_ms = (time.time() - start) * 1000

        columns = [desc[0] for desc in cur.description] if cur.description else []
        result_rows = [list(row) for row in rows]
        conn.close()

        steps[-1] = AgentStep(
            step="🗄️ Executing",
            detail=f"Returned {len(rows)} rows in {elapsed_ms:.1f}ms",
            status="success",
        )
        return {
            **state,
            "execution_result": {
                "columns": columns,
                "rows": result_rows,
                "row_count": len(rows),
                "execution_time_ms": elapsed_ms,
            },
            "error": None,
            "steps": steps,
        }

    except Exception as e:
        steps[-1] = AgentStep(
            step="🗄️ Executing",
            detail=f"Error: {str(e)}",
            status="error",
        )
        return {**state, "error": str(e), "execution_result": None, "steps": steps}


# ── Node 4: Optimize ───────────────────────────────────────
def optimize_query(state: AgentState) -> AgentState:
    steps = state["steps"]
    steps.append(AgentStep(
        step="✨ Optimizing",
        detail="Analyzing query for optimization opportunities...",
        status="thinking",
    ))

    prompt = f"""
Review this SQL query:
{state['sql']}

Database schema summary:
{state['schema_context'][:1000]}

List 2-3 specific optimization suggestions (indexes, rewrites, etc).
Return as a JSON array of short strings. Example:
["Add index on orders.status", "Use EXISTS instead of IN for subqueries"]

Return ONLY the JSON array.
"""
    try:
        raw = call_gemini(prompt)
        raw = raw.strip().strip("```json").strip("```").strip()
        import json
        hints = json.loads(raw)
        if not isinstance(hints, list):
            hints = []
    except Exception:
        hints = []

    detail = " | ".join(hints) if hints else "Query looks well-optimized"
    steps[-1] = AgentStep(
        step="✨ Optimizing",
        detail=detail,
        status="success",
    )
    return {**state, "optimization_hints": hints, "steps": steps, "final_sql": state["sql"]}


# ── Edge conditions ────────────────────────────────────────
def should_retry(state: AgentState) -> str:
    if state.get("error") and state["retry_count"] < 2:
        return "retry"
    elif state.get("error"):
        return "fail"
    return "optimize"


# ── Build LangGraph ────────────────────────────────────────
def build_agent():
    workflow = StateGraph(AgentState)

    workflow.add_node("plan", plan_query)
    workflow.add_node("generate", generate_sql)
    workflow.add_node("execute", execute_sql)
    workflow.add_node("optimize", optimize_query)

    workflow.set_entry_point("plan")
    workflow.add_edge("plan", "generate")
    workflow.add_edge("generate", "execute")

    workflow.add_conditional_edges(
        "execute",
        should_retry,
        {
            "retry": "generate",
            "optimize": "optimize",
            "fail": END,
        },
    )
    workflow.add_edge("optimize", END)

    return workflow.compile()


agent = build_agent()


# ── Public entry point ─────────────────────────────────────
async def run_nl2sql_agent(question: str, query_id: int) -> QueryResponse:
    schema = get_schema_for_prompt()

    initial_state: AgentState = {
        "question": question,
        "schema_context": schema,
        "query_plan": None,
        "sql": None,
        "execution_result": None,
        "error": None,
        "retry_count": 0,
        "steps": [],
        "optimization_hints": [],
        "final_sql": None,
    }

    # Patch retry count increment
    def increment_retry(state):
        return {**state, "retry_count": state["retry_count"] + 1}

    # Run graph
    final_state = await agent.ainvoke(initial_state)

    result = final_state.get("execution_result")
    error = final_state.get("error")
    sql = final_state.get("final_sql") or final_state.get("sql") or ""

    if result:
        return QueryResponse(
            id=query_id,
            question=question,
            sql=sql,
            columns=result["columns"],
            rows=result["rows"],
            row_count=result["row_count"],
            execution_time_ms=result["execution_time_ms"],
            status="success",
            agent_steps=final_state["steps"],
            optimization_hints=final_state.get("optimization_hints", []),
        )
    else:
        return QueryResponse(
            id=query_id,
            question=question,
            sql=sql,
            columns=[],
            rows=[],
            row_count=0,
            execution_time_ms=0,
            status="error",
            agent_steps=final_state["steps"],
            error=error or "Query failed after retries",
        )
