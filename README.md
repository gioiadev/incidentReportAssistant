# LLM Chat & Report Assistant

A minimal chat-based web application with two main views: a general chat assistant and a guided report-filling flow.

## Features

- **Chat Assistant Page** - General-purpose chat interface with AI responses
- **Report Assistant Page** - Guided report-filling process triggered by specific conditions
- **Non-intrusive UI** - Report suggestions appear without disrupting user flow
- **Structured Data Collection** - AI-guided questions that adapt based on user responses
- **Summary Modal** - Final confirmation with structured report data

## Tech Stack

- **Frontend**: React 18 with TypeScript, Tailwind CSS, React Router
- **Backend**: Python FastAPI
- **AI Logic**: Mocked for now, easily replaceable with actual LLM integration

## Quick Start

### Prerequisites

- Node.js (v16 or higher)
- Python (v3.8 or higher)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Start the FastAPI server:
```bash
python main.py
```

The backend will be available at http://localhost:8765

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will be available at http://localhost:3000

## User Flow

1. **Start Chat** - User begins conversation on the main chat page
2. **AI Detection** - When user mentions report-related keywords, AI suggests report creation
3. **Report Flow** - User clicks suggestion to navigate to guided report assistant
4. **Data Collection** - AI asks structured questions and collects responses
5. **Summary & Confirmation** - Modal shows structured data for user confirmation
6. **Submission** - Report is submitted and user returns to main chat

## API Endpoints

### POST /chat
Handle regular chat messages and determine if report prompt should be shown.

### POST /report-chat
Handle report-specific chat messages with guided question flow.

### POST /submit-report
Submit the final structured report data.


## Project Structure

```
llm-chat-report-app/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── README.md           # Backend documentation
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable React components
│   │   ├── pages/         # Main page components
│   │   ├── services/      # API communication
│   │   └── types.ts       # TypeScript type definitions
│   ├── package.json       # Node.js dependencies
│   └── README.md         # Frontend documentation
└── README.md             # This file
```