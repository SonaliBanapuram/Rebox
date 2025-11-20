import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            ♻️ Recycle & Reuse
            <span className="hero-subtitle">Item Sharing Platform</span>
          </h1>
          <p className="hero-description">
            Join our community in making a difference! Share old items like bags, 
            stationery, and clothes for reuse. Together, we can reduce waste and 
            promote sustainable living.
          </p>
          <div className="hero-actions">
            {user ? (
              <>
                <Link to="/browse" className="btn btn-large btn-primary">
                  Browse Items
                </Link>
                <Link to="/add-item" className="btn btn-large btn-secondary">
                  Add Item
                </Link>
              </>
            ) : (
              <>
                <Link to="/signup" className="btn btn-large btn-primary">
                  Get Started
                </Link>
                <Link to="/browse" className="btn btn-large btn-secondary">
                  Browse Items
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="features">
        <h2 className="section-title">Why Choose ReBox?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🌍</div>
            <h3>SDG 12: Responsible Consumption</h3>
            <p>Contribute to sustainable development goals by reducing waste and promoting reuse</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🤖</div>
            <h3>AI-Powered Categorization</h3>
            <p>Our AI automatically categorizes items as "Reusable" or "Recyclable" for better organization</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📸</div>
            <h3>Easy Item Listing</h3>
            <p>Upload photos and describe item condition in just a few clicks</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🤝</div>
            <h3>Community Sharing</h3>
            <p>Connect with others to give items a second life instead of throwing them away</p>
          </div>
        </div>
      </section>

      <section className="categories">
        <h2 className="section-title">What Can You Share?</h2>
        <div className="categories-grid">
          <div className="category-item">
            <span className="category-emoji">🎒</span>
            <span>Bags & Backpacks</span>
          </div>
          <div className="category-item">
            <span className="category-emoji">✏️</span>
            <span>Stationery</span>
          </div>
          <div className="category-item">
            <span className="category-emoji">👕</span>
            <span>Clothes</span>
          </div>
          <div className="category-item">
            <span className="category-emoji">📚</span>
            <span>Books</span>
          </div>
          <div className="category-item">
            <span className="category-emoji">💻</span>
            <span>Electronics</span>
          </div>
          <div className="category-item">
            <span className="category-emoji">🪑</span>
            <span>Furniture</span>
          </div>
        </div>
      </section>

      <section className="stats">
        <div className="stats-container">
          <div className="stat-item">
            <div className="stat-number">♻️</div>
            <div className="stat-label">Reduce Waste</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">🌱</div>
            <div className="stat-label">Sustainable Living</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">🤝</div>
            <div className="stat-label">Community Driven</div>
          </div>
        </div>
      </section>

      <section className="cta">
        <h2>Ready to Make a Difference?</h2>
        <p>Join our community today and start sharing!</p>
        {!user && (
          <Link to="/signup" className="btn btn-large btn-primary">
            Sign Up Now
          </Link>
        )}
      </section>
    </div>
  );
};

export default HomePage;
