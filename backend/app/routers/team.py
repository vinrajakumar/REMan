from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List

from .. import models, database
from .auth import get_current_user

router = APIRouter(prefix="/team", tags=["team"])

class TeamMemberBase(BaseModel):
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    role: str # 'admin', 'project_manager', 'foreman', 'subcontractor', 'client_representative', etc
    client_id: Optional[str] = None
    contractor_id: Optional[str] = None

class TeamMemberCreate(TeamMemberBase):
    member_type: str # 'Employee' or 'Subcontractor'. Maps purely to UI groupings

class TeamMemberUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    client_id: Optional[str] = None
    contractor_id: Optional[str] = None
    is_active: Optional[bool] = None

@router.get("/")
def get_team_members(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    # Return all team members (not clients)
    members = db.query(models.User).filter(models.User.role != 'client').all()
    # We will map standard roles to 'Employee' unless role == 'subcontractor'
    result = []
    for m in members:
        m_type = 'Subcontractor' if m.role == 'subcontractor' else 'Employee'
        # Count active tasks assigned to this user to feed the avatar stats in UI!
        tasks_count = db.query(models.Task).filter(models.Task.assigned_to_id == m.id, models.Task.status != 'completed').count()
        projects_count = 0
        if m.role in ['admin', 'project_manager']:
            projects_count = db.query(models.Project).filter(models.Project.manager_id == m.id).count()
        elif m.role == 'foreman':
            projects_count = db.query(models.Project).filter(models.Project.foreman_id == m.id).count()
        
        result.append({
            "id": m.id,
            "first_name": m.first_name,
            "last_name": m.last_name,
            "email": m.email,
            "phone": m.phone,
            "role": m.role.replace('_', ' ').title(),
            "member_type": m_type,
            "status": "Active" if m.is_active else "Inactive",
            "tasks_count": tasks_count,
            "projects_count": projects_count,
            "client_id": m.client_id,
            "contractor_id": m.contractor_id
        })
    return result

@router.post("/", status_code=status.HTTP_201_CREATED)
def add_team_member(payload: TeamMemberCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    # Enforce role mapping based on member type
    assigned_role = 'subcontractor' if payload.member_type == 'Subcontractor' else payload.role
    
    # Check if exists
    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    new_member = models.User(
        email=payload.email,
        first_name=payload.first_name,
        last_name=payload.last_name,
        phone=payload.phone,
        role=assigned_role,
        client_id=payload.client_id,
        contractor_id=payload.contractor_id,
        is_active=True
    )
    db.add(new_member)
    db.commit()
    db.refresh(new_member)
    return {"message": "Team member added successfully"}

@router.put("/{member_id}")
def update_team_member(member_id: str, payload: TeamMemberUpdate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    user = db.query(models.User).filter(models.User.id == member_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Member not found")
    
    if payload.email is not None and payload.email != user.email:
        existing = db.query(models.User).filter(models.User.email == payload.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already in use")
        user.email = payload.email

    if payload.first_name is not None: user.first_name = payload.first_name
    if payload.last_name is not None: user.last_name = payload.last_name
    if payload.phone is not None: user.phone = payload.phone
    if payload.role is not None: user.role = payload.role
    if payload.client_id is not None: user.client_id = payload.client_id
    if payload.contractor_id is not None: user.contractor_id = payload.contractor_id
    if payload.is_active is not None: user.is_active = payload.is_active

    db.commit()
    return {"message": "Team member updated successfully"}

@router.delete("/{member_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_team_member(member_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    user = db.query(models.User).filter(models.User.id == member_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Member not found")
        
    # Reassign orphan tasks
    db.query(models.Task).filter(models.Task.assigned_to_id == member_id).update({"assigned_to_id": None})
    
    # Nullify project management tracking
    db.query(models.Project).filter(models.Project.manager_id == member_id).update({"manager_id": None})
    db.query(models.Project).filter(models.Project.foreman_id == member_id).update({"foreman_id": None})

    db.delete(user)
    db.commit()
    return {"message": "Member deleted successfully"}
