import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ChatWindow from '../components/ChatWindow';
import InputBox from '../components/InputBox';
import ReportSummaryModal from '../components/ReportSummaryModal';
import { ChatMessage, ReportData } from '../types';
import { chatService } from '../services/api';

const ReportAssistantPage: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize the report process when component mounts
  useEffect(() => {
    const initializeReport = async () => {
      setIsLoading(true);
      try {
        const response = await chatService.sendReportMessage('', []);
        
        const aiMessage: ChatMessage = {
          id: Date.now().toString(),
          text: response.reply,
          isUser: false,
          timestamp: new Date(),
        };

        setMessages([aiMessage]);
      } catch (error) {
        console.error('Error initializing report:', error);
        const errorMessage: ChatMessage = {
          id: Date.now().toString(),
          text: 'Sorry, I encountered an error starting the report process. Please try again.',
          isUser: false,
          timestamp: new Date(),
        };
        setMessages([errorMessage]);
      } finally {
        setIsLoading(false);
      }
    };

    initializeReport();
  }, []);

  const handleSendMessage = async (message: string) => {
    if (!message.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: message,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Get message history for context
      const history = messages
        .filter(msg => !msg.isUser)
        .map(msg => msg.text);

      const response = await chatService.sendReportMessage(message, history);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: response.reply,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);

      // Check if report is complete
      if (response.isComplete && response.reportData) {
        setReportData(response.reportData);
        setShowModal(true);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I encountered an error. Please try again.',
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmReport = async (data: ReportData) => {
    setIsSubmitting(true);
    try {
      await chatService.submitReport(data);
      setShowModal(false);
      setShowSuccessPopup(true);
      
      // Hide success popup after 3 seconds
      setTimeout(() => {
        setShowSuccessPopup(false);
        navigate('/');
      }, 3000);
    } catch (error) {
      console.error('Error submitting report:', error);
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        text: 'Sorry, there was an error submitting your report. Please try again.',
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelReport = () => {
    setShowModal(false);
    navigate('/');
  };

  const handleEditReport = () => {
    setShowModal(false);
    // Continue the conversation to allow editing
  };

  return (
    <div className="report-page">
      <div className="report-header">
        <div>
          <h1 className="report-title">Report Assistant</h1>
          <p className="report-subtitle">I'll guide you through the reporting process</p>
        </div>
        <button
          onClick={() => navigate('/')}
          className="report-back-btn"
        >
          Back to Chat
        </button>
      </div>

      <div className="report-main">
        <ChatWindow messages={messages} />
        <div ref={messagesEndRef} />
        <InputBox
          onSendMessage={handleSendMessage}
          disabled={isLoading}
          placeholder={isLoading ? 'AI is thinking...' : 'Type your answer...'}
        />
      </div>

      {reportData && (
        <ReportSummaryModal
          isOpen={showModal}
          reportData={reportData}
          onConfirm={handleConfirmReport}
          onCancel={handleCancelReport}
          onEdit={handleEditReport}
          isSubmitting={isSubmitting}
        />
      )}

      {showSuccessPopup && (
        <div className="success-popup">
          <div className="success-popup-content">
            <div className="success-icon">✅</div>
            <h3>Report Submitted Successfully!</h3>
            <p>Thank you for filling out the report. We appreciate your time.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportAssistantPage; 