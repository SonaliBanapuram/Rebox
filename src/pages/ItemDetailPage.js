import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserDetails } from '../firebase/authService';
import RequesterModal from '../components/RequesterModal';
import './ItemDetailPage.css';

const ItemDetailPage = () => {
  const { id } = useParams();
  const { items, user, requestItem, deleteItem } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [selectedRequester, setSelectedRequester] = useState(null);
  const [loadingRequester, setLoadingRequester] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const item = items.find(i => i.id === id);

  if (!item) {
    return (
      <div className="item-detail-page">
        <div className="not-found">
          <h2>Item not found</h2>
          <button onClick={() => navigate('/browse')} className="btn-back">
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  const isOwner = user && user.uid === item.postedBy;
  const hasRequested = user && item.requests && item.requests.some(r => r.requesterId === user.uid);

  const handleRequest = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    const result = await requestItem(item.id, '');
    
    if (result.success) {
      setMessage('Request sent successfully!');
    } else {
      setMessage(result.error || 'Failed to request item');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      const result = await deleteItem(item.id);
      
      if (result.success) {
        navigate('/profile');
      } else {
        setMessage(result.error || 'Failed to delete item');
      }
    }
  };

  const getConditionEmoji = (condition) => {
    const emojis = {
      excellent: '⭐',
      good: '👍',
      fair: '✓',
      poor: '⚠️'
    };
    return emojis[condition] || '📦';
  };

  const handleContactRequester = async (requesterId) => {
    setShowModal(true);
    setLoadingRequester(true);
    setSelectedRequester(null);

    try {
      const requesterData = await getUserDetails(requesterId);
      setSelectedRequester(requesterData);
    } catch (error) {
      console.error('Error fetching requester details:', error);
      setSelectedRequester(null);
    } finally {
      setLoadingRequester(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRequester(null);
    setLoadingRequester(false);
  };

  return (
    <div className="item-detail-page">
      <div className="item-detail-container">
        <button onClick={() => navigate(-1)} className="btn-back">
          ← Back
        </button>

        <div className="item-detail-content">
          <div className="item-detail-image">
            {item.image ? (
              <img src={item.image} alt={item.name} />
            ) : (
              <div className="item-detail-placeholder">
                <span>📦</span>
              </div>
            )}
          </div>

          <div className="item-detail-info">
            <div className="item-detail-header">
              <h1>{item.title || item.name}</h1>
              <span className={`ai-badge ${(item.aiCategory || 'Reusable').toLowerCase()}`}>
                {(item.aiCategory || 'Reusable') === 'Reusable' ? '♻️' : '🔄'} {item.aiCategory || 'Reusable'}
              </span>
            </div>

            <div className="item-meta-info">
              <div className="meta-item">
                <span className="meta-label">Category:</span>
                <span className="meta-value">{item.category}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Condition:</span>
                <span className="meta-value">
                  {getConditionEmoji(item.condition)} {item.condition}
                </span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Posted by:</span>
                <span className="meta-value">{item.postedByName || item.userName}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Posted on:</span>
                <span className="meta-value">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="item-description-section">
              <h2>Description</h2>
              <p>{item.description}</p>
            </div>

            {item.aiSuggestion && (
              <div className="ai-analysis">
                <h3>🤖 AI Analysis</h3>
                <p className="ai-suggestion">{item.aiSuggestion}</p>
                {item.aiConfidence && (
                  <p className="ai-confidence">
                    Confidence: {item.aiConfidence}%
                  </p>
                )}
              </div>
            )}

            {message && (
              <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
                {message}
              </div>
            )}

            <div className="item-actions">
              {isOwner ? (
                <>
                  <button onClick={handleDelete} className="btn-delete">
                    Delete Item
                  </button>
                  {item.requests.length > 0 && (
                    <div className="requests-info">
                      <span className="requests-count">
                        {item.requests.length} request{item.requests.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <button
                  onClick={handleRequest}
                  className={`btn-request ${hasRequested ? 'disabled' : ''}`}
                  disabled={hasRequested}
                >
                  {hasRequested ? 'Already Requested' : 'Request This Item'}
                </button>
              )}
            </div>

            {isOwner && item.requests && item.requests.length > 0 && (
              <div className="requests-section">
                <h3>Requests for this item</h3>
                <div className="requests-list">
                  {item.requests.map((request, index) => (
                    <div key={index} className="request-item">
                      <div className="request-info">
                        <span className="request-user">👤 {request.requesterName || request.userName}</span>
                        <span className="request-date">
                          {new Date(request.requestedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <button
                        onClick={() => handleContactRequester(request.requesterId)}
                        className="btn-contact"
                      >
                        Contact Requester
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <RequesterModal
          requester={selectedRequester}
          loading={loadingRequester}
          onClose={closeModal}
          itemDetails={item}
          ownerName={item.postedByName || item.userName || user?.name}
        />
      )}
    </div>
  );
};

export default ItemDetailPage;
