from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.db.database import init_db
from app.db.seed import seed_demo_database
from app.api import auth, query, schema


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    seed_demo_database()
    print(f"✅ {settings.APP_NAME} started")
    yield
    # Shutdown
    print("👋 Shutting down")


app = FastAPI(
    title=settings.APP_NAME,
    description="Natural Language to SQL with LangGraph + Gemini",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router)
app.include_router(query.router)
app.include_router(schema.router)


@app.get("/health")
async def health():
    return {"status": "ok", "app": settings.APP_NAME}

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print(f"OMG Error: {exc.errors()}") # This will print the exact field causing the 422
    return JSONResponse(
        status_code=422,
        content={"detail": exc.errors(), "body": exc.body},
    )