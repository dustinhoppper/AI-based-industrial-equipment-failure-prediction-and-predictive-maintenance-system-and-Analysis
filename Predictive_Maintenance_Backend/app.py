import os
import datetime
import random
import shutil
from typing import List, Optional
# pyrefly: ignore [missing-import]
from fastapi import FastAPI, Depends, HTTPException, status, File, UploadFile
# pyrefly: ignore [missing-import]
from fastapi.middleware.cors import CORSMiddleware
# pyrefly: ignore [missing-import]
from fastapi.staticfiles import StaticFiles
# pyrefly: ignore [missing-import]
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker, Session

# Import our predictive model manager
from model import PredictiveModel

# Initialize FastAPI App
app = FastAPI(
    title="NALCO Industrial Equipment Fault Detection System Backend",
    description="API support for AI-based machine fault predictions and telemetry monitoring.",
    version="1.0.0"
)

# Enable CORS for React frontend (default local dev port 5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------------------------------
# DATABASE CONFIGURATION & SCHEMAS
# ----------------------------------------------------
# Setup database path: write to /tmp on Vercel to bypass read-only filesystem limits
if os.environ.get("VERCEL"):
    DATABASE_URL = "sqlite:////tmp/predictive_maintenance.db"
else:
    DATABASE_URL = "sqlite:///./predictive_maintenance.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# Setup upload directory: write to /tmp on Vercel
if os.environ.get("VERCEL"):
    UPLOAD_DIR = "/tmp/uploads"
else:
    UPLOAD_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "uploads")

os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

class DB_PredictionLog(Base):
    __tablename__ = "prediction_logs"
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    temperature = Column(Float)
    pressure = Column(Float)
    rpm = Column(Float)
    torque = Column(Float)
    tool_wear = Column(Float)
    status = Column(String)
    probability = Column(Float)
    fault_type = Column(String)
    recommendation = Column(String)
    machine_id = Column(String, nullable=True)
    image_url = Column(String, nullable=True)

class DB_Machine(Base):
    __tablename__ = "machines"
    id = Column(String, primary_key=True, index=True)
    name = Column(String)
    temp = Column(Float)
    pressure = Column(Float)
    rpm = Column(Float)
    torque = Column(Float)
    tool_wear = Column(Float)  # stored in DB, maps to toolWear in frontend
    status = Column(String)
    location = Column(String)

class DB_Maintenance(Base):
    __tablename__ = "maintenance"
    id = Column(String, primary_key=True, index=True)
    machineId = Column(String)
    machineName = Column(String)
    scheduledDate = Column(String)
    technician = Column(String)
    status = Column(String)
    priority = Column(String)

class DB_Alert(Base):
    __tablename__ = "alerts"
    id = Column(String, primary_key=True, index=True)
    time = Column(String)
    machineId = Column(String)
    severity = Column(String)
    message = Column(String)
    read = Column(Boolean, default=False)

# Create Database tables
Base.metadata.create_all(bind=engine)

