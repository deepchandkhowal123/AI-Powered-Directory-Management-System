from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import os
import logging
from datetime import datetime

app = FastAPI(
    title="AI Powered Directory Manager",
    description="Uploads files and stores them as Python source code",
    version="1.0.0"
)

# ------------------ MIDDLEWARE ------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------ LOGGING ------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

# ------------------ STORAGE ------------------
PY_UPLOAD_DIR = "uploads_python"
UPLOAD_HISTORY = []  # DB-ready

# ------------------ AI CATEGORY LOGIC ------------------
def detect_category(filename: str):
    name = filename.lower()

    if any(x in name for x in ["image", "img", "photo"]) or name.endswith((".png", ".jpg", ".jpeg", ".gif")):
        return "Images"
    if any(x in name for x in ["report", "notes", "doc"]) or name.endswith((".pdf", ".txt", ".docx")):
        return "Documents"
    if name.endswith((".py", ".js", ".java", ".cpp")):
        return "Code"
    if name.endswith((".mp4", ".mkv")):
        return "Videos"
    return "Others"

# ------------------ HEALTH CHECK ------------------
@app.get("/health")
def health():
    return {
        "status": "OK",
        "service": "AI Directory Manager"
    }

# ------------------ FILE UPLOAD ------------------
@app.post("/upload/")
async def upload_file(file: UploadFile = File(...)):
    os.makedirs(PY_UPLOAD_DIR, exist_ok=True)

    data = await file.read()
    category = detect_category(file.filename)

    safe_name = file.filename.replace(".", "_")
    py_path = os.path.join(PY_UPLOAD_DIR, f"{safe_name}.py")

    byte_list = list(data)

    # SAVE ONLY PYTHON CODE (NO IMAGE / PDF FILE)
    with open(py_path, "w", encoding="utf-8") as f:
        f.write("# Auto-generated Python file from uploaded data\n\n")
        f.write(f"original_filename = '{file.filename}'\n")
        f.write(f"category = '{category}'\n\n")
        f.write("file_bytes = [\n")
        for i in range(0, len(byte_list), 20):
            f.write("    " + ", ".join(map(str, byte_list[i:i+20])) + ",\n")
        f.write("]\n\n")
        f.write("file_bytes = bytes(file_bytes)\n")

    record = {
        "filename": file.filename,
        "category": category,
        "time": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

    UPLOAD_HISTORY.append(record)
    logging.info(f"Uploaded {file.filename} as Python code ({category})")

    return record
