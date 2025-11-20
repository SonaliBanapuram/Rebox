import React from 'react';
import { useNavigate } from 'react-router-dom';
import './ItemCard.css';

const ItemCard = ({ item }) => {
  const navigate = useNavigate();

  const getCategoryBadgeClass = (category) => {
    return category === 'Reusable' ? 'badge-reusable' : 'badge-recyclable';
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

  return (
    <div className="item-card" onClick={() => navigate(`/item/${item.id}`)}>
      <div className="item-image">
        {item.image ? (
          <img src={item.image} alt={item.title || item.name} />
        ) : (
          <div className="item-placeholder">
            <span>📦</span>
          </div>
        )}
        <span className={`category-badge ${getCategoryBadgeClass(item.aiCategory || 'Reusable')}`}>
          {item.aiCategory || 'Reusable'}
        </span>
      </div>
      
      <div className="item-content">
        <h3 className="item-name">{item.title || item.name}</h3>
        <p className="item-description">{item.description}</p>
        
        <div className="item-meta">
          <span className="item-condition">
            {getConditionEmoji(item.condition)} {item.condition}
          </span>
          <span className="item-category">
            {item.category}
          </span>
        </div>
        
        <div className="item-footer">
          <span className="item-user">By {item.postedByName || item.userName}</span>
          {item.requests && item.requests.length > 0 && (
            <span className="item-requests">
              {item.requests.length} request{item.requests.length > 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemCard;
