import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ChatListPage.css';

interface ChatItem {
  id: string;
  coworkerName: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  status: 'online' | 'offline' | 'away';
  avatar: string;
}

const ChatListPage: React.FC = () => {
  const navigate = useNavigate();

  // Single chat for Sarah Chen
  const chatList: ChatItem[] = [
    {
      id: '1',
      coworkerName: 'Sarah Chen',
      lastMessage: 'See you tuesday marie! Have great weekend',
      timestamp: 'last week',
      unreadCount: 0,
      status: 'offline',
      avatar: '👩‍💼'
    }
  ];

  const handleChatClick = (chatId: string) => {
    navigate(`/chat/${chatId}`);
  };

  const handleBackToMain = () => {
    navigate('/');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return '#27ae60';
      case 'away':
        return '#f39c12';
      case 'offline':
        return '#95a5a6';
      default:
        return '#95a5a6';
    }
  };

  return (
    <div className="chat-list-page">
      <div className="chat-list-header">
        <button className="back-button" onClick={handleBackToMain}>
          ← Back to Main
        </button>
        <h1 className="chat-list-title">Conversations</h1>
      </div>

      <div className="chat-list-container">
        {chatList.map((chat) => (
          <div
            key={chat.id}
            className="chat-item"
            onClick={() => handleChatClick(chat.id)}
          >
            <div className="chat-avatar">
              <span className="avatar-emoji">{chat.avatar}</span>
              <div 
                className="status-indicator"
                style={{ backgroundColor: getStatusColor(chat.status) }}
              ></div>
            </div>
            
            <div className="chat-content">
              <div className="chat-header">
                <h3 className="coworker-name">{chat.coworkerName}</h3>
                <span className="chat-time">{chat.timestamp}</span>
              </div>
              
              <div className="chat-preview">
                <p className="last-message">{chat.lastMessage}</p>
                {chat.unreadCount > 0 && (
                  <span className="unread-badge">{chat.unreadCount}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChatListPage; 