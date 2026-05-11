from fastapi import APIRouter, Depends
from app.core.security import get_current_user
from app.services.schema_service import introspect_schema
from app.schemas.schemas import SchemaAnalysis
import google.generativeai as genai
from app.core.config import settings
import json

router = APIRouter(prefix="/api/schema", tags=["schema"])

# Cache schema analysis to avoid re-running on every request
_schema_cache = None


@router.get("/analyze", response_model=SchemaAnalysis)
async def analyze_schema(current_user=Depends(get_current_user)):
    global _schema_cache
    if _schema_cache:
        return _schema_cache

    data = introspect_schema()

    # Build schema text for Gemini
    schema_text = "\n".join(
        f"Table: {t.name} ({t.row_count} rows) - Columns: {', '.join(c.name for c in t.columns)}"
        for t in data["tables"]
    )
    rels_text = "\n".join(
        f"{r.from_table}.{r.from_column} → {r.to_table}.{r.to_column}"
        for r in data["relationships"]
    )

    genai.configure(api_key=settings.GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-3.1-flash-lite")

    prompt = f"""
Analyze this database schema and respond with JSON only (no markdown):

TABLES:
{schema_text}

RELATIONSHIPS:
{rels_text}

Return this exact JSON structure:
{{
  "ai_summary": "2-3 sentence summary of what this database represents and its purpose",
  "suggested_questions": ["question1", "question2", "question3", "question4", "question5"]
}}

Make the suggested questions realistic, useful, and varied (simple lookups, aggregations, joins).
"""
    response = model.generate_content(prompt)
    raw = response.text.strip().replace("```json", "").replace("```", "").strip()

    try:
        ai_data = json.loads(raw)
    except Exception:
        ai_data = {
            "ai_summary": "A business database with employees, departments, products, and orders.",
            "suggested_questions": [
                "Show all employees in the Engineering department",
                "What are the top 5 products by sales?",
                "Which department has the highest average salary?",
                "Show total revenue by month in 2024",
                "List all pending and processing orders",
            ],
        }

    result = SchemaAnalysis(
        tables=data["tables"],
        relationships=data["relationships"],
        ai_summary=ai_data.get("ai_summary", ""),
        suggested_questions=ai_data.get("suggested_questions", []),
    )
    _schema_cache = result
    return result


@router.delete("/cache")
async def clear_cache(current_user=Depends(get_current_user)):
    global _schema_cache
    _schema_cache = None
    return {"message": "Schema cache cleared"}
