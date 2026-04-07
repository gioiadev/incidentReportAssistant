# Backend - LLM Chat & Report Assistant

FastAPI backend for the chat and report assistant application.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python main.py
```

Or with uvicorn directly:
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8765
```

## API Endpoints

### POST /chat
Handle regular chat messages.

**Request:**
```json
{
  "message": "string"
}
```

**Response:**
```json
{
  "reply": "string",
  "showReportPrompt": true|false
}
```

### POST /report-chat
Handle report-specific chat messages.

**Request:**
```json
{
  "message": "string",
  "history": ["string"]
}
```

**Response:**
```json
{
  "reply": "string",
  "isComplete": true|false,
  "reportData": {
    "incident": "string",
    "date": "string",
    "location": "string",
    "details": "string"
  }
}
```

### POST /submit-report
Submit the final report.

**Request:**
```json
{
  "incident": "string",
  "date": "string",
  "location": "string",
  "details": "string"
}
```