# Dependency to get db session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ----------------------------------------------------
# DATABASE SEED LOGIC
# ----------------------------------------------------
def seed_database():
    db = SessionLocal()
    try:
        if db.query(DB_Machine).count() == 0:
            print("Seeding initial machines...")
            initial_machines = [
                DB_Machine(id="NALCO-BM-101", name="Ball Mill Compressor", temp=78.4, pressure=120.5, rpm=1500, torque=420.2, tool_wear=12.4, status="Healthy", location="Refinery - Grinding Section"),
                DB_Machine(id="NALCO-SP-204", name="Smelter Potline Feed Pump", temp=95.2, pressure=145.8, rpm=1800, torque=510.5, tool_wear=45.2, status="Warning", location="Smelter - Potline 1"),
                DB_Machine(id="NALCO-RK-302", name="Rotary Kiln Main Drive", temp=112.6, pressure=98.2, rpm=1200, torque=680.1, tool_wear=82.5, status="Fault Detected", location="Refinery - Calcinator"),
                DB_Machine(id="NALCO-AC-405", name="Alumina Classifier Fan", temp=62.1, pressure=85.4, rpm=2100, torque=280.4, tool_wear=5.1, status="Healthy", location="Refinery - Classification"),
                DB_Machine(id="NALCO-TG-501", name="Steam Turbine Generator", temp=82.5, pressure=310.2, rpm=3000, torque=1250.6, tool_wear=8.7, status="Maintenance Scheduled", location="Captive Power Plant"),
                DB_Machine(id="NALCO-BC-102", name="Bauxite Primary Crusher", temp=88.9, pressure=115.3, rpm=950, torque=890.3, tool_wear=64.8, status="Healthy", location="Mines & Refinery - Crushing"),
                DB_Machine(id="NALCO-CH-202", name="Coal Conveyor Belt Drive", temp=104.3, pressure=72.1, rpm=800, torque=450.8, tool_wear=91.2, status="Fault Detected", location="Captive Power Plant - Coal Handling"),
                DB_Machine(id="NALCO-SP-205", name="Smelter Potline Feed Pump B", temp=68.3, pressure=118.4, rpm=1750, torque=495.2, tool_wear=18.3, status="Healthy", location="Smelter - Potline 2"),
                DB_Machine(id="NALCO-CF-303", name="Clarifier Slurry Pump", temp=72.8, pressure=135.0, rpm=1450, torque=380.1, tool_wear=28.6, status="Healthy", location="Refinery - Alumina Hydrate"),
                DB_Machine(id="NALCO-IA-401", name="Instrument Air Compressor", temp=89.2, pressure=155.4, rpm=2200, torque=320.5, tool_wear=72.4, status="Warning", location="Utility Section")
            ]
            db.add_all(initial_machines)
            
        if db.query(DB_Maintenance).count() == 0:
            print("Seeding initial maintenance schedules...")
            initial_maintenance = [
                DB_Maintenance(id="MNT-901", machineId="NALCO-TG-501", machineName="Steam Turbine Generator", scheduledDate="2026-06-15", technician="Dr. Rajesh Kumar", status="Pending", priority="High"),
                DB_Maintenance(id="MNT-902", machineId="NALCO-RK-302", machineName="Rotary Kiln Main Drive", scheduledDate="2026-06-18", technician="Siddharth Sen", status="Pending", priority="High"),
                DB_Maintenance(id="MNT-903", machineId="NALCO-SP-204", machineName="Smelter Potline Feed Pump", scheduledDate="2026-06-12", technician="Amit Sharma", status="In Progress", priority="Medium"),
                DB_Maintenance(id="MNT-904", machineId="NALCO-BM-101", machineName="Ball Mill Compressor", scheduledDate="2026-06-08", technician="Amit Sharma", status="Completed", priority="Medium"),
                DB_Maintenance(id="MNT-905", machineId="NALCO-AC-405", machineName="Alumina Classifier Fan", scheduledDate="2026-06-05", technician="Sanjay Raut", status="Completed", priority="Low")
            ]
            db.add_all(initial_maintenance)
            
        if db.query(DB_Alert).count() == 0:
            print("Seeding initial alerts...")
            initial_alerts = [
                DB_Alert(id="ALT-001", time="2026-06-12T09:15:00", machineId="NALCO-RK-302", severity="Critical", message="Rotary Kiln Main Drive temperature exceeded safety threshold (112.6°C). High risk of bearing damage.", read=False),
                DB_Alert(id="ALT-002", time="2026-06-12T08:30:00", machineId="NALCO-CH-202", severity="Critical", message="Coal Conveyor Belt Drive tool wear at critical level (91.2%). Drive motor overstrain detected.", read=False),
                DB_Alert(id="ALT-003", time="2026-06-12T05:45:00", machineId="NALCO-SP-204", severity="Warning", message="Smelter Potline Feed Pump shows abnormal torque fluctuation. Suggest inspecting impeller housing.", read=False),
                DB_Alert(id="ALT-004", time="2026-06-11T16:20:00", machineId="NALCO-IA-401", severity="Warning", message="Instrument Air Compressor vibration level elevated. Scheduled review recommended.", read=True),
                DB_Alert(id="ALT-005", time="2026-06-10T11:00:00", machineId="NALCO-TG-501", severity="Info", message="Steam Turbine Generator scheduled maintenance created for 2026-06-15.", read=True)
            ]
            db.add_all(initial_alerts)
            
        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

