import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, LayoutDashboard, CheckCircle2, AlertCircle } from 'lucide-react';
import FeedbackForm from './components/FeedbackForm';
import Dashboard from './components/Dashboard';
import { fetchFeedback, fetchAnalytics } from './services/api';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('form');
  const [feedbackData, setFeedbackData] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadDashboardData();
    }
  }, [activeTab]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [feedbackResponse, analyticsResponse] = await Promise.all([
        fetchFeedback(),
        fetchAnalytics()
      ]);

      if (feedbackResponse?.success) setFeedbackData(feedbackResponse.data);
      if (analyticsResponse?.success) setAnalytics(analyticsResponse.data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      showNotification('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmitted = () => {
    showNotification('Feedback submitted successfully!', 'success');
    if (activeTab === 'dashboard') {
      loadDashboardData();
    }
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  return (
    <div className="app-container">
      <nav className="top-nav">
        <div className="nav-content">
          <div className="brand">
            <div className="brand-icon-wrapper">
              <MessageSquare size={20} />
            </div>
            Smart Feedback
          </div>

          <div className="tab-container">
            <button
              className={`tab-btn ${activeTab === 'form' ? 'active' : ''}`}
              onClick={() => setActiveTab('form')}
            >
              <MessageSquare size={16} />
              Submit Feedback
            </button>
            <button
              className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </button>
            
            <motion.div
              className="tab-highlight"
              initial={false}
              animate={{
                x: activeTab === 'form' ? 0 : '100%',
                width: activeTab === 'form' ? '154px' : '118px'
              }}
              transition={{ type: "spring", stiffness: 500, damping: 35 }}
              style={{ originX: 0 }}
            />
          </div>
        </div>
      </nav>

      <main className="main-content">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
          >
            {activeTab === 'form' ? (
              <FeedbackForm onSuccess={handleFeedbackSubmitted} />
            ) : (
              <Dashboard 
                feedbackData={feedbackData}
                analytics={analytics}
                loading={loading}
                onRefresh={loadDashboardData}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="app-footer">
        <p>© 2025 Smart Feedback Collection System</p>
      </footer>

      <AnimatePresence>
        {notification && (
          <motion.div 
            className="notification-container"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
          >
            <div className={`toast ${notification.type}`}>
              {notification.type === 'success' ? (
                <CheckCircle2 color="var(--success)" size={20} />
              ) : (
                <AlertCircle color="var(--danger)" size={20} />
              )}
              {notification.message}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
