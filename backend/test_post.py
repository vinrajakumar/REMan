import urllib.request
import urllib.parse
import urllib.error
import json
import traceback
import uuid

register_data = {
    "email": f"test_{uuid.uuid4()}@example.com",
    "password": "password123",
    "first_name": "Test",
    "last_name": "User",
    "role": "project_manager"
}
try:
    req = urllib.request.Request("http://localhost:8000/api/auth/register", 
        data=json.dumps(register_data).encode("utf-8"),
        headers={"Content-Type": "application/json"})
    urllib.request.urlopen(req)
except Exception: pass

login_data = urllib.parse.urlencode({"username": register_data["email"], "password": "password123"}).encode('ascii')
req = urllib.request.Request("http://localhost:8000/api/auth/login", data=login_data)
res = urllib.request.urlopen(req)
token = json.loads(res.read())["access_token"]

client_payload = {
    "name": "Test Client",
    "client_type": "Homeowner",
    "primary_contact_email": "test@client.com",
    "primary_contact_phone": "123"
}
req = urllib.request.Request("http://localhost:8000/api/clients/", 
    data=json.dumps(client_payload).encode("utf-8"),
    headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
res = urllib.request.urlopen(req)
client_id = json.loads(res.read())["id"]

payload = {
    "name": "Test Project",
    "client_id": client_id,
    "site_address": "123 Main",
    "parcel_number": "",
    "hoa_status": "",
    "zoning_classification": "",
    "lot_size": None,
    "site_notes": "",
    "project_type": "New construction",
    "work_areas": ["Framing"],
    "square_footage": None,
    "stories": "1 story",
    "description": "",
    "exclusions": "",
    "duration_estimate": "",
    "schedule_constraints": "",
    "payment_schedule": "",
    "subs_needed": "",
    "plan_reference": "",
    "permit_status": "",
    "internal_notes": "",
    "base_value": 50000,
    "contingency_pct": 10,
    "retainage_pct": 10
}
try:
    req = urllib.request.Request("http://localhost:8000/api/projects/", 
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
    res = urllib.request.urlopen(req)
    print("SUCCESS!", res.read())
except urllib.error.HTTPError as e:
    print("FAILED AT STEP 4!", e.code)
    print(e.read())

