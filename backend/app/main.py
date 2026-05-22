from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import os

from . import models, database
from .routers import auth, projects, clients, team, contractors

# Create tables matching our models directly (in prod use Alembic)
models.Base.metadata.create_all(bind=database.engine)

# Ensure uploads directory exists
os.makedirs("uploads", exist_ok=True)

app = FastAPI(title="REMan API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(projects.router, prefix="/api")
app.include_router(clients.router, prefix="/api")
app.include_router(team.router, prefix="/api")
app.include_router(contractors.router, prefix="/api")

# Serve uploaded files statically at /uploads/<path>
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
def read_root():
    return {"message": "Welcome to REMan API. The Backend Foundation is running! 🚀"}

@app.get("/api/metrics")
def get_metrics(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    project_count = db.query(models.Project).count()
    task_count = db.query(models.Task).count()
    return {
        "projects": project_count,
        "tasks": task_count,
        "invoices": 0
    }

@app.get("/health")
def health_check(db: Session = Depends(database.get_db)):
    # Verify DB connectivity
    try:
        db.execute("SELECT 1")
        return {"status": "ok", "db": "connected"}
    except Exception as e:
        return {"status": "error", "db": str(e)}

# More routers implementation goes here...
