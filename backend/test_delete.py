from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app import models

SQLALCHEMY_DATABASE_URL = "postgresql+pg8000://postgres:postgres@localhost:5432/reman_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
db = SessionLocal()

project = db.query(models.Project).first()
if project:
    try:
        db.delete(project)
        db.commit()
        print("Success")
    except Exception as e:
        print("Failed:", type(e).__name__)
        print(e)
else:
    print("No projects to delete")
