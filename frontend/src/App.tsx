import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainPage from './pages/MainPage';
import ChatListPage from './pages/ChatListPage';
import ChatAssistantPage from './pages/ChatAssistantPage';
import ReportAssistantPage from './pages/ReportAssistantPage';
import AIReportAssistant from './pages/AIReportAssistant';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/chats" element={<ChatListPage />} />
          <Route path="/chat/:id" element={<ChatAssistantPage />} />
          <Route path="/report" element={<ReportAssistantPage />} />
          <Route path="/ai-report" element={<AIReportAssistant />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
