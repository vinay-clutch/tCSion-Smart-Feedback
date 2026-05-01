const express = require('express');
const router = express.Router();
const { submitFeedback, getAllFeedback, getAnalytics } = require('../controllers/feedbackController');

router.post('/feedback', submitFeedback);
router.get('/feedback', getAllFeedback);
router.get('/analytics', getAnalytics);

router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

module.exports = router;
