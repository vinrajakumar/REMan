from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql+pg8000://postgres:postgres@localhost:5432/reman_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

try:
    with engine.connect() as conn:
        conn.execute(text("ALTER TABLE projects ADD COLUMN start_date DATE"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN target_completion_date DATE"))
        conn.commit()
        print("Migration successful")
except Exception as e:
    print(f"Migration error: {e}")
