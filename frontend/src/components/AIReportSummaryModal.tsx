import React, { useState } from 'react';
import { AIReportData } from '../types';

interface AIReportSummaryModalProps {
  isOpen: boolean;
  reportData: AIReportData;
  onConfirm: (data: AIReportData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

const AIReportSummaryModal: React.FC<AIReportSummaryModalProps> = ({
  isOpen,
  reportData,
  onConfirm,
  onCancel,
  isSubmitting = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<AIReportData>(reportData);

  if (!isOpen) return null;

  const handleEdit = () => {
    setIsEditing(true);
    setEditedData(reportData);
  };

  const handleSave = () => {
    setIsEditing(false);
    onConfirm(editedData);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedData(reportData);
  };

  const fieldLabels: Record<string, string> = {
    dateOfIncident: 'Date of Incident',
    timeOfIncident: 'Time of Incident',
    locationOfIncident: 'Location of Incident',
    descriptionOfIncident: 'Description of Incident',
    consequencesOfIncident: 'Consequences of Incident',
    recommendationsForPrevention: 'Recommendations for Prevention',
    injuredPerson: 'Injured Person',
    injuredPersonContact: 'Injured Person Contact',
    witnesses: 'Witnesses',
    witnessesContact: 'Witnesses Contact'
  };

  const renderField = (key: string, value: any) => {
    // Skip if value is an object (like the old nested structure)
    if (typeof value === 'object' && value !== null) {
      return null;
    }

    const label = fieldLabels[key] || key;
    const isTextArea = key === 'descriptionOfIncident' || key === 'consequencesOfIncident' || key === 'recommendationsForPrevention';
    const stringValue = value ? String(value) : '';

    return (
      <div key={key} className="ai-report-field">
        <label className="ai-report-label">{label}:</label>
        {isEditing ? (
          isTextArea ? (
            <textarea
              value={stringValue}
              onChange={(e) => setEditedData({...editedData, [key]: e.target.value})}
              className="ai-report-textarea"
              rows={3}
            />
          ) : (
            <input
              type="text"
              value={stringValue}
              onChange={(e) => setEditedData({...editedData, [key]: e.target.value})}
              className="ai-report-input"
            />
          )
        ) : (
          <span className="ai-report-value">{stringValue || 'Not provided'}</span>
        )}
      </div>
    );
  };

  // Filter out any nested objects and only show flat string/number fields
  const flatData = Object.entries(editedData).filter(([key, value]) => 
    typeof value === 'string' || typeof value === 'number' || value === null || value === undefined
  );

  return (
    <div className="report-modal-overlay">
      <div className="report-modal report-modal-large">
        <h2 className="report-modal-title">Hotel Injury Report Summary</h2>
        <div className="report-modal-content">
          {flatData.length > 0 ? (
            flatData.map(([key, value]) => renderField(key, value))
          ) : (
            <div className="ai-report-error">
              <p>No valid report data found. Please try recording again.</p>
            </div>
          )}
        </div>
        <div className="report-modal-actions">
          {isEditing ? (
            <>
              <button
                onClick={handleCancelEdit}
                disabled={isSubmitting}
                className="report-modal-btn"
              >
                Cancel Edit
              </button>
              <button
                onClick={handleSave}
                disabled={isSubmitting}
                className="report-modal-btn report-modal-btn-primary"
              >
                Save Changes
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleEdit}
                disabled={isSubmitting}
                className="report-modal-btn"
              >
                Edit
              </button>
              <button
                onClick={onCancel}
                disabled={isSubmitting}
                className="report-modal-btn"
              >
                Cancel
              </button>
              <button
                onClick={() => onConfirm(reportData)}
                disabled={isSubmitting}
                className="report-modal-btn report-modal-btn-primary"
              >
                {isSubmitting ? 'Submitting...' : 'Confirm'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIReportSummaryModal; 