import React, { useState } from 'react';
import { Star, Send } from 'lucide-react';
import { submitFeedback } from '../services/api';
import './FeedbackForm.css';

const FeedbackForm = ({ onSuccess }) => {
  const [formData, setFormData] = useState({ name: '', email: '', category: '', rating: 0, comment: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const categories = ['Product Experience', 'Customer Service', 'Technical Support', 'Feature Request'];

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Required';
    if (!formData.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.email)) newErrors.email = 'Valid email required';
    if (!formData.category) newErrors.category = 'Required';
    if (!formData.rating) newErrors.rating = 'Please leave a rating';
    if (formData.comment.length < 10) newErrors.comment = 'Minimum 10 characters';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    try {
      const response = await submitFeedback(formData);
      if (response.success) {
        setFormData({ name: '', email: '', category: '', rating: 0, comment: '' });
        setErrors({});
        onSuccess(response.data);
      }
    } catch (err) {
      setErrors({ submit: 'Failed to submit feedback. Try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  return (
    <div className="form-wrapper">
      <div className="form-header-box">
        <h2>Submit Feedback</h2>
        <p>Your input helps us improve our products and services.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="input-row">
          <div className="input-group">
            <label>Name <span className="required-asterisk">*</span></label>
            <input
              type="text"
              name="name"
              className={`pro-input ${errors.name ? 'error' : ''}`}
              placeholder="Your full name"
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && <span className="error-msg">{errors.name}</span>}
          </div>

          <div className="input-group">
            <label>Email <span className="required-asterisk">*</span></label>
            <input
              type="email"
              name="email"
              className={`pro-input ${errors.email ? 'error' : ''}`}
              placeholder="you@company.com"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <span className="error-msg">{errors.email}</span>}
          </div>
        </div>

        <div className="input-group">
          <label>Category <span className="required-asterisk">*</span></label>
          <select
            name="category"
            className={`pro-select ${errors.category ? 'error' : ''}`}
            value={formData.category}
            onChange={handleChange}
          >
            <option value="">Select a category</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          {errors.category && <span className="error-msg">{errors.category}</span>}
        </div>

        <div className="input-group">
          <label>Rating <span className="required-asterisk">*</span></label>
          <div className="star-container">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                className={`star-btn ${star <= (hoveredRating || formData.rating) ? 'active' : ''}`}
                onClick={() => { setFormData(prev => ({ ...prev, rating: star })); setErrors(prev => ({...prev, rating: ''})); }}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
              >
                <Star size={24} fill={star <= (hoveredRating || formData.rating) ? 'currentColor' : 'none'} strokeWidth={1.5} />
              </button>
            ))}
          </div>
          {errors.rating && <span className="error-msg">{errors.rating}</span>}
        </div>

        <div className="input-group">
          <label>Comments <span className="required-asterisk">*</span></label>
          <textarea
            name="comment"
            className={`pro-textarea ${errors.comment ? 'error' : ''}`}
            placeholder="Please provide specific details..."
            value={formData.comment}
            onChange={handleChange}
          />
          <div className="textarea-footer">
            {errors.comment ? <span className="error-msg">{errors.comment}</span> : <span></span>}
            <span className="char-count">{formData.comment.length} chars</span>
          </div>
        </div>

        {errors.submit && <div className="error-msg" style={{marginBottom: '1rem'}}>{errors.submit}</div>}

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? <div className="spinner" /> : (
            <>
              Submit
              <Send size={16} />
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default FeedbackForm;
