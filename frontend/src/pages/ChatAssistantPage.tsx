import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ChatWindow from '../components/ChatWindow';
import InputBox from '../components/InputBox';
import SuggestionPrompt from '../components/SuggestionPrompt';
import { ChatMessage } from '../types';
import { chatService } from '../services/api';

const ChatAssistantPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Mock coworker data based on chat ID
  const getCoworkerData = (chatId: string) => {
    const coworkers = {
      '1': { name: 'Sarah Chen', status: 'Last online last week' },
      '2': { name: 'Michael Johnson', status: 'Online now' },
      '3': { name: 'Emma Wilson', status: 'Away' },
      '4': { name: 'David Brown', status: 'Last online 2 hours ago' },
      '5': { name: 'Lisa Garcia', status: 'Online now' }
    };
    return coworkers[chatId as keyof typeof coworkers] || { name: 'Unknown Coworker', status: 'Unknown' };
  };

  const coworkerData = getCoworkerData(id || '1');

  const [messages, setMessages] = useState<ChatMessage[]>([
    
    {
      id: '2',
      text: "No worries at all! Was a bit chaotic but we managed 😅",
      isUser: false,
      timestamp: new Date(2025, 6, 4, 17, 13),
    },
    {
      id: '5',
      text: "Yes,I need a nap after today.",
      isUser: true,
      timestamp: new Date(2025, 6, 4, 17, 16),
    },
    {
      id: '6',
      text: "Same. I'm off Monday, but back Tuesday morning – you?",
      isUser: false,
      timestamp: new Date(2025, 6, 4, 17, 17),
    },
    {
      id: '7',
      text: "Working Saturday, then again Tuesday. Catch you then 👋",
      isUser: true,
      timestamp: new Date(2025, 6, 4, 17, 18),
    }
  ]);

  const [showReportPrompt, setShowReportPrompt] = useState(false);

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: message,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);

    // Check for incident detection without AI response
    try {
      console.log('Sending message to backend:', message);
      const response = await chatService.sendMessage(message);
      console.log('Backend response:', response);
      setShowReportPrompt(response.showReportPrompt);
    } catch (error) {
      console.error('Error checking for incidents:', error);
      // Fallback: check for keywords locally if backend is not available
      const messageLower = message.toLowerCase();
      const keywords = ["report", "incident", "problem", "issue", "complaint", "accident"];
      const showPrompt = keywords.some(keyword => messageLower.includes(keyword));
      console.log('Fallback keyword check:', showPrompt);
      setShowReportPrompt(showPrompt);
    }
  };

  const handleStartReport = () => {
    navigate('/ai-report');
  };

  const handleBackToChats = () => {
    navigate('/chats');
  };

  return (
    <div className="chat-page">
      <div className="chat-header">
        <button className="back-button" onClick={handleBackToChats}>
          ← Back to Chats
        </button>
        <div>
          <h1 className="chat-title">{coworkerData.name}</h1>
          <p className="chat-status">{coworkerData.status}</p>
        </div>
      </div>

      <div className="chat-main">
        <ChatWindow messages={messages} />
        
        {showReportPrompt && (
          <SuggestionPrompt onStartReport={handleStartReport} />
        )}
        
        <InputBox
          onSendMessage={handleSendMessage}
          placeholder="Type your message..."
        />
      </div>
    </div>
  );
};

export default ChatAssistantPage; 