from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from .. import models, database
from .auth import get_current_user

router = APIRouter(prefix="/contractors", tags=["contractors"])

class ContractorBase(BaseModel):
    name: str
    contractor_type: Optional[str] = None
    primary_contact_email: str
    primary_contact_phone: Optional[str] = None
    trade_specialty: Optional[str] = None

class ContractorCreate(ContractorBase):
    pass

class ContractorUpdate(ContractorBase):
    pass

@router.get("/")
def get_contractors(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    contractors = db.query(models.Contractor).all()
    return contractors

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_contractor(payload: ContractorCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    new_contractor = models.Contractor(
        name=payload.name,
        contractor_type=payload.contractor_type,
        primary_contact_email=payload.primary_contact_email,
        primary_contact_phone=payload.primary_contact_phone,
        trade_specialty=payload.trade_specialty
    )
    db.add(new_contractor)
    db.commit()
    db.refresh(new_contractor)
    return new_contractor

@router.put("/{contractor_id}")
def update_contractor(contractor_id: str, payload: ContractorUpdate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    contractor = db.query(models.Contractor).filter(models.Contractor.id == contractor_id).first()
    if not contractor:
        raise HTTPException(status_code=404, detail="Contractor not found")
        
    contractor.name = payload.name
    contractor.contractor_type = payload.contractor_type
    contractor.primary_contact_email = payload.primary_contact_email
    contractor.primary_contact_phone = payload.primary_contact_phone
    contractor.trade_specialty = payload.trade_specialty
    
    db.commit()
    return {"message": "Contractor updated successfully"}

@router.delete("/{contractor_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_contractor(contractor_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    contractor = db.query(models.Contractor).filter(models.Contractor.id == contractor_id).first()
    if not contractor:
        raise HTTPException(status_code=404, detail="Contractor not found")
        
    # Check if there are linked projects before deleting
    linked_project = db.query(models.Project).filter(models.Project.contractor_id == contractor_id).first()
    if linked_project:
        raise HTTPException(status_code=400, detail="Cannot delete contractor because they have linked projects. Delete their projects first.")
        
    db.delete(contractor)
    db.commit()
    return {"message": "Contractor deleted successfully"}
