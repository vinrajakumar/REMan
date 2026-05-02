from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import date

from .. import models, database
from .auth import get_current_user

router = APIRouter(prefix="/projects", tags=["projects"])

class ProjectCreate(BaseModel):
    client_name: str
    client_type: str
    primary_contact_email: str
    name: str
    site_address: str
    project_type: str
    square_footage: Optional[int] = None
    description: Optional[str] = None
    base_value: Optional[float] = None
    contingency_pct: Optional[float] = None
    retainage_pct: Optional[float] = None

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_project(project_data: ProjectCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    # 1. First ensure the client exists or create them
    client = db.query(models.Client).filter(models.Client.primary_contact_email == project_data.primary_contact_email).first()
    if not client:
        client = models.Client(
            name=project_data.client_name,
            client_type=project_data.client_type,
            primary_contact_email=project_data.primary_contact_email
        )
        db.add(client)
        db.commit()
        db.refresh(client)
    
    # 2. Create the project
    new_project = models.Project(
        client_id=client.id,
        manager_id=current_user.id,
        name=project_data.name,
        status='estimating',
        site_address=project_data.site_address,
        project_type=project_data.project_type,
        square_footage=project_data.square_footage,
        description=project_data.description
    )
    db.add(new_project)
    db.commit()
    db.refresh(new_project)

    # 3. Create initial estimate draft if values provided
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
