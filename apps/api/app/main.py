
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi import UploadFile, File, HTTPException
from app.services.audio_analyzer import extract_audio_features
app = FastAPI(
    title="Melora AI API",
    description="AI-powered music discovery and recommendation backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "message": "Welcome to Melora AI",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Melora AI API"
    }
@app.post("/analyze-audio")
def analyze_audio(file: UploadFile = File(...)):

    allowed_extensions = (".mp3", ".wav")

    if not file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(
            status_code=400,
            detail="Only MP3 and WAV files are supported."
        )

    try:
        file.file.seek(0)

        features = extract_audio_features(file.file)

        return {
            "filename": file.filename,
            "status": "analysis successful",
            "features": features
        }

    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Audio analysis failed: {str(e)}"
        )

    finally:
        file.file.close()