import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import ItemCard from '../components/ItemCard';
import './BrowseItemsPage.css';

const BrowseItemsPage = () => {
  const { items, loading } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [aiCategoryFilter, setAiCategoryFilter] = useState('all');
  const [conditionFilter, setConditionFilter] = useState('all');

  const filteredItems = items.filter(item => {
    const matchesSearch = (item.title || item.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesAiCategory = aiCategoryFilter === 'all' || item.aiCategory === aiCategoryFilter;
    const matchesCondition = conditionFilter === 'all' || item.condition === conditionFilter;

    return matchesSearch && matchesCategory && matchesAiCategory && matchesCondition;
  });

  return (
    <div className="browse-page">
      <div className="browse-header">
        <h1>Browse Items</h1>
        <p>Discover items shared by our community</p>
      </div>

      <div className="browse-filters">
        <input
          type="text"
          placeholder="Search items..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />

        <div className="filter-group">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Categories</option>
            <option value="Bags & Backpacks">Bags & Backpacks</option>
            <option value="Stationery">Stationery</option>
            <option value="Clothes">Clothes</option>
            <option value="Books">Books</option>
            <option value="Electronics">Electronics</option>
            <option value="Furniture">Furniture</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={aiCategoryFilter}
            onChange={(e) => setAiCategoryFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All AI Categories</option>
            <option value="Reusable">♻️ Reusable</option>
            <option value="Recyclable">🔄 Recyclable</option>
          </select>

          <select
            value={conditionFilter}
            onChange={(e) => setConditionFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Conditions</option>
            <option value="excellent">Excellent</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
          </select>
        </div>
      </div>

      <div className="browse-content">
        {loading ? (
          <div className="no-items">
            <span className="no-items-icon">⏳</span>
            <h2>Loading items...</h2>
            <p>Please wait while we fetch the items</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="no-items">
            <span className="no-items-icon">📦</span>
            <h2>No items found</h2>
            <p>Try adjusting your filters or be the first to add an item!</p>
          </div>
        ) : (
          <div className="items-grid">
            {filteredItems.map(item => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowseItemsPage;
