import React, { useState, useEffect } from 'react';
import { generateSmartRequestMessage } from '../utils/smartMessageGenerator';
import './RequesterModal.css';

const RequesterModal = ({ requester, onClose, loading, itemDetails, ownerName }) => {
  const [smartMessage, setSmartMessage] = useState(null);
  const [generatingMessage, setGeneratingMessage] = useState(false);

  useEffect(() => {
    // Generate smart message when modal opens with requester details
    if (requester && itemDetails && !smartMessage) {
      generateMessage();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requester, itemDetails]);

  const generateMessage = async () => {
    setGeneratingMessage(true);
    try {
      const messageData = await generateSmartRequestMessage({
        itemTitle: itemDetails?.title || itemDetails?.name || 'item',
        itemCategory: itemDetails?.category || 'Other',
        itemCondition: itemDetails?.condition || 'good',
        requesterName: requester?.name || 'User',
        ownerName: ownerName || 'Owner'
      });
      setSmartMessage(messageData);
      console.log('✅ Smart message generated:', messageData);
    } catch (error) {
      console.error('❌ Error generating smart message:', error);
    } finally {
      setGeneratingMessage(false);
    }
  };

  if (!requester && !loading) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Requester Details</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {loading ? (
          <div className="modal-body loading">
            <div className="spinner"></div>
            <p>Loading requester details...</p>
          </div>
        ) : requester ? (
          <div className="modal-body">
            <div className="detail-field">
              <label>Name:</label>
              <p>{requester.name || 'Not provided'}</p>
            </div>

            <div className="detail-field">
              <label>Email:</label>
              <p>
                <a href={`mailto:${requester.email}`}>{requester.email}</a>
              </p>
            </div>

            <div className="detail-field">
              <label>Phone:</label>
              <p>
                {requester.phone ? (
                  <a href={`tel:${requester.phone}`}>{requester.phone}</a>
                ) : (
                  <span className="not-provided">Not provided</span>
                )}
              </p>
            </div>

            <div className="detail-field">
              <label>Address:</label>
              <p>
                {requester.address || (
                  <span className="not-provided">Not provided</span>
                )}
              </p>
            </div>

            <div className="modal-actions">
              <button
                className="btn-email"
                onClick={() => {
                  const subject = smartMessage?.subject || 'Regarding your item request on ReBox';
                  const body = smartMessage?.body || `Hi ${requester.name},\n\nThank you for requesting the item on ReBox.\n\nBest regards,\n${ownerName || 'Owner'}`;
                  
                  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(requester.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                  window.open(gmailComposeUrl, '_blank');
                }}
                disabled={generatingMessage}
              >
                {generatingMessage ? '⏳ Generating...' : '📧 Send AI-Generated Email'}
              </button>
              {requester.phone && (
                <button
                  className="btn-call"
                  onClick={() => window.open(`tel:${requester.phone}`)}
                >
                  📞 Call
                </button>
              )}
            </div>

            {/* Smart Message Preview */}
            {smartMessage && !generatingMessage && (
              <div className="smart-message-preview">
                <div className="preview-header">
                  <h4>🤖 AI-Generated Message Preview</h4>
                  {smartMessage.generatedBy && (
                    <span className="generated-by-badge">
                      {smartMessage.generatedBy}
                    </span>
                  )}
                </div>
                <div className="preview-content">
                  <div className="preview-field">
                    <strong>Subject:</strong>
                    <p>{smartMessage.subject}</p>
                  </div>
                  <div className="preview-field">
                    <strong>Message:</strong>
                    <pre className="message-body">{smartMessage.body}</pre>
                  </div>
                  {smartMessage.tone && (
                    <div className="preview-field">
                      <strong>Tone:</strong>
                      <span className="tone-badge">{smartMessage.tone}</span>
                    </div>
                  )}
                </div>
                <p className="preview-note">
                  💡 This message will be pre-filled when you click "Send Email"
                </p>
              </div>
            )}

            {generatingMessage && (
              <div className="generating-message">
                <div className="spinner-small"></div>
                <p>🤖 AI is crafting a personalized message...</p>
              </div>
            )}
          </div>
        ) : (
          <div className="modal-body">
            <p className="error-message">Unable to load requester details</p>
          </div>
        )}

        <div className="modal-footer">
          <button className="btn-close" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default RequesterModal;
