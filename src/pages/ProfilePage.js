import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, items } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    navigate('/login');
    return null;
  }

  const myItems = items.filter(item => item.postedBy === user.uid);
  const myRequests = items.filter(item => 
    item.requests && item.requests.some(r => r.requesterId === user.uid)
  );

  const totalRequests = myItems.reduce((sum, item) => sum + (item.requests?.length || 0), 0);

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <h1>{user.name}</h1>
            <p>{user.email}</p>
            <p className="member-since">
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="profile-stats">
          <div className="stat-card">
            <div className="stat-number">{myItems.length}</div>
            <div className="stat-label">Items Shared</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{myRequests.length}</div>
            <div className="stat-label">Items Requested</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{totalRequests}</div>
            <div className="stat-label">Requests Received</div>
          </div>
        </div>

        <div className="profile-section">
          <div className="section-header">
            <h2>My Items</h2>
            <button onClick={() => navigate('/add-item')} className="btn-add">
              + Add New Item
            </button>
          </div>
          
          {myItems.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">📦</span>
              <h3>No items yet</h3>
              <p>Start sharing items with the community!</p>
              <button onClick={() => navigate('/add-item')} className="btn-primary">
                Add Your First Item
              </button>
            </div>
          ) : (
            <div className="items-grid">
              {myItems.map(item => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        <div className="profile-section">
          <h2>Items I've Requested</h2>
          
          {myRequests.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🔍</span>
              <h3>No requests yet</h3>
              <p>Browse items and request the ones you need!</p>
              <button onClick={() => navigate('/browse')} className="btn-primary">
                Browse Items
              </button>
            </div>
          ) : (
            <div className="items-grid">
              {myRequests.map(item => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        <div className="profile-impact">
          <h2>Your Environmental Impact</h2>
          <div className="impact-cards">
            <div className="impact-card">
              <span className="impact-icon">♻️</span>
              <h3>Waste Reduced</h3>
              <p>
                By sharing {myItems.length} item{myItems.length !== 1 ? 's' : ''}, 
                you've helped reduce waste and promote reuse!
              </p>
            </div>
            <div className="impact-card">
              <span className="impact-icon">🌍</span>
              <h3>SDG Contribution</h3>
              <p>
                You're contributing to SDG 12: Responsible Consumption and Production
              </p>
            </div>
            <div className="impact-card">
              <span className="impact-icon">🤝</span>
              <h3>Community Impact</h3>
              <p>
                {totalRequests} request{totalRequests !== 1 ? 's' : ''} received - 
                you're making a difference!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
