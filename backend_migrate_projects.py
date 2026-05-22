import os
import sys
from sqlalchemy import text
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), 'backend')))

from app.database import engine
try:
    with engine.begin() as conn:
        conn.execute(text("UPDATE projects SET status = 'project_enquiry' WHERE status = 'lead';"))
        conn.execute(text("UPDATE projects SET status = 'preliminary_estimate' WHERE status = 'estimating';"))
        conn.execute(text("UPDATE projects SET status = 'in_progress' WHERE status = 'active';"))
        conn.execute(text("UPDATE projects SET status = 'in_progress' WHERE status = 'delayed';"))
        conn.execute(text("UPDATE projects SET status = 'maintenance' WHERE status = 'completed';"))
    print("Project statuses migrated successfully!")
except Exception as e:
    print("Error:", e)
