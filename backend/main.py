from fastapi import FastAPI, HTTPException, Body, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
from datetime import datetime
import io
from openai import OpenAI
from LLM import functionCallPrompt, chatCheckAPICall, chatCall
from config import PROMPT, SCHEMA

app = FastAPI(title="LLM Chat & Report Assistant", version="1.0.0")

# OpenAI API client
import os
api_key = os.getenv('OPENAI_API_KEY')
print(f"OpenAI API Key set: {'Yes' if api_key else 'No'}")
client = OpenAI()
print("OpenAI client initialized")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class ChatMessage(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str
    showReportPrompt: bool

class ReportChatMessage(BaseModel):
    message: str
    history: List[str]

class ReportChatResponse(BaseModel):
    reply: str
    isComplete: bool
    reportData: Optional[Dict[str, Any]] = None

class ReportSubmission(BaseModel):
    incident: str
    date: str
    location: str
    details: str

# Mock AI logic - to be replaced with actual LLM integration
class MockAI:
    def __init__(self):
        self.report_questions = [
            "What type of incident would you like to report?",
            "When did this incident occur? (Please provide date and time)",
            "Where did this incident take place?",
            "Can you provide more details about what happened?"
        ]
        self.current_question_index = 0
        self.report_data = {}
    
    def process_chat_message(self, message: str) -> ChatResponse:
        """Process regular chat messages and determine if report prompt should be shown"""
        message_lower = message.lower()
        
        # Mock logic: show report prompt if message contains certain keywords
        show_prompt = any(keyword in message_lower for keyword in [
            "report", "incident", "problem", "issue", "complaint", "accident"
        ])
        
        # Mock response
        if show_prompt:
            reply = "I understand you might want to report something. I can help you with that."
        else:
            reply = f"You said: '{message}'. This is a mock response. In the real implementation, this would be processed by an LLM."
        
        return ChatResponse(reply=reply, showReportPrompt=show_prompt)
    
    def process_report_chat(self, message: str, history: List[str]) -> ReportChatResponse:
        """Process report-specific chat messages"""
        if not history:
            # Start the report process
            self.current_question_index = 0
            self.report_data = {}
            return ReportChatResponse(
                reply=self.report_questions[0],
                isComplete=False,
                reportData=None
            )
        
        # Store the answer to the current question
        if self.current_question_index < len(self.report_questions):
            question = self.report_questions[self.current_question_index]
            if "type of incident" in question.lower():
                self.report_data["incident"] = message
            elif "when did this incident occur" in question.lower():
                self.report_data["date"] = message
            elif "where did this incident take place" in question.lower():
                self.report_data["location"] = message
            elif "more details" in question.lower():
                self.report_data["details"] = message
            
            self.current_question_index += 1
        
        # Check if we have all the information
        if self.current_question_index >= len(self.report_questions):
            # Complete the report
            return ReportChatResponse(
                reply="Thank you for providing all the information. Here's what I've gathered:",
                isComplete=True,
                reportData=self.report_data
            )
        else:
            # Ask the next question
            return ReportChatResponse(
                reply=self.report_questions[self.current_question_index],
                isComplete=False,
                reportData=None
            )

# Initialize mock AI
mock_ai = MockAI()

@app.get("/")
async def root():
    return {"message": "LLM Chat & Report Assistant API"}

@app.post("/chat", response_model=ChatResponse)
async def chat(message: ChatMessage):
    """Handle regular chat messages"""
    try:
        response = mock_ai.process_chat_message(message.message)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/report-chat", response_model=ReportChatResponse)
async def report_chat(message: ReportChatMessage):
    """Handle report-specific chat messages"""
    try:
        response = mock_ai.process_report_chat(message.message, message.history)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/submit-report")
async def submit_report(report: ReportSubmission):
    """Submit the final report"""
    try:
        # In a real application, this would save to a database
        # For now, we'll just log it and return success
        report_dict = report.dict()
        report_dict["submitted_at"] = datetime.now().isoformat()
        
        # Log the report (in production, save to database)
        print(f"Report submitted: {json.dumps(report_dict, indent=2)}")
        
        return {
            "message": "Report submitted successfully",
            "report_id": f"REP_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "data": report_dict
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# AI Report functionality
def whisper_transcribe(filecontent, language="en"):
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
        raise HTTPException(status_code=500, detail=f"Transcription error: {str(e)}")

# Funktion zur Strukturisierung
def llm_structurize(textInput, language="de"):
    try:
        print(f"Calling structurize function with input: {textInput}")
        res = functionCallPrompt(client, textInput, PROMPT, SCHEMA)
        print(f"Structurize function returned: {res}")
        return res

    except Exception as e:
        print(f"Error in llm_structurize: {e}")
        # Return a fallback response instead of raising an exception
        return {
            "dateOfIncident": "Unknown",
            "timeOfIncident": "Unknown", 
            "locationOfIncident": "Unknown",
            "descriptionOfIncident": textInput,
            "consequencesOfIncident": "Unknown",
            "recommendationsForPrevention": "Unknown",
            "injuredPerson": "Unknown",
            "injuredPersonContact": "Unknown",
            "witnesses": "Unknown",
            "witnessesContact": "Unknown"
        }

# Funktion zum Informationserhalt
def llm_chat(textInput, history=None, requiredFields=None):
    try:
        # Kombiniere History mit aktuellem Input
        full_input = textInput
        usersInput = textInput
        if history and len(history) > 0:
            full_input = "\n".join(history) + "\n\nCurrent input: " + textInput
            usersInput = "\n".join(history[::2]) + "\n\nCurrent input: " + textInput
        
        print(f"Calling chatCheckAPICall with input: {usersInput}")
        print(f"Required fields: {requiredFields}")
        print(f"OpenAI client: {client}")
        print(f"API key available: {bool(client.api_key)}")
        
        # First, check which fields are covered in the current input
        fieldCheck = chatCheckAPICall(client, full_input)
        print(f"Field check returned: {fieldCheck}")
        
        # Remove covered fields from requiredFields
        if requiredFields and fieldCheck:
            for field, isCovered in fieldCheck.items():
                if isCovered and field in requiredFields:
                    requiredFields.remove(field)
            print(f"Updated required fields: {requiredFields}")
        
        # If we still have required fields, get the next question
        if requiredFields and len(requiredFields) > 0:
            print(f"Getting next question for remaining fields: {requiredFields}")
            res = chatCall(client, full_input, requiredFields, history)
            print(f"ChatCall returned: {res}")
            return {
                "allInformationGathered": False,
                "missingInformation": res,
                "remainingFields": requiredFields
            }
        else:
            # All fields are covered, we can proceed to structurize
            print("All fields covered, ready for structurization")
            return {
                "allInformationGathered": True,
                "missingInformation": "Thank you! I have all the information I need. You can now review and edit the report in the modal if anything is missing or incorrect.",
                "remainingFields": []
            }

    except Exception as e:
        print(f"Error in llm_chat: {e}")
        print(f"Error type: {type(e)}")
        import traceback
        print(f"Full traceback: {traceback.format_exc()}")
        # Return a fallback response instead of raising an exception
        return {
            "allInformationGathered": False,
            "missingInformation": "I'm sorry, there was an error processing your request. Could you please try again?",
            "remainingFields": requiredFields or []
        }

@app.post("/api/transcribe")
async def api_transcribe(file: UploadFile = File(...)):
    """Handle audio transcription"""
    try:
        raw_bytes = await file.read()  # UploadFile → bytes
        file_like = io.BytesIO(raw_bytes)
        file_like.name = "audio.wav"  # optional, manche APIs erwarten Dateinamen
        
        result = whisper_transcribe(file_like)
        return {"message": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/structurize")
async def api_structurize(inputText: str = Body(...)):
    """Handle text structurization"""
    try:
        result = llm_structurize(inputText)
        return {"message": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chatCompletion")
async def api_chat_completion(request: dict = Body(...)):
    """Handle chat completion with history"""
    try:
        inputText = request.get("inputText", "")
        history = request.get("history", [])
        result = llm_chat(inputText, history)
        return {"message": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/processConversation")
async def api_process_conversation(request: dict = Body(...)):
    """Handle complete conversation flow with decision logic"""
    try:
        userInput = request.get("userInput", "")
        history = request.get("history", [])
        requiredFields = request.get("requiredFields", [
            "dateOfIncident", "timeOfIncident", "descriptionOfIncident","locationOfIncident", "injuredPerson", 
            "injuredPersonContact", "consequencesOfIncident", "recommendationsForPrevention", "witnesses", "witnessesContact"
        ])
        
        print(f"Processing conversation - User input: {userInput}")
        print(f"History: {history}")
        print(f"Required fields: {requiredFields}")
        
        # Call AI Chat to check if all information is gathered
        chatResult = llm_chat(userInput, history, requiredFields)
        
        print(f"Chat result: {chatResult}")
        
        if chatResult and chatResult.get("allInformationGathered", False):
            # All information gathered, call structurize with all user inputs
            print("All information gathered, calling structurize...")
            allUserInputs = history + [userInput] if history else [userInput]
            fullText = " ".join(allUserInputs)
            structuredResult = llm_structurize(fullText)
            
            return {
                "action": "complete",
                "message": "Thank you! I have all the information I need. You can now review and edit the report in the modal if anything is missing or incorrect.",
                "structuredData": structuredResult,
                "remainingFields": []
            }
        else:
            # More information needed, return AI response
            missingInfo = chatResult.get('missingInformation', 'Could you please provide more information?') if chatResult else 'Could you please provide more information?'
            remainingFields = chatResult.get('remainingFields', requiredFields)
            print(f"More information needed: {missingInfo}")
            print(f"Remaining fields: {remainingFields}")
            
            return {
                "action": "continue",
                "message": missingInfo,
                "structuredData": None,
                "remainingFields": remainingFields
            }
            
    except Exception as e:
        print(f"Error in processConversation: {e}")
        return {
            "action": "continue",
            "message": "I'm sorry, there was an error processing your request. Could you please try again?",
            "structuredData": None,
            "remainingFields": requiredFields if 'requiredFields' in locals() else []
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8765) 