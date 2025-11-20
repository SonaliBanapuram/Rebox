import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { analyzeItemImage, basicImageAnalysis } from '../utils/imageAnalyzer';
import './AddItemPage.css';

const AddItemPage = () => {
  const { addItem } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    condition: 'good',
    category: '',
    image: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (1MB limit for Base64 storage in Firestore)
      if (file.size > 1024 * 1024) {
        setError('Image size must be less than 1MB. Please choose a smaller image.');
        setImageFile(null);
        setImagePreview('');
        e.target.value = ''; // Clear the file input
        return;
      }
      
      setError(''); // Clear any previous errors
      setImageFile(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result;
        setImagePreview(base64String);
        setFormData({ ...formData, image: base64String });
        // Don't auto-analyze - wait for user to click button
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!formData.image) {
      setError('Please upload an image first');
      return;
    }

    setAnalyzing(true);
    setAnalysisResult(null);
    setError('');

    try {
      console.log('🚀 Starting enhanced image analysis...');
      
      const result = await analyzeItemImage(
        formData.image,
        formData.title,
        formData.description
      );

      console.log('📊 Analysis result:', result);

      // Check if image was rejected
      if (result.isValid === false) {
        setError(`❌ Invalid Image: ${result.invalidReason || result.error || 'Image does not show a physical item'}`);
        setImageFile(null);
        setImagePreview('');
        setFormData({ ...formData, image: '' });
        setAnalyzing(false);
        return;
      }

      // Valid image - set analysis results
      setAnalysisResult(result);
      
      // Auto-populate category and condition
      if (result.category) {
        const conditionMap = {
          'Excellent': 'excellent',
          'Good': 'good',
          'Fair': 'fair',
          'Poor': 'poor'
        };
        const suggestedCondition = conditionMap[result.condition] || 'good';
        
        setFormData(prev => ({
          ...prev,
          category: result.category,
          condition: suggestedCondition
        }));
      }

      // Suggest title if not provided
      if (result.itemIdentification && !formData.title) {
        const suggestedTitle = result.itemIdentification.split('-')[0].trim().substring(0, 60);
        setFormData(prev => ({
          ...prev,
          title: suggestedTitle
        }));
      }

    } catch (error) {
      console.error('❌ Analysis error:', error);
      setError('⚠️ Analysis failed. You can still proceed with manual input.');
      
      // Use basic fallback
      const fallbackResult = basicImageAnalysis(
        formData.title,
        formData.description,
        formData.category
      );
      setAnalysisResult(fallbackResult.analysis);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.title || !formData.description || !formData.category) {
      setError('Please fill in all required fields');
      setLoading(false);
      return;
    }

    const result = await addItem(formData, imageFile);
    
    if (result.success) {
      navigate('/browse');
    } else {
      setError(result.error || 'Failed to add item');
    }
    
    setLoading(false);
  };

  return (
    <div className="add-item-page">
      <div className="add-item-container">
        <h1>Add New Item</h1>
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Item Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Blue Backpack"
              required
            />
          </div>

          <div className="form-group">
            <label>Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the item, its features, and why you're sharing it..."
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label>Condition *</label>
            <select
              name="condition"
              value={formData.condition}
              onChange={handleChange}
              required
            >
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="poor">Poor</option>
            </select>
          </div>

          <div className="form-group">
            <label>Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              <option value="Bags & Backpacks">Bags & Backpacks</option>
              <option value="Stationery">Stationery</option>
              <option value="Clothes">Clothes</option>
              <option value="Books">Books</option>
              <option value="Electronics">Electronics</option>
              <option value="Furniture">Furniture</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Upload Image (Max 1MB)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            <small style={{ color: '#718096', marginTop: '0.5rem', display: 'block' }}>
              Images are stored as Base64. Keep file size under 1MB for best performance.
            </small>
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
                {/* Analyze with AI Button */}
                <button
                  type="button"
                  className="btn-analyze-ai"
                  onClick={analyzeImage}
                  disabled={analyzing}
                >
                  {analyzing ? '🔄 Analyzing...' : '🤖 Analyze with AI'}
                </button>
              </div>
            )}
            
            {/* AI Analysis Section */}
            {analyzing && (
              <div className="ai-analysis-loading">
                <div className="spinner"></div>
                <p>🤖 Analyzing image with AI...</p>
              </div>
            )}
            
            {analysisResult && !analyzing && (
              <div className="ai-analysis-result">
                <div className="analysis-header">
                  <h3>🤖 AI Analysis Results</h3>
                  {analysisResult.confidence && (
                    <span className={`confidence-badge ${analysisResult.confidence.toLowerCase()}`}>
                      {analysisResult.confidence} Confidence
                    </span>
                  )}
                </div>
                
                {analysisResult.titleMatch && (
                  <div className={`analysis-section title-match ${analysisResult.titleMatch.matches ? 'match' : 'mismatch'}`}>
                    <strong>📋 Title Match Check:</strong>
                    <p>
                      {analysisResult.titleMatch.matches ? '✅' : '❌'} 
                      {analysisResult.titleMatch.explanation}
                    </p>
                  </div>
                )}
                
                <div className="analysis-section">
                  <strong>🔍 Item Identification:</strong>
                  <p>{analysisResult.itemIdentification || analysisResult.identification}</p>
                </div>
                
                {analysisResult.condition && (
                  <div className="analysis-section">
                    <strong>📊 Condition Assessment:</strong>
                    <p>
                      <span className={`condition-badge ${analysisResult.condition.toLowerCase()}`}>
                        {analysisResult.condition}
                      </span>
                    </p>
                    {analysisResult.conditionDetails && (
                      <p className="condition-details">{analysisResult.conditionDetails}</p>
                    )}
                  </div>
                )}
                
                {analysisResult.materials && (
                  <div className="analysis-section">
                    <strong>🧵 Materials Detected:</strong>
                    <div className="materials-tags">
                      {analysisResult.materials.map((material, idx) => (
                        <span key={idx} className="material-tag">{material}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {analysisResult.keyFeatures && (
                  <div className="analysis-section">
                    <strong>⭐ Key Features:</strong>
                    <ul>
                      {analysisResult.keyFeatures.map((feature, idx) => (
                        <li key={idx}>{feature}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {analysisResult.reusability && (
                  <div className="analysis-section">
                    <strong>♻️ Reusability:</strong>
                    {analysisResult.reusability.potential && (
                      <span className={`potential-badge ${analysisResult.reusability.potential.toLowerCase()}`}>
                        {analysisResult.reusability.potential} Potential
                      </span>
                    )}
                    {analysisResult.reusability.uses && (
                      <ul>
                        {analysisResult.reusability.uses.map((use, idx) => (
                          <li key={idx}>{use}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
                
                {analysisResult.environmentalImpact && (
                  <div className="analysis-section environmental-impact">
                    <strong>🌍 Environmental Impact:</strong>
                    <p>
                      <span className={`impact-badge ${analysisResult.environmentalImpact.level?.toLowerCase() || analysisResult.environmentalImpact.toLowerCase()}`}>
                        {analysisResult.environmentalImpact.level || analysisResult.environmentalImpact}
                      </span>
                    </p>
                    {analysisResult.environmentalImpact.co2SavedKg && (
                      <p className="impact-stat">
                        💨 Saves approx. <strong>{analysisResult.environmentalImpact.co2SavedKg}kg CO₂</strong>
                      </p>
                    )}
                    {analysisResult.environmentalImpact.reasoning && (
                      <p className="impact-reasoning">{analysisResult.environmentalImpact.reasoning}</p>
                    )}
                  </div>
                )}
                
                {analysisResult.suggestions && analysisResult.suggestions.length > 0 && (
                  <div className="analysis-section suggestions">
                    <strong>💡 Smart Suggestions:</strong>
                    <ul>
                      {analysisResult.suggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {analysisResult.warnings && analysisResult.warnings.length > 0 && (
                  <div className="analysis-section warnings">
                    <strong>⚠️ Important Notes:</strong>
                    <ul>
                      {analysisResult.warnings.map((warning, idx) => (
                        <li key={idx}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {(analysisResult.category || analysisResult.recommendedCategory) && (
                  <div className="analysis-section">
                    <strong>📁 AI Suggested Category:</strong>
                    <p className="suggested-category">
                      {analysisResult.category || analysisResult.recommendedCategory}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Image URL (optional if file uploaded)</label>
            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Adding Item...' : 'Add Item'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddItemPage;