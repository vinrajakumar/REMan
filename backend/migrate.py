from sqlalchemy import create_engine, text

SQLALCHEMY_DATABASE_URL = "postgresql+pg8000://postgres:postgres@localhost:5432/reman_db"
engine = create_engine(SQLALCHEMY_DATABASE_URL)

try:
    with engine.connect() as conn:
        conn.execute(text("ALTER TABLE projects ADD COLUMN parcel_number VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN hoa_status VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN zoning_classification VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN lot_size INTEGER"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN site_notes TEXT"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN work_areas VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN stories VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN exclusions TEXT"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN duration_estimate VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN schedule_constraints TEXT"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN payment_schedule VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN subs_needed VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN plan_reference VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN permit_status VARCHAR"))
        conn.execute(text("ALTER TABLE projects ADD COLUMN internal_notes TEXT"))
        
        conn.commit()
        print("Migration successful")
except Exception as e:
    print(f"Migration error (already migrated?): {e}")
