import React, { useState } from 'react';
import { ReportData } from '../types';

interface ReportSummaryModalProps {
  isOpen: boolean;
  reportData: ReportData;
  onConfirm: (data: ReportData) => void;
  onCancel: () => void;
  onEdit: () => void;
  isSubmitting?: boolean;
}

const ReportSummaryModal: React.FC<ReportSummaryModalProps> = ({
  isOpen,
  reportData,
  onConfirm,
  onCancel,
  onEdit,
  isSubmitting = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedData, setEditedData] = useState<ReportData>(reportData);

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

  return (
    <div className="report-modal-overlay">
      <div className="report-modal report-modal-large">
        <h2 className="report-modal-title">Report Summary</h2>
        <div className="report-modal-content">
          <div>
            <label className="report-modal-label">Incident Type:</label>
            {isEditing ? (
              <input
                type="text"
                value={editedData.incident}
                onChange={(e) => setEditedData({...editedData, incident: e.target.value})}
                className="report-modal-input"
              />
            ) : (
              <p className="report-modal-value">{reportData.incident}</p>
            )}
          </div>
          <div>
            <label className="report-modal-label">Date & Time:</label>
            {isEditing ? (
              <input
                type="text"
                value={editedData.date}
                onChange={(e) => setEditedData({...editedData, date: e.target.value})}
                className="report-modal-input"
              />
            ) : (
              <p className="report-modal-value">{reportData.date}</p>
            )}
          </div>
          <div>
            <label className="report-modal-label">Location:</label>
            {isEditing ? (
              <input
                type="text"
                value={editedData.location}
                onChange={(e) => setEditedData({...editedData, location: e.target.value})}
                className="report-modal-input"
              />
            ) : (
              <p className="report-modal-value">{reportData.location}</p>
            )}
          </div>
          <div>
            <label className="report-modal-label">Details:</label>
            {isEditing ? (
              <textarea
                value={editedData.details}
                onChange={(e) => setEditedData({...editedData, details: e.target.value})}
                className="report-modal-textarea"
                rows={4}
              />
            ) : (
              <p className="report-modal-value">{reportData.details}</p>
            )}
          </div>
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

export default ReportSummaryModal; 