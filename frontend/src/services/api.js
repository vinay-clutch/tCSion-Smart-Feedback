const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Submit new feedback
 */
export const submitFeedback = async (feedbackData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(feedbackData),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to submit feedback');
    }

    return data;
  } catch (error) {
    console.error('API Error (submitFeedback):', error);
    throw error;
  }
};

/**
 * Fetch all feedback
 */
export const fetchFeedback = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/feedback`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch feedback');
    }

    return data;
  } catch (error) {
    console.error('API Error (fetchFeedback):', error);
    throw error;
  }
};

/**
 * Fetch analytics data
 */
export const fetchAnalytics = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/analytics`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch analytics');
    }

    return data;
  } catch (error) {
    console.error('API Error (fetchAnalytics):', error);
    throw error;
  }
};

/**
 * Health check
 */
export const checkHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('API Error (checkHealth):', error);
    throw error;
  }
};
