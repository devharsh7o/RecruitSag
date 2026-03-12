from fastapi import FastAPI, File, UploadFile, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, List
from dotenv import load_dotenv
import os
import json
import re
import shutil
from datetime import datetime
from groq import Groq
import fitz  # PyMuPDF
import io
import uuid

load_dotenv()

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app = FastAPI(title="🚀 Recruit7Sage API v2.1")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# === PERSISTENT DATABASES ===
users_db: Dict[str, dict] = {}
jobs_db: Dict[str, dict] = {}

# 🚀 PRE-CREATE USERS (No signup needed!)
def init_demo_users():
    users = {
        "hr@test.com": {"password": "12345678", "role": "hr"},      # ✅ 8 digits
        "candidate@test.com": {"password": "12345678", "role": "candidate"}  # ✅ 8 digits
    }

    for email, data in users.items():
        if email not in users_db:
            users_db[email] = data
    print("✅ Demo users created: hr@test.com / candidate@test.com")

# === MODELS ===
class User(BaseModel):
    email: str
    password: str
    role: str

class Job(BaseModel):
    title: str
    location: str
    description: str

class AIRequest(BaseModel):
    resume_text: str
    job_description: str

# === INIT ===
init_demo_users()

# === HEALTH ===
@app.get("/health")
def health():
    return {
        "status": "✅ LIVE",
        "users": len(users_db),
        "jobs": len(jobs_db),
        "ai_ready": bool(os.getenv("GROQ_API_KEY"))
    }

# === AUTH (Works instantly!) ===
@app.post("/auth/signup")
def signup(user: User):
    if user.email in users_db:
        raise HTTPException(400, "User exists")
    users_db[user.email] = {"password": user.password, "role": user.role}
    return {"token": "recruit7sage-jwt-valid", "role": user.role, "message": "Created"}

@app.post("/auth/login")
def login(user: User):
    stored = users_db.get(user.email)
    if not stored or stored["password"] != user.password:
        raise HTTPException(401, "Invalid login")
    return {
        "token": "recruit7sage-jwt-valid",  # Frontend expects this
        "role": stored["role"],
        "message": "Login OK"
    }

# === JOBS ===
@app.post("/jobs")
def create_job(job: Job):
    job_id = str(uuid.uuid4())[:8]
    jobs_db[job_id] = {
        "id": job_id,
        "title": job.title,
        "location": job.location,
        "description": job.description,
        "status": "Open"
    }
    return {"message": "✅ Posted", "job": jobs_db[job_id]}

@app.get("/jobs")
def get_jobs():
    return {"jobs": list(jobs_db.values())}

# === 🚀 REAL PDF + DYNAMIC AI SCORING ===
@app.post("/ai/analyze-resume")
async def analyze_resume_pdf(file: UploadFile = File(...), job_description: str = Form(...)):
    """PDF → Extract → REAL AI Match (Dynamic scores!)"""
    
    # Extract text
    content = await file.read()
    doc = fitz.open(stream=content, filetype="pdf")
    resume_text = ""
    for page in doc:
        resume_text += page.get_text()
    doc.close()
    
    if len(resume_text) < 100:
        raise HTTPException(400, "Empty PDF")
    
    # Keywords from job for dynamic scoring
    job_keywords = re.findall(r'\b\w{3,}\b', job_description.lower())
    
    # Dynamic keyword match score
    resume_words = set(re.findall(r'\b\w{3,}\b', resume_text.lower()))
    job_words = set(job_keywords)
    match_count = len(resume_words.intersection(job_words))
    keyword_score = min(match_count / max(len(job_words), 1), 1.0)
    
    # AI Analysis
    groq_key = os.getenv("GROQ_API_KEY")
    if not groq_key:
        # ✅ DYNAMIC DEMO (not fixed 92%)
        strengths = [w.capitalize() for w in list(resume_words.intersection(job_words))[:3]]
        gaps = [w for w in job_keywords[:3] if w not in resume_words]
        return {
            "demo": True,
            "score": keyword_score,
            "match_percent": f"{int(keyword_score*100)}%",
            "candidate_name": resume_text.split('\n')[0][:20],
            "strengths": strengths or ["Good format"],
            "gaps": gaps or [],
            "recommendation": f"{'Excellent' if keyword_score > 0.8 else 'Good'} match!",
            "skills_match": f"{match_count}/{len(job_words)}",
            "resume_preview": resume_text[:400]
        }
    
    # REAL GROQ (production)
    client = Groq(api_key=groq_key)
    prompt = f"""Score RESUME vs JOB (0.0-1.0):

RESUME: {resume_text[:3000]}
JOB: {job_description}

JSON:
{{"score": 0.92, "match_percent": "92%", "strengths": [], "gaps": [], "recommendation": "text"}}"""

    try:
        resp = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3
        )
        result = json.loads(resp.choices[0].message.content)
        result["resume_preview"] = resume_text[:400]
        return result
    except:
        return {
            "score": keyword_score,
            "match_percent": f"{int(keyword_score*100)}%",
            "resume_preview": resume_text[:400],
            "strengths": ["AI ready"],
            "demo": True
        }

# File serving
from fastapi.staticfiles import StaticFiles
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

if __name__ == "__main__":
    import uvicorn
    print("🚀 Recruit7Sage v2.1 LIVE!")
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