seed_database()

# Instantiate the Predictive Model manager
model_manager = PredictiveModel("model.pkl")

# ----------------------------------------------------
# Pydantic Schemas for Requests and Responses
# ----------------------------------------------------
class PredictRequest(BaseModel):
    # Allow temperature inputs in either format
    temperature: Optional[float] = None
    temp: Optional[float] = None
    
    pressure: float
    rpm: float
    torque: float
    
    # Allow tool wear inputs in either format
    tool_wear: Optional[float] = None
    toolWear: Optional[float] = None
    
    # Machine reference parameters
    machineId: Optional[str] = None
    machine_id: Optional[str] = None
    
    # Component image reference parameters
    imageUrl: Optional[str] = None
    image_url: Optional[str] = None

    def get_clean_params(self):
        t = self.temperature if self.temperature is not None else self.temp
        if t is None:
            raise HTTPException(status_code=400, detail="Temperature ('temperature' or 'temp') is required.")
        
        tw = self.tool_wear if self.tool_wear is not None else self.toolWear
        if tw is None:
            raise HTTPException(status_code=400, detail="Tool wear ('tool_wear' or 'toolWear') is required.")
            
        mid = self.machine_id if self.machine_id is not None else self.machineId
        img = self.image_url if self.image_url is not None else self.imageUrl
        return t, self.pressure, self.rpm, self.torque, tw, mid, img

class LoginRequest(BaseModel):
    email: str
    password: str

class MachineUpdateFields(BaseModel):
    temp: Optional[float] = None
    pressure: Optional[float] = None
    rpm: Optional[float] = None
    torque: Optional[float] = None
    toolWear: Optional[float] = None
    status: Optional[str] = None

class ScheduleMaintenanceRequest(BaseModel):
    machineId: str
    machineName: str
    scheduledDate: str
    technician: str
    priority: str

class UpdateMaintenanceStatusRequest(BaseModel):
    status: str

class AssignTechnicianRequest(BaseModel):
    technician: str

# ----------------------------------------------------
# CORE BACKEND API ENDPOINTS
# ----------------------------------------------------

@app.get("/health")
def health():
    return {"status": "Backend is running successfully"}

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    ext = os.path.splitext(file.filename)[1]
    filename = f"img_{int(datetime.datetime.utcnow().timestamp())}_{random.randint(1000, 9999)}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save uploaded image: {e}")
        
    return {
        "success": True,
        "imageUrl": f"http://localhost:8000/uploads/{filename}",
        "filename": filename
    }

@app.post("/predict")
def predict(payload: PredictRequest, db: Session = Depends(get_db)):
    t, p, r, tq, tw, mid, img_url = payload.get_clean_params()
    
    # Run the Random Forest inference or simulated fallback
    prediction = model_manager.predict(t, p, r, tq, tw)
    prediction["imageUrl"] = img_url
    
    # Save the log to Database
    log_entry = DB_PredictionLog(
        temperature=t,
        pressure=p,
        rpm=r,
        torque=tq,
        tool_wear=tw,
        status=prediction["status"],
        probability=prediction["probability"],
        fault_type=prediction["faultType"],
        recommendation=prediction["recommendedAction"],
        machine_id=mid,
        image_url=img_url
    )
    db.add(log_entry)
    
    # If a fault is detected, auto-create an alert & update the machine status
    if prediction["status"] == "Fault Detected":
        # Create DB Alert
        alert_id = f"ALT-{int(datetime.datetime.utcnow().timestamp() * 100) % 1000:03d}"
        new_alert = DB_Alert(
            id=alert_id,
            time=datetime.datetime.utcnow().isoformat(),
            machineId=mid or "Unknown Asset",
            severity="Critical",
            message=f"Fault predicted on {mid or 'Machine'}: {prediction['faultType']}. Action: {prediction['recommendedAction']}",
            read=False
        )
        db.add(new_alert)
        
        # Update Machine telemetry values & status
        if mid:
            machine = db.query(DB_Machine).filter(DB_Machine.id == mid).first()
            if machine:
                machine.status = "Fault Detected"
                machine.temp = t
                machine.pressure = p
                machine.rpm = r
                machine.torque = tq
                machine.tool_wear = tw
    
    db.commit()
    return prediction

