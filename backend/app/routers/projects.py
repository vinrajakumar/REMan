import os
import shutil
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

from .. import models, database
from .auth import get_current_user

router = APIRouter(prefix="/projects", tags=["projects"])

class ProjectCreate(BaseModel):
    client_id: str
    name: str
    site_address: str
    project_type: str
    square_footage: Optional[int] = None
    description: Optional[str] = None
    target_completion_date: Optional[date] = None
    start_date: Optional[date] = None
    
    parcel_number: Optional[str] = None
    hoa_status: Optional[str] = None
    zoning_classification: Optional[str] = None
    lot_size: Optional[int] = None
    site_notes: Optional[str] = None
    work_areas: Optional[List[str]] = None
    stories: Optional[str] = None
    exclusions: Optional[str] = None
    duration_estimate: Optional[str] = None
    schedule_constraints: Optional[str] = None
    payment_schedule: Optional[str] = None
    subs_needed: Optional[str] = None
    plan_reference: Optional[str] = None
    permit_status: Optional[str] = None
    internal_notes: Optional[str] = None

    base_value: Optional[float] = None
    contingency_pct: Optional[float] = None
    retainage_pct: Optional[float] = None

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_project(project_data: ProjectCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    # 1. Project Creation
    new_project = models.Project(
        client_id=project_data.client_id,
        manager_id=current_user.id,
        name=project_data.name,
        status='project_enquiry',
        site_address=project_data.site_address,
        project_type=project_data.project_type,
        square_footage=project_data.square_footage,
        description=project_data.description,
        target_completion_date=project_data.target_completion_date,
        start_date=project_data.start_date,
        parcel_number=project_data.parcel_number,
        hoa_status=project_data.hoa_status,
        zoning_classification=project_data.zoning_classification,
        lot_size=project_data.lot_size,
        site_notes=project_data.site_notes,
        work_areas=project_data.work_areas,
        stories=project_data.stories,
        exclusions=project_data.exclusions,
        duration_estimate=project_data.duration_estimate,
        schedule_constraints=project_data.schedule_constraints,
        payment_schedule=project_data.payment_schedule,
        subs_needed=project_data.subs_needed,
        plan_reference=project_data.plan_reference,
        permit_status=project_data.permit_status,
        internal_notes=project_data.internal_notes
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    # 2. Create initial estimate draft if values provided
    if project_data.base_value is not None:
        initial_estimate = models.Estimate(
            project_id=new_project.id,
            base_value=project_data.base_value,
            contingency_pct=project_data.contingency_pct or 0.0,
            retainage_pct=project_data.retainage_pct or 0.0,
            status='draft'
        )
        db.add(initial_estimate)
        db.commit()

    return {"message": "Project created successfully", "project_id": new_project.id}

@router.get("/")
def get_projects(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    projects = db.query(models.Project).all()
    result = []
    for p in projects:
        client = db.query(models.Client).filter(models.Client.id == p.client_id).first()
        
        pipeline_status = 'Pre-Construction'
        if p.status == 'in_progress':
            pipeline_status = 'Active Construction'
        elif p.status in ['hand_off', 'maintenance']:
            pipeline_status = 'Post-Construction'
            
        result.append({
            "id": p.id,
            "name": p.name,
            "client_name": client.name if client else "Unknown",
            "status": p.status,
            "pipeline_status": pipeline_status,
            "site_address": p.site_address,
            "project_type": p.project_type
        })
    return result

@router.get("/{project_id}/finance")
def get_project_finance(project_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    estimate = db.query(models.Estimate).filter(models.Estimate.project_id == project_id).order_by(models.Estimate.id.desc()).first()
    change_orders = db.query(models.ChangeOrder).filter(models.ChangeOrder.project_id == project_id).all()
    invoices = db.query(models.Invoice).filter(models.Invoice.project_id == project_id).all()

    return {
        "project": {
            "id": project.id,
            "name": project.name,
            "status": project.status
        },
        "estimate": {
            "base_value": float(estimate.base_value) if estimate else 0,
            "contingency_pct": float(estimate.contingency_pct) if estimate else 0,
            "retainage_pct": float(estimate.retainage_pct) if estimate else 0,
            "status": estimate.status if estimate else "no_estimate"
        },
        "change_orders": [
            {"id": c.id, "amount": float(c.amount_delta), "status": c.status, "description": c.description} for c in change_orders
        ],
        "invoices": [
            {"id": i.id, "amount_due": float(i.amount_due), "status": i.status, "type": i.invoice_type} for i in invoices
        ]
    }
class ProjectUpdate(BaseModel):
    name: str
    status: Optional[str] = None
    client_id: Optional[str] = None
    site_address: Optional[str] = None
    project_type: Optional[str] = None
    square_footage: Optional[int] = None
    description: Optional[str] = None
    target_completion_date: Optional[date] = None
    start_date: Optional[date] = None
    
    parcel_number: Optional[str] = None
    hoa_status: Optional[str] = None
    zoning_classification: Optional[str] = None
    lot_size: Optional[int] = None
    
    base_value: Optional[float] = None
    contingency_pct: Optional[float] = None
    retainage_pct: Optional[float] = None
    site_notes: Optional[str] = None
    work_areas: Optional[List[str]] = None
    stories: Optional[str] = None
    exclusions: Optional[str] = None
    duration_estimate: Optional[str] = None
    schedule_constraints: Optional[str] = None
    payment_schedule: Optional[str] = None
    subs_needed: Optional[str] = None
    plan_reference: Optional[str] = None
    permit_status: Optional[str] = None
    internal_notes: Optional[str] = None

@router.get("/{project_id}")
def get_project(project_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    client = db.query(models.Client).filter(models.Client.id == project.client_id).first()
    return {
        "project": project,
        "client": client
    }

@router.put("/{project_id}")
def update_project(project_id: str, payload: ProjectUpdate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    project.name = payload.name
    if payload.status: project.status = payload.status
    if payload.client_id is not None: project.client_id = payload.client_id
    if payload.site_address is not None: project.site_address = payload.site_address
    if payload.project_type is not None: project.project_type = payload.project_type
    if payload.square_footage is not None: project.square_footage = payload.square_footage
    if payload.description is not None: project.description = payload.description
    if payload.start_date is not None: project.start_date = payload.start_date
    if payload.target_completion_date is not None: project.target_completion_date = payload.target_completion_date

    if payload.parcel_number is not None: project.parcel_number = payload.parcel_number
    if payload.hoa_status is not None: project.hoa_status = payload.hoa_status
    if payload.zoning_classification is not None: project.zoning_classification = payload.zoning_classification
    if payload.lot_size is not None: project.lot_size = payload.lot_size
    if payload.site_notes is not None: project.site_notes = payload.site_notes
    if payload.work_areas is not None: project.work_areas = payload.work_areas
    if payload.stories is not None: project.stories = payload.stories
    if payload.exclusions is not None: project.exclusions = payload.exclusions
    if payload.duration_estimate is not None: project.duration_estimate = payload.duration_estimate
    if payload.schedule_constraints is not None: project.schedule_constraints = payload.schedule_constraints
    if payload.payment_schedule is not None: project.payment_schedule = payload.payment_schedule
    if payload.subs_needed is not None: project.subs_needed = payload.subs_needed
    if payload.plan_reference is not None: project.plan_reference = payload.plan_reference
    if payload.permit_status is not None: project.permit_status = payload.permit_status
    if payload.internal_notes is not None: project.internal_notes = payload.internal_notes

    if payload.base_value is not None or payload.contingency_pct is not None or payload.retainage_pct is not None:
        estimate = db.query(models.Estimate).filter(
            models.Estimate.project_id == project_id, 
            models.Estimate.status == 'draft'
        ).first()
        if estimate:
            if payload.base_value is not None: estimate.base_value = payload.base_value
            if payload.contingency_pct is not None: estimate.contingency_pct = payload.contingency_pct
            if payload.retainage_pct is not None: estimate.retainage_pct = payload.retainage_pct
        else:
            new_est = models.Estimate(
                project_id=project_id,
                base_value=payload.base_value or 0.0,
                contingency_pct=payload.contingency_pct or 0.0,
                retainage_pct=payload.retainage_pct or 0.0,
                status='draft'
            )
            db.add(new_est)

    db.commit()
    return {"message": "Project updated successfully"}

@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Manually drop all children entities since Postgres lacks strict cascade
    db.query(models.Estimate).filter(models.Estimate.project_id == project_id).delete()
    db.query(models.ChangeOrder).filter(models.ChangeOrder.project_id == project_id).delete()
    db.query(models.Invoice).filter(models.Invoice.project_id == project_id).delete()
    db.query(models.Task).filter(models.Task.project_id == project_id).delete()
    db.query(models.DailyLog).filter(models.DailyLog.project_id == project_id).delete()
    # Clean up attachments: remove files from disk, then delete DB rows
    attachments_to_delete = db.query(models.ProjectAttachment).filter(models.ProjectAttachment.project_id == project_id).all()
    for att in attachments_to_delete:
        if att.file_path and os.path.exists(att.file_path):
            os.remove(att.file_path)
    db.query(models.ProjectAttachment).filter(models.ProjectAttachment.project_id == project_id).delete()
    
    db.delete(project)
    db.commit()
    return {"message": "Project deleted successfully"}


# ─── Attachment Endpoints ─────────────────────────────────────────────────────

class ProjectAttachmentOut(BaseModel):
    id: str
    project_id: str
    filename: str
    section: str
    uploaded_at: datetime

    model_config = {"from_attributes": True}


@router.post("/{project_id}/attachments", response_model=List[ProjectAttachmentOut])
async def upload_attachments(
    project_id: str,
    section: str = Form(...),
    files: List[UploadFile] = File(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    upload_dir = os.path.join("uploads", "projects", project_id)
    os.makedirs(upload_dir, exist_ok=True)

    attachments = []
    for file in files:
        safe_name = os.path.basename(file.filename)
        file_path = os.path.join(upload_dir, safe_name)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        new_att = models.ProjectAttachment(
            project_id=project_id,
            filename=safe_name,
            file_path=file_path,
            section=section
        )
        db.add(new_att)
        attachments.append(new_att)

    db.commit()
    for att in attachments:
        db.refresh(att)

    return attachments


@router.get("/{project_id}/attachments", response_model=List[ProjectAttachmentOut])
def get_attachments(
    project_id: str,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    return db.query(models.ProjectAttachment).filter(
        models.ProjectAttachment.project_id == project_id
    ).all()


@router.delete("/{project_id}/attachments/{attachment_id}")
def delete_single_attachment(
    project_id: str,
    attachment_id: str,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(get_current_user)
):
    att = db.query(models.ProjectAttachment).filter(
        models.ProjectAttachment.id == attachment_id,
        models.ProjectAttachment.project_id == project_id
    ).first()
    if not att:
        raise HTTPException(status_code=404, detail="Attachment not found")

    if att.file_path and os.path.exists(att.file_path):
        os.remove(att.file_path)

    db.delete(att)
    db.commit()
    return {"status": "deleted"}
