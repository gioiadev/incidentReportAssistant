from fastapi import Body,FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
import io
from backend.LLM import functionCallPrompt
from backend.config import PROMPT, SCHEMA


# OpenAI API-Schlüssel
client = OpenAI()

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Funktion zur Transkription
def whisper_transcribe(filecontent, language="de"):
    try:
        # Audiodatei öffnen
        response = client.audio.transcriptions.create(
                model="whisper-1",
                file=filecontent,
                language=language  # Sprachcode "de" für Deutsch/Schweizerdeutsch
            )

        return response.text

    except Exception as e:
        print(f"Fehler: {e}")

# Funktion zur Strukturisierung
def llm_structurize(textInput, language="de"):
    try:
        res = functionCallPrompt(client,textInput, PROMPT, SCHEMA)
        return res

    except Exception as e:
        print(f"Fehler: {e}")

@app.post("/api/transcribe")
async def api_transcribe(file: UploadFile = File(...)):

    raw_bytes = await file.read()  # UploadFile → bytes
    file_like = io.BytesIO(raw_bytes)
    file_like.name = "audio.wav"  # optional, manche APIs erwarten Dateinamen
    
    result = whisper_transcribe(file_like)
    return {"message": result}

@app.post("/api/structurize")
async def api_structurize(inputText: str = Body(...)):

    result = llm_structurize(inputText)
    return {"message": result}