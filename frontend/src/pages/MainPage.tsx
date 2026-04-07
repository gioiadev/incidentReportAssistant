import React from 'react';
import { useNavigate } from 'react-router-dom';
import './MainPage.css';

const MainPage: React.FC = () => {
  const navigate = useNavigate();

  const handleNavigateToChats = () => {
    navigate('/chats');
  };

  const handleNavigateToAIReport = () => {
    navigate('/ai-report');
  };

  return (
    <div className="main-page">
      <div className="main-container">
        <div className="welcome-section">
          <h1 className="welcome-title">Welcome back, Marie</h1>
          <p className="welcome-subtitle">We’ve got your back - connect and report with ease</p>
        </div>

        <div className="navigation-section">
          <div className="nav-card" onClick={handleNavigateToChats}>
            <div className="nav-icon">💬</div>
            <h2 className="nav-title">Chats</h2>
            <p className="nav-description">View and manage ongoing conversations with coworkers</p>
          </div>

          <div className="nav-card" onClick={handleNavigateToAIReport}>
            <div className="nav-icon">🎤</div>
            <h2 className="nav-title"> Report Assistant</h2>
            <p className="nav-description">Seamlessly report hazards, injuries, or issues - guided and structured, without the paperwork.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainPage; 