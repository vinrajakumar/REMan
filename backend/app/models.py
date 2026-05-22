import uuid
from datetime import datetime, date
from sqlalchemy import Column, String, Boolean, DateTime, Date, ForeignKey, Enum, Integer, Numeric, Text, JSON
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    first_name = Column(String)
    last_name = Column(String)
    role = Column(String) # 'admin', 'project_manager', 'foreman', 'subcontractor', 'client'
    phone = Column(String, nullable=True)
    client_id = Column(String, ForeignKey("clients.id"), nullable=True)
    contractor_id = Column(String, ForeignKey("contractors.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)

class Client(Base):
    __tablename__ = "clients"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String)
    client_type = Column(String)
    primary_contact_email = Column(String)
    primary_contact_phone = Column(String)
    lead_source = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Contractor(Base):
    __tablename__ = "contractors"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String) # Company Name
    contractor_type = Column(String) # 'General Contractor' or 'Subcontractor'
    primary_contact_name = Column(String)
    primary_contact_email = Column(String)
    primary_contact_phone = Column(String)
    trade_specialty = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Project(Base):
    __tablename__ = "projects"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    client_id = Column(String, ForeignKey("clients.id"))
    manager_id = Column(String, ForeignKey("users.id"), nullable=True)
    foreman_id = Column(String, ForeignKey("users.id"), nullable=True)
    
    name = Column(String)
    status = Column(String) # 'project_enquiry', 'feasibility_assessment', 'preliminary_estimate', 'contracting', 'detail_planning', 'final_budgeting_signoff', 'in_progress', 'hand_off', 'maintenance'
    site_address = Column(String)
    project_type = Column(String)
    square_footage = Column(Integer, nullable=True)
    description = Column(Text, nullable=True)
    start_date = Column(Date, nullable=True)
    target_completion_date = Column(Date, nullable=True)
    
    parcel_number = Column(String, nullable=True)
    hoa_status = Column(String, nullable=True)
    zoning_classification = Column(String, nullable=True)
    lot_size = Column(Integer, nullable=True)
    site_notes = Column(Text, nullable=True)
    work_areas = Column(JSON, default=list) # JSON Array
    stories = Column(String, nullable=True)
    exclusions = Column(Text, nullable=True)
    duration_estimate = Column(String, nullable=True)
    schedule_constraints = Column(Text, nullable=True)
    payment_schedule = Column(String, nullable=True)
    subs_needed = Column(String, nullable=True) # CSV
    plan_reference = Column(String, nullable=True)
    permit_status = Column(String, nullable=True)
    internal_notes = Column(Text, nullable=True)

class Task(Base):
    __tablename__ = "tasks"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String, ForeignKey("projects.id"))
    assigned_to_id = Column(String, ForeignKey("users.id"), nullable=True)
    
    title = Column(String)
    description = Column(Text, nullable=True)
    priority = Column(String) # 'low', 'medium', 'high'
    status = Column(String) # 'not_started', 'in_progress', 'completed', 'blocked'
    due_date = Column(Date, nullable=True)
    completed_at = Column(DateTime, nullable=True)

class DailyLog(Base):
    __tablename__ = "daily_logs"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String, ForeignKey("projects.id"))
    author_id = Column(String, ForeignKey("users.id"))
    
    date = Column(Date)
    weather_conditions = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Estimate(Base):
    __tablename__ = "estimates"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String, ForeignKey("projects.id"))
    
    base_value = Column(Numeric(12, 2))
    contingency_pct = Column(Numeric(4, 2))
    retainage_pct = Column(Numeric(4, 2))
    status = Column(String) # 'draft', 'sent', 'approved', 'rejected'
    valid_until = Column(Date, nullable=True)

class ChangeOrder(Base):
    __tablename__ = "change_orders"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String, ForeignKey("projects.id"))
    
    description = Column(String)
    amount_delta = Column(Numeric(12, 2))
    status = Column(String) # 'pending', 'approved', 'rejected'

class Invoice(Base):
    __tablename__ = "invoices"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String, ForeignKey("projects.id"))
    
    invoice_type = Column(String) # 'draw', 'final'
    amount_due = Column(Numeric(12, 2))
    retainage_withheld = Column(Numeric(12, 2))
    status = Column(String) # 'draft', 'sent', 'paid', 'overdue'
    due_date = Column(Date, nullable=True)
    paid_date = Column(Date, nullable=True)
    milestone_reference = Column(String, nullable=True)


class ProjectAttachment(Base):
    __tablename__ = "project_attachments"
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    project_id = Column(String, ForeignKey("projects.id"))
    filename = Column(String)
    file_path = Column(String)
    section = Column(String)  # 'client', 'site', 'scope', 'schedule', 'budget'
    uploaded_at = Column(DateTime, default=datetime.utcnow)
