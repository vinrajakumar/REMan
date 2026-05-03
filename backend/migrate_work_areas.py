from sqlalchemy import create_engine, text
import json

SQLALCHEMY_DATABASE_URL = "postgresql+pg8000://postgres:postgres@localhost:5432/reman_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

try:
    with engine.connect() as conn:
        # Get existing data
        result = conn.execute(text("SELECT id, work_areas FROM projects"))
        rows = result.fetchall()
        
        # Alter column type to JSON, allowing cast and clearing bad data by defaulting to empty array
        # actually, PostgreSQL syntax for altering to JSON when it's string CSV is hard via direct cast
        # Let's drop it and recreate it as JSONb
        conn.execute(text("ALTER TABLE projects DROP COLUMN work_areas"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN work_areas JSONB DEFAULT '[]'::jsonb"))
        
        # Restore data as JSON 
        for row in rows:
            if row[1]:
                # Assume it was CSV
                areas = [a.strip() for a in row[1].split(',') if a.strip()]
                json_data = json.dumps(areas)
                conn.execute(text("UPDATE projects SET work_areas = :wa WHERE id = :id"), {"wa": json_data, "id": row[0]})
        
        conn.commit()
        print("Migration successful")
except Exception as e:
    print(f"Migration error: {e}")
