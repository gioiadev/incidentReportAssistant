# Frontend - LLM Chat & Report Assistant

React frontend for the chat and report assistant application.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

The app will be available at http://localhost:3000

## Features

### Chat Assistant Page (/)
- General-purpose chat interface
- AI responses with mock data
- Non-intrusive report suggestion button
- Smooth navigation to report page

### Report Assistant Page (/report)
- Guided report-filling process
- AI-driven questions based on user responses
- Structured data collection
- Summary modal with confirmation

## Components

- `ChatWindow` - Reusable chat display component
- `InputBox` - Message input with send functionality
- `SuggestionPrompt` - Inline report suggestion button
- `ReportSummaryModal` - Final report confirmation modal

## Technologies Used

- React 18 with TypeScript
- React Router for navigation
- Tailwind CSS for styling
- Axios for API communication

## API Integration

The frontend communicates with the FastAPI backend at `http://localhost:8000`:

- `POST /chat` - Regular chat messages
- `POST /report-chat` - Report-specific messages
- `POST /submit-report` - Submit final report

## Development

The application uses:
- TypeScript for type safety
- Tailwind CSS for styling
- React Router for navigation
- Axios for HTTP requests

All AI logic is currently mocked and can be easily replaced with actual LLM integration.
