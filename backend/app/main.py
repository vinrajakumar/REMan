from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import models, database
from .routers import auth, projects

# Create tables matching our models directly (in prod use Alembic)
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="REMan API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend URLs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(projects.router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to REMan API. The Backend Foundation is running! 🚀"}

@app.get("/health")
def health_check(db: Session = Depends(database.get_db)):
    # Verify DB connectivity
    try:
        db.execute("SELECT 1")
        return {"status": "ok", "db": "connected"}
    except Exception as e:
        return {"status": "error", "db": str(e)}

# More routers implementation goes here...
