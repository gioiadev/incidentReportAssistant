import React from 'react';

interface SuggestionPromptProps {
  onStartReport: () => void;
  className?: string;
}

const SuggestionPrompt: React.FC<SuggestionPromptProps> = ({
  onStartReport,
  className = '',
}) => {
  return (
    <div className={`suggestion-prompt ${className}`}>
      <button
        onClick={onStartReport}
        className="suggestion-btn"
      >
        📝 Would you like to fill out a report?
      </button>
    </div>
  );
};

export default SuggestionPrompt; 