@app.get("/history")
@app.get("/api/history")
def history(db: Session = Depends(get_db)):
    logs = db.query(DB_PredictionLog).order_by(DB_PredictionLog.timestamp.desc()).all()
    # Format database logs into clean dictionary list
    result = []
    for log in logs:
        result.append({
            "id": log.id,
            "timestamp": log.timestamp.isoformat(),
            "temperature": log.temperature,
            "pressure": log.pressure,
            "rpm": log.rpm,
            "torque": log.torque,
            "tool_wear": log.tool_wear,
            "status": log.status,
            "probability": log.probability,
            "fault_type": log.fault_type,
            "recommendation": log.recommendation,
            "machine_id": log.machine_id,
            "imageUrl": log.image_url
        })
    return result

# ----------------------------------------------------
# FRONTEND API INTEGRATION ENDPOINTS
# ----------------------------------------------------

@app.post("/api/auth/login")
def api_login(payload: LoginRequest):
    if payload.email and len(payload.password) >= 6:
        return {
            "success": True,
            "user": {
                "email": payload.email,
                "name": "NALCO Plant Engineer",
                "role": "Superintendent"
            },
            "token": "live-jwt-token-nalco-101"
        }
    raise HTTPException(status_code=400, detail="Invalid credentials or password too short.")

@app.get("/api/machines")
def api_get_machines(db: Session = Depends(get_db)):
    machines = db.query(DB_Machine).all()
    result = []
    for m in machines:
        result.append({
            "id": m.id,
            "name": m.name,
            "temp": m.temp,
            "pressure": m.pressure,
            "rpm": m.rpm,
            "torque": m.torque,
            "toolWear": m.tool_wear, # map snake_case database field to camelCase frontend key
            "status": m.status,
            "location": m.location
        })
    return result

