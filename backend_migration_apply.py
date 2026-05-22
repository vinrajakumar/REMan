import os
import sys
from sqlalchemy import text
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), 'backend')))

from app.database import engine
try:
    with engine.begin() as conn:
        conn.execute(text("ALTER TABLE users ADD COLUMN contractor_id VARCHAR REFERENCES contractors(id);"))
    print("Migration applied!")
except Exception as e:
    print("Error:", e)
