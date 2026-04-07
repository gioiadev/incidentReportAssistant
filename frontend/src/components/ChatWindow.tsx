import React from 'react';
import { ChatMessage } from '../types';

interface ChatWindowProps {
  messages: ChatMessage[];
  className?: string;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, className = '' }) => {
  return (
    <div className={`chat-window ${className}`}>
      {messages.map((message) => (
        <div
          key={message.id}
          className={`chat-message-row ${message.isUser ? 'chat-message-row-user' : 'chat-message-row-ai'}`}
        >
          <div
            className={`chat-message ${message.isUser ? 'chat-message-user' : 'chat-message-ai'}`}
          >
            <p className="chat-message-text">{message.text}</p>
            <p className="chat-message-time">
              {message.timestamp.toLocaleTimeString()}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatWindow; 