@app.get("/api/machines/{id}")
def api_get_machine_by_id(id: str, db: Session = Depends(get_db)):
    m = db.query(DB_Machine).filter(DB_Machine.id == id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Machine not found")
    return {
        "id": m.id,
        "name": m.name,
        "temp": m.temp,
        "pressure": m.pressure,
        "rpm": m.rpm,
        "torque": m.torque,
        "toolWear": m.tool_wear,
        "status": m.status,
        "location": m.location
    }

@app.put("/api/machines/{id}")
def api_update_machine(id: str, payload: MachineUpdateFields, db: Session = Depends(get_db)):
    m = db.query(DB_Machine).filter(DB_Machine.id == id).first()
    if not m:
        raise HTTPException(status_code=404, detail="Machine not found")
    
    if payload.temp is not None: m.temp = payload.temp
    if payload.pressure is not None: m.pressure = payload.pressure
    if payload.rpm is not None: m.rpm = payload.rpm
    if payload.torque is not None: m.torque = payload.torque
    if payload.toolWear is not None: m.tool_wear = payload.toolWear
    if payload.status is not None: m.status = payload.status
    
    db.commit()
    return {
        "id": m.id,
        "name": m.name,
        "temp": m.temp,
        "pressure": m.pressure,
        "rpm": m.rpm,
        "torque": m.torque,
        "toolWear": m.tool_wear,
        "status": m.status,
        "location": m.location
    }

@app.post("/api/predict")
def api_predict_alias(payload: PredictRequest, db: Session = Depends(get_db)):
    # Re-route frontend /api/predict requests to standard /predict implementation
    return predict(payload, db)

@app.get("/api/maintenance")
def api_get_maintenance(db: Session = Depends(get_db)):
    items = db.query(DB_Maintenance).all()
    result = []
    for item in items:
        result.append({
            "id": item.id,
            "machineId": item.machineId,
            "machineName": item.machineName,
            "scheduledDate": item.scheduledDate,
            "technician": item.technician,
            "status": item.status,
            "priority": item.priority
        })
    return result

@app.post("/api/maintenance")
def api_schedule_maintenance(payload: ScheduleMaintenanceRequest, db: Session = Depends(get_db)):
    # Generate unique ID
    new_id = f"MNT-{random.randint(100, 999)}"
    
    new_mnt = DB_Maintenance(
        id=new_id,
        machineId=payload.machineId,
        machineName=payload.machineName,
        scheduledDate=payload.scheduledDate,
        technician=payload.technician,
        status="Pending",
        priority=payload.priority
    )
    db.add(new_mnt)
    
    # Update machine status to Maintenance Scheduled
    machine = db.query(DB_Machine).filter(DB_Machine.id == payload.machineId).first()
    if machine:
        machine.status = "Maintenance Scheduled"
        
    db.commit()
    return {
        "id": new_mnt.id,
        "machineId": new_mnt.machineId,
        "machineName": new_mnt.machineName,
        "scheduledDate": new_mnt.scheduledDate,
        "technician": new_mnt.technician,
        "status": new_mnt.status,
        "priority": new_mnt.priority
    }

@app.patch("/api/maintenance/{id}/status")
def api_update_maintenance_status(id: str, payload: UpdateMaintenanceStatusRequest, db: Session = Depends(get_db)):
    mnt = db.query(DB_Maintenance).filter(DB_Maintenance.id == id).first()
    if not mnt:
        raise HTTPException(status_code=404, detail="Maintenance record not found")
        
    mnt.status = payload.status
    
    # If completed, update machine status back to Healthy and reset parameters to normal
    if payload.status == "Completed":
        machine = db.query(DB_Machine).filter(DB_Machine.id == mnt.machineId).first()
        if machine:
            machine.status = "Healthy"
            machine.temp = 75.0
            machine.pressure = 100.0
            machine.rpm = 1500.0
            machine.torque = 400.0
            machine.tool_wear = 10.0
            
    db.commit()
    return {
        "id": mnt.id,
        "machineId": mnt.machineId,
        "machineName": mnt.machineName,
        "scheduledDate": mnt.scheduledDate,
        "technician": mnt.technician,
        "status": mnt.status,
        "priority": mnt.priority
    }

@app.patch("/api/maintenance/{id}/technician")
def api_assign_technician(id: str, payload: AssignTechnicianRequest, db: Session = Depends(get_db)):
    mnt = db.query(DB_Maintenance).filter(DB_Maintenance.id == id).first()
    if not mnt:
        raise HTTPException(status_code=404, detail="Maintenance record not found")
        
    mnt.technician = payload.technician
    db.commit()
    return {
        "id": mnt.id,
        "machineId": mnt.machineId,
        "machineName": mnt.machineName,
        "scheduledDate": mnt.scheduledDate,
        "technician": mnt.technician,
        "status": mnt.status,
        "priority": mnt.priority
    }

@app.get("/api/alerts")
def api_get_alerts(db: Session = Depends(get_db)):
    alerts = db.query(DB_Alert).order_by(DB_Alert.time.desc()).all()
    result = []
    for a in alerts:
        result.append({
            "id": a.id,
            "time": a.time,
            "machineId": a.machineId,
            "severity": a.severity,
            "message": a.message,
            "read": a.read
        })
    return result

@app.patch("/api/alerts/{id}/read")
def api_mark_alert_read(id: str, db: Session = Depends(get_db)):
    alert = db.query(DB_Alert).filter(DB_Alert.id == id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.read = True
    db.commit()
    return {
        "id": alert.id,
        "time": alert.time,
        "machineId": alert.machineId,
        "severity": alert.severity,
        "message": alert.message,
        "read": alert.read
    }

@app.post("/api/alerts/read-all")
def api_mark_all_alerts_read(db: Session = Depends(get_db)):
    alerts = db.query(DB_Alert).filter(DB_Alert.read == False).all()
    for a in alerts:
        a.read = True
    db.commit()
    return {"status": "success", "message": f"Marked {len(alerts)} alerts as read"}
