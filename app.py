"""
结义口号录音管理系统 - 后端服务（内嵌前端 + SQLite）
"""

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, HTMLResponse
import uuid
import sqlite3
import os
from datetime import datetime
from pathlib import Path

app = FastAPI(title="结义口号录音管理系统")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 路径配置 - 自动适配本地和 Docker 环境
# Docker 环境下工作目录是 /app
if os.path.exists("/app/backend"):
    BASE_DIR = Path("/app")
    FRONTEND_DIST = BASE_DIR / "frontend" / "dist"
else:
    BASE_DIR = Path(__file__).resolve().parent.parent
    FRONTEND_DIST = BASE_DIR / "frontend" / "dist"

UPLOAD_DIR = BASE_DIR / "uploads"
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "recordings.db"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)


def get_db():
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS recordings (
            id TEXT PRIMARY KEY,
            game_id TEXT NOT NULL,
            recorder TEXT DEFAULT '',
            slogan TEXT DEFAULT '',
            file_path TEXT NOT NULL,
            file_name TEXT DEFAULT '',
            file_type TEXT DEFAULT 'audio',
            file_size INTEGER DEFAULT 0,
            created_at TEXT NOT NULL
        )
    """)
    conn.commit()
    conn.close()


init_db()


def row_to_dict(row):
    return {
        "id": row["id"],
        "gameId": row["game_id"],
        "recorder": row["recorder"],
        "slogan": row["slogan"],
        "filePath": row["file_path"],
        "fileName": row["file_name"],
        "fileType": row["file_type"],
        "fileSize": row["file_size"],
        "createdAt": row["created_at"],
    }


@app.get("/api/recordings")
def get_recordings(search: str = ""):
    conn = get_db()
    if search.strip():
        keyword = f"%{search.strip()}%"
        rows = conn.execute(
            "SELECT * FROM recordings WHERE game_id LIKE ? OR recorder LIKE ? OR slogan LIKE ? ORDER BY created_at DESC",
            (keyword, keyword, keyword)
        ).fetchall()
    else:
        rows = conn.execute("SELECT * FROM recordings ORDER BY created_at DESC").fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]


@app.get("/api/recordings/{recording_id}")
def get_recording(recording_id: str):
    conn = get_db()
    row = conn.execute("SELECT * FROM recordings WHERE id = ?", (recording_id,)).fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="录音不存在")
    return row_to_dict(row)


@app.post("/api/recordings")
async def create_recording(
    game_id: str = Form(...),
    recorder: str = Form(""),
    slogan: str = Form(""),
    file: UploadFile = File(...)
):
    allowed_audio = {".mp3", ".wav", ".ogg", ".m4a", ".aac", ".wma", ".flac", ".opus", ".amr", ".silk"}
    allowed_video = {".mp4", ".webm", ".avi", ".mov", ".mkv", ".flv"}
    allowed_extensions = allowed_audio | allowed_video

    ext = Path(file.filename).suffix.lower() if file.filename else ""
    if ext not in allowed_extensions:
        raise HTTPException(status_code=400, detail=f"不支持的文件格式: {ext}")

    file_id = str(uuid.uuid4())
    file_name = f"{file_id}{ext}"
    file_path = UPLOAD_DIR / file_name

    content = await file.read()
    file_path.write_bytes(content)

    file_type = "video" if ext in allowed_video else "audio"

    conn = get_db()
    conn.execute(
        "INSERT INTO recordings (id, game_id, recorder, slogan, file_path, file_name, file_type, file_size, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (file_id, game_id.strip(), recorder.strip(), slogan.strip(), f"/uploads/{file_name}", file.filename or file_name, file_type, len(content), datetime.now().isoformat())
    )
    conn.commit()
    conn.close()

    return {
        "id": file_id,
        "gameId": game_id.strip(),
        "recorder": recorder.strip(),
        "slogan": slogan.strip(),
        "filePath": f"/uploads/{file_name}",
        "fileName": file.filename or file_name,
        "fileType": file_type,
        "fileSize": len(content),
        "createdAt": datetime.now().isoformat()
    }


@app.delete("/api/recordings/{recording_id}")
def delete_recording(recording_id: str):
    conn = get_db()
    row = conn.execute("SELECT * FROM recordings WHERE id = ?", (recording_id,)).fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="录音不存在")

    fp = UPLOAD_DIR / Path(row["file_path"]).name
    if fp.exists():
        fp.unlink()

    conn.execute("DELETE FROM recordings WHERE id = ?", (recording_id,))
    conn.commit()
    conn.close()
    return {"message": "删除成功"}


@app.get("/api/stats")
def get_stats():
    conn = get_db()
    total = conn.execute("SELECT COUNT(*) FROM recordings").fetchone()[0]
    audio_count = conn.execute("SELECT COUNT(*) FROM recordings WHERE file_type = 'audio'").fetchone()[0]
    video_count = conn.execute("SELECT COUNT(*) FROM recordings WHERE file_type = 'video'").fetchone()[0]
    conn.close()
    return {"total": total, "audioCount": audio_count, "videoCount": video_count}


# 静态文件
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


@app.get("/")
async def serve_index():
    if FRONTEND_DIST.exists():
        return FileResponse(FRONTEND_DIST / "index.html")
    return HTMLResponse("<h1>Frontend not built.</h1>")


@app.get("/assets/{file_path:path}")
async def serve_assets(file_path: str):
    if FRONTEND_DIST.exists():
        file = FRONTEND_DIST / "assets" / file_path
        if file.exists():
            return FileResponse(file)
    return HTMLResponse("Not found", status_code=404)


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8900))
    uvicorn.run(app, host="0.0.0.0", port=port)
