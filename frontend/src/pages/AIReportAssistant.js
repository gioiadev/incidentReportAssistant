import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AIReportSummaryModal from '../components/AIReportSummaryModal';
import { azureSpeechService } from '../services/azureSpeech';
import './AIReportAssistant.css';

function AIReportAssistant() {
  const navigate = useNavigate();
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);
  const [azureAvailable, setAzureAvailable] = useState(true);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [structuredData, setStructuredData] = useState(null);
  const [isConversationComplete, setIsConversationComplete] = useState(false);
  const [requiredFields, setRequiredFields] = useState([
    "dateOfIncident", "timeOfIncident", "locationOfIncident", "descriptionOfIncident", 
    "consequencesOfIncident", "recommendationsForPrevention", "injuredPerson", 
    "injuredPersonContact", "witnesses", "witnessesContact"
  ]);
  const chunksRef = useRef([]);
  const conversationRef = useRef(null);

  // Initialize Azure Speech Service on component mount
  useEffect(() => {
    const subscriptionKey = process.env.REACT_APP_SPEECH_KEY || process.env.SPEECH_KEY;
    const region = process.env.REACT_APP_SPEECH_REGION || process.env.SPEECH_REGION;
    
    if (!subscriptionKey || !region) {
      console.warn('Azure Speech credentials not found. Using fallback mode. Please set REACT_APP_SPEECH_KEY and REACT_APP_SPEECH_REGION environment variables for full functionality.');
      setAzureAvailable(false);
    }
    
    azureSpeechService.initializeSpeechConfig(subscriptionKey, region);
    
    // Cleanup on unmount
    return () => {
      azureSpeechService.dispose();
    };
  }, []);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [conversationHistory]);

  const handleBackToMain = () => {
    navigate('/');
  };

  // Azure Text-to-Speech function
  const speakText = async (text) => {
    setIsSpeaking(true);
    console.log('Speaking:', text);
    
    try {
      await azureSpeechService.speakText(text);
      console.log('Finished speaking');
    } catch (error) {
      console.error('Error speaking text:', error);
      // Fallback to mock timing if Azure fails
      await new Promise(resolve => setTimeout(resolve, 3000));
    } finally {
      setIsSpeaking(false);
    }
  };

  // Real speech-to-text transcription using backend API
  const transcribeAudio = async (audioBlob) => {
    setIsTranscribing(true);
    
    try {
      // Create FormData to send the audio file
      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.webm');
      
      // Send to backend transcription API
      const response = await fetch('http://localhost:8765/api/transcribe', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Transcription failed: ${response.statusText}`);
      }
      
      const result = await response.json();
      const transcription = result.message;
      
      console.log('Transcription result:', transcription);
      return transcription;
      
    } catch (error) {
      console.error('Transcription error:', error);
      // Fallback to a generic message if transcription fails
      return "I'm sorry, I couldn't understand what you said. Could you please repeat that?";
    } finally {
      setIsTranscribing(false);
    }
  };

  // Call backend to process conversation and get next action
  const processConversation = async (userInput, history, currentRequiredFields) => {
    try {
      const response = await fetch('http://localhost:8765/api/processConversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userInput: userInput,
          history: history,
          requiredFields: currentRequiredFields
        }),
      });
      
      if (!response.ok) {
        throw new Error(`Process conversation API failed: ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log('Process conversation result:', result);
      return result;
      
    } catch (error) {
      console.error('Process conversation error:', error);
      return {
        action: "continue",
        message: "I'm sorry, there was an error processing your request. Could you please try again?",
        structuredData: null,
        remainingFields: currentRequiredFields
      };
    }
  };

  const handleRecord = async () => {
    if (!recording) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const options = { mimeType: 'audio/webm;codecs=opus' };
        const recorder = new MediaRecorder(stream, options);
        setMediaRecorder(recorder);
        chunksRef.current = [];
        
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };
        
        recorder.onstop = async () => {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          chunksRef.current = [];
          stream.getTracks().forEach(track => track.stop());
          
          // Transcribe the audio using real API
          const transcription = await transcribeAudio(blob);
          
          // Add user message to conversation history
          setConversationHistory(prev => [...prev, { type: 'user', text: transcription }]);
          
          // Wait 2.5 seconds before AI responds
          //await new Promise(resolve => setTimeout(resolve, 2500));
          
          // Process with backend
          await handleBackendProcessing(transcription);
        };
        
        recorder.start();
        setRecording(true);
      }
    } else {
      if (mediaRecorder) {
        mediaRecorder.stop();
        setRecording(false);
      }
    }
  };

  const handleBackendProcessing = async (userInput) => {
    // Prepare history for backend (only user messages)
    const history = conversationHistory.map(msg => msg.text);
    
    console.log('Processing with backend - User input:', userInput);
    console.log('History:', history);
    console.log('Current required fields:', requiredFields);
    
          // Call backend to process conversation
      const result = await processConversation(userInput, history, requiredFields);
      
      console.log('Full result from backend:', result);
      console.log('Result message type:', typeof result.message);
      console.log('Result message value:', result.message);
      
      // Update required fields based on backend response
      if (result.remainingFields) {
        setRequiredFields(result.remainingFields);
        console.log('Updated required fields:', result.remainingFields);
      }
    
            if (result.action === "complete") {
            // All information gathered, show modal with structured data
            console.log('Conversation complete, showing modal...');
            
            // Add the completion message to conversation and speak it
            const aiMessage = typeof result.message === 'string' ? result.message : JSON.stringify(result.message);
            setConversationHistory(prev => [...prev, { type: 'ai', text: aiMessage }]);
            await speakText(aiMessage);
            
            setStructuredData(result.structuredData);
            setShowModal(true);
      setIsConversationComplete(true);
    } else {
      // More information needed, show AI response and continue conversation
      console.log('Continuing conversation:', result.message);
      
      // Ensure the message is a string
      const aiMessage = typeof result.message === 'string' ? result.message : JSON.stringify(result.message);
      
      setConversationHistory(prev => [...prev, { type: 'ai', text: aiMessage }]);
      await speakText(aiMessage);
      // Conversation continues - user can record again
    }
  };

  const handleConfirmReport = async (data) => {
    setIsSubmitting(true);
    try {
      // Simulate API call to save the report
      await new Promise(resolve => setTimeout(resolve, 1000));
      setShowModal(false);
      setShowSuccessPopup(true);
      
      // Hide success popup after 3 seconds and navigate back
      setTimeout(() => {
        setShowSuccessPopup(false);
        navigate('/');
      }, 3000);
    } catch (error) {
      console.error('Error submitting report:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelReport = () => {
    setShowModal(false);
    navigate('/');
  };

  const getButtonText = () => {
    if (isTranscribing) return 'Transcribing...';
    if (isSpeaking) return 'AI is speaking...';
    if (isLoading) return 'Processing...';
    if (recording) return 'Stop Recording';
    if (isConversationComplete) return 'Conversation Complete';
    return 'Record Response';
  };

  return (
    <div className="App">
      <div className="container">
        <div className="header-section">
          <button className="back-button" onClick={handleBackToMain}>
            ← Back to Main
          </button>
          <h1>Incident Report Assistant</h1>
        </div>
        
        <div className="instructions">
          <h3>Do you need to report something?</h3>
          <p>I'll guide you through the process of creating a report <br/> <br/>Not sure how to start? <br/> Just tell me what happened, I'll help you from there.</p>
          
          {!azureAvailable && (
            <div className="azure-warning">
              <p><strong>Note:</strong> Azure Speech Service not configured. Text-to-speech will be simulated.</p>
              <p>To enable voice output, set REACT_APP_SPEECH_KEY and REACT_APP_SPEECH_REGION environment variables.</p>
            </div>
          )}
        </div>
        
        {conversationHistory.length > 0 && (
          <div className="conversation-section">
            <div className="conversation-history" ref={conversationRef}>
              {conversationHistory.map((message, index) => (
                <div key={index} className={`message ${message.type}`}>
                  <div className="message-content">
                    {message.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <button
          className={`record-btn${recording ? ' recording' : ''}${isSpeaking ? ' speaking' : ''}${isLoading ? ' loading' : ''}${isTranscribing ? ' transcribing' : ''}${isConversationComplete ? ' complete' : ''}`}
          onClick={handleRecord}
          disabled={isSpeaking || isLoading || isTranscribing || isConversationComplete}
        >
          {getButtonText()}
        </button>

        {isLoading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Processing your report...</p>
          </div>
        )}
      </div>

      {showModal && (
        <AIReportSummaryModal
          isOpen={showModal}
          reportData={structuredData}
          onConfirm={handleConfirmReport}
          onCancel={handleCancelReport}
          isSubmitting={isSubmitting}
        />
      )}

      {showSuccessPopup && (
        <div className="success-popup">
          <div className="success-popup-content">
            <div className="success-icon">✅</div>
            <h3>Injury Report Submitted Successfully!</h3>
            <p>Thank you for your detailed report. We'll review it and take appropriate action.</p>
          </div>
      </div>
      )}
    </div>
  );
}

export default AIReportAssistant;
