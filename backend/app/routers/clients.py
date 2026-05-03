from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

from .. import models, database
from .auth import get_current_user

router = APIRouter(prefix="/clients", tags=["clients"])

class ClientBase(BaseModel):
    name: str
    client_type: Optional[str] = None
    primary_contact_email: str
    primary_contact_phone: Optional[str] = None
    lead_source: Optional[str] = None

class ClientCreate(ClientBase):
    pass

class ClientUpdate(ClientBase):
    pass

@router.get("/")
def get_clients(db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    clients = db.query(models.Client).all()
    return clients

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_client(payload: ClientCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    new_client = models.Client(
        name=payload.name,
        client_type=payload.client_type,
        primary_contact_email=payload.primary_contact_email,
        primary_contact_phone=payload.primary_contact_phone,
        lead_source=payload.lead_source
    )
    db.add(new_client)
    db.commit()
    db.refresh(new_client)
    return new_client

@router.put("/{client_id}")
def update_client(client_id: str, payload: ClientUpdate, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    client = db.query(models.Client).filter(models.Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
        
    client.name = payload.name
    client.client_type = payload.client_type
    client.primary_contact_email = payload.primary_contact_email
    client.primary_contact_phone = payload.primary_contact_phone
    client.lead_source = payload.lead_source
    
    db.commit()
    return {"message": "Client updated successfully"}

@router.delete("/{client_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_client(client_id: str, db: Session = Depends(database.get_db), current_user: models.User = Depends(get_current_user)):
    client = db.query(models.Client).filter(models.Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
        
    # Check if there are linked projects before deleting
    linked_project = db.query(models.Project).filter(models.Project.client_id == client_id).first()
    if linked_project:
        raise HTTPException(status_code=400, detail="Cannot delete client because they have linked projects. Delete their projects first.")
        
    db.delete(client)
    db.commit()
    return {"message": "Client deleted successfully"}
