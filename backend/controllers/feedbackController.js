const db = require('../config/db');
const { analyzeSentiment } = require('../utils/sentiment');

// POST: Submit feedback
exports.submitFeedback = (req, res) => {
  const { name, email, category, rating, comment } = req.body;
  
  if (!name || !email || !category || !rating || !comment) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }
  
  if (rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
  }
  
  const sentimentResult = analyzeSentiment(comment);
  
  const query = `
    INSERT INTO feedback (name, email, category, rating, comment, sentiment, sentiment_score)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  
  db.run(query, [name, email, category, rating, comment, sentimentResult.label, sentimentResult.score], function(err) {
    if (err) {
      console.error('Error inserting feedback:', err);
      return res.status(500).json({ success: false, message: 'Failed to save feedback' });
    }
    
    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        id: this.lastID,
        sentiment: sentimentResult.label,
        sentiment_score: sentimentResult.score
      }
    });
  });
};

// GET: Retrieve all feedback
exports.getAllFeedback = (req, res) => {
  const query = 'SELECT * FROM feedback ORDER BY created_at DESC';
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching feedback:', err);
      return res.status(500).json({ success: false, message: 'Failed to fetch feedback' });
    }
    
    res.json({ success: true, data: rows });
  });
};

// GET: Analytics and statistics
exports.getAnalytics = (req, res) => {
  const queries = {
    sentimentDistribution: 'SELECT sentiment, COUNT(*) as count FROM feedback GROUP BY sentiment',
    categoryDistribution: 'SELECT category, COUNT(*) as count FROM feedback GROUP BY category',
    averageRating: 'SELECT AVG(rating) as avg_rating FROM feedback',
    totalFeedback: 'SELECT COUNT(*) as total FROM feedback',
    recentTrends: `
      SELECT DATE(created_at) as date, sentiment, COUNT(*) as count
      FROM feedback
      WHERE created_at >= date('now', '-30 days')
      GROUP BY DATE(created_at), sentiment
      ORDER BY date ASC
    `,
    ratingDistribution: 'SELECT rating, COUNT(*) as count FROM feedback GROUP BY rating ORDER BY rating ASC'
  };
  
  const analytics = {};
  let completedQueries = 0;
  const totalQueries = Object.keys(queries).length;
  
  Object.entries(queries).forEach(([key, query]) => {
    db.all(query, [], (err, rows) => {
      if (err) {
        console.error(`Error in ${key} query:`, err);
        analytics[key] = [];
      } else {
        analytics[key] = rows;
      }
      
      completedQueries++;
      
      if (completedQueries === totalQueries) {
        res.json({ success: true, data: analytics });
      }
    });
  });
};
