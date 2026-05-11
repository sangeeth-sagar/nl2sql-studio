import sqlite3
from typing import List, Dict, Any
from app.schemas.schemas import TableInfo, ColumnInfo, SchemaRelationship, SchemaAnalysis
from app.core.config import settings


def get_demo_db_connection():
    return sqlite3.connect(settings.DEMO_DB_URL.replace("sqlite:///", ""))


def introspect_schema() -> Dict[str, Any]:
    """Introspect the demo SQLite database and return full schema info."""
    conn = get_demo_db_connection()
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()

    tables = []
    relationships = []

    # Get all table names
    cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
    table_names = [row[0] for row in cur.fetchall()]

    for table_name in table_names:
        # Column info
        cur.execute(f"PRAGMA table_info({table_name})")
        cols_raw = cur.fetchall()

        # Foreign keys
        cur.execute(f"PRAGMA foreign_key_list({table_name})")
        fk_raw = cur.fetchall()
        fk_map = {fk[3]: f"{fk[2]}.{fk[4]}" for fk in fk_raw}  # col -> table.col

        columns = []
        for col in cols_raw:
            columns.append(ColumnInfo(
                name=col[1],
                type=col[2] or "TEXT",
                nullable=not col[3],
                primary_key=bool(col[5]),
                foreign_key=fk_map.get(col[1]),
            ))

            if col[1] in fk_map:
                ref = fk_map[col[1]]
                ref_table, ref_col = ref.split(".")
                relationships.append(SchemaRelationship(
                    from_table=table_name,
                    from_column=col[1],
                    to_table=ref_table,
                    to_column=ref_col,
                ))

        # Row count
        cur.execute(f"SELECT COUNT(*) FROM {table_name}")
        row_count = cur.fetchone()[0]

        # Sample rows (up to 3)
        cur.execute(f"SELECT * FROM {table_name} LIMIT 3")
        sample_rows = [dict(row) for row in cur.fetchall()]

        tables.append(TableInfo(
            name=table_name,
            columns=columns,
            row_count=row_count,
            sample_rows=sample_rows,
        ))

    conn.close()
    return {"tables": tables, "relationships": relationships}


def get_schema_for_prompt() -> str:
    """Return a compact schema string for LLM prompt context."""
    data = introspect_schema()
    lines = ["DATABASE SCHEMA:\n"]

    for table in data["tables"]:
        lines.append(f"TABLE: {table.name} ({table.row_count} rows)")
        for col in table.columns:
            pk = " [PK]" if col.primary_key else ""
            fk = f" [FK → {col.foreign_key}]" if col.foreign_key else ""
            lines.append(f"  - {col.name}: {col.type}{pk}{fk}")
        lines.append("")

    if data["relationships"]:
        lines.append("RELATIONSHIPS:")
        for rel in data["relationships"]:
            lines.append(f"  {rel.from_table}.{rel.from_column} → {rel.to_table}.{rel.to_column}")

    return "\n".join(lines)
