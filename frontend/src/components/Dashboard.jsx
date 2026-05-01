import React from 'react';
import { 
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, 
  BarElement, ArcElement, Title, Tooltip, Legend, Filler 
} from 'chart.js';
import { Pie, Line, Bar } from 'react-chartjs-2';
import { RefreshCw, Users, Star, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';
import './Dashboard.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

ChartJS.defaults.color = '#64748b';
ChartJS.defaults.font.family = 'Inter, sans-serif';

const Dashboard = ({ feedbackData, analytics, loading, onRefresh }) => {
  if (loading || !analytics) {
    return (
      <div style={{display:'flex', justifyContent:'center', padding:'4rem 0'}}>
        <RefreshCw className="spinner" size={32} color="#2563eb" />
      </div>
    );
  }

  // Common colors
  const colorPositive = '#16a34a';
  const colorNeutral = '#d97706';
  const colorNegative = '#dc2626';
  const colorPrimary = '#2563eb';

  // Sentiment Donut
  const sentimentData = {
    labels: analytics.sentimentDistribution?.map(s => s.sentiment) || [],
    datasets: [{
      data: analytics.sentimentDistribution?.map(s => s.count) || [],
      backgroundColor: [colorPositive, colorNeutral, colorNegative],
      borderWidth: 2,
      borderColor: '#ffffff',
      hoverOffset: 4
    }]
  };

  const pieOptions = {
    cutout: '65%',
    plugins: {
      legend: { position: 'bottom', labels: { padding: 20, usePointStyle: true, pointStyle: 'circle' } },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 12,
        cornerRadius: 6,
        displayColors: false
      }
    }
  };

  // Category Bar
  const categoryData = {
    labels: analytics.categoryDistribution?.map(c => c.category) || [],
    datasets: [{
      label: 'Feedbacks',
      data: analytics.categoryDistribution?.map(c => c.count) || [],
      backgroundColor: colorPrimary,
      borderRadius: 4,
    }]
  };

  const barOptions = {
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: '#e2e8f0' } },
      x: { grid: { display: false } }
    }
  };

  // Trend Line
  const trends = analytics.recentTrends || [];
  const dates = [...new Set(trends.map(t => t.date))].sort();
  const sentimentTypes = ['Positive', 'Neutral', 'Negative'];
  const lineColors = [colorPositive, colorNeutral, colorNegative];

  const trendData = {
    labels: dates.map(d => format(new Date(d), 'MMM dd')),
    datasets: sentimentTypes.map((sentiment, idx) => ({
      label: sentiment,
      data: dates.map(date => {
        const trend = trends.find(t => t.date === date && t.sentiment === sentiment);
        return trend ? trend.count : 0;
      }),
      borderColor: lineColors[idx],
      backgroundColor: (context) => {
        const ctx = context.chart.ctx;
        const gradient = ctx.createLinearGradient(0, 0, 0, 300);
        gradient.addColorStop(0, lineColors[idx] + '33'); // 20% opacity
        gradient.addColorStop(1, 'rgba(255,255,255,0)');
        return gradient;
      },
      fill: true,
      tension: 0.3,
      borderWidth: 2,
      pointRadius: 3,
      pointBackgroundColor: '#ffffff',
      pointBorderColor: lineColors[idx],
      pointBorderWidth: 2
    }))
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top', labels: { usePointStyle: true, pointStyle: 'circle' } } },
    scales: {
      y: { beginAtZero: true, grid: { color: '#e2e8f0' } },
      x: { grid: { display: false } }
    },
    interaction: { mode: 'index', intersect: false }
  };

  const totalFb = analytics.totalFeedback?.[0]?.total || 0;
  const avgRt = analytics.averageRating?.[0]?.avg_rating?.toFixed(1) || 0;
  const posCount = analytics.sentimentDistribution?.find(s => s.sentiment === 'Positive')?.count || 0;
  const posPercent = totalFb ? Math.round((posCount / totalFb) * 100) : 0;

  return (
    <div className="dashboard-wrapper">
      <div className="dash-header">
        <h2>Dashboard Overview</h2>
        <button onClick={onRefresh} className="refresh-btn">
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrapper blue">
            <Users size={24} strokeWidth={2.5} />
          </div>
          <div className="stat-info">
            <h3>Total Feedback</h3>
            <div className="stat-value">{totalFb}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon-wrapper yellow">
            <Star size={24} strokeWidth={2.5} />
          </div>
          <div className="stat-info">
            <h3>Average Rating</h3>
            <div className="stat-value">{avgRt} <span style={{fontSize:'1rem', color:'#64748b'}}>/ 5</span></div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon-wrapper green">
            <TrendingUp size={24} strokeWidth={2.5} />
          </div>
          <div className="stat-info">
            <h3>Positive Sentiment</h3>
            <div className="stat-value">{posPercent}%</div>
          </div>
        </div>
      </div>

      <div className="charts-layout">
        <div className="chart-box">
          <h3>Sentiment Distribution</h3>
          <div className="chart-wrap"><Pie data={sentimentData} options={pieOptions} /></div>
        </div>
        <div className="chart-box">
          <h3>Responses by Category</h3>
          <div className="chart-wrap"><Bar data={categoryData} options={barOptions} /></div>
        </div>
        <div className="chart-box full-width">
          <h3>Feedback Trend (30 Days)</h3>
          <div className="chart-wrap"><Line data={trendData} options={lineOptions} /></div>
        </div>
      </div>

      <div className="recent-table-card">
        <h3>Recent Submissions</h3>
        <div className="table-responsive">
          <table className="pro-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Category</th>
                <th>Rating</th>
                <th>Sentiment</th>
                <th>Comment</th>
              </tr>
            </thead>
            <tbody>
              {feedbackData.slice(0, 8).map(fb => (
                <tr key={fb.id}>
                  <td>{format(new Date(fb.created_at), 'MMM dd, yyyy')}</td>
                  <td style={{fontWeight:500}}>{fb.name}</td>
                  <td>{fb.category}</td>
                  <td className="rating-stars">{'★'.repeat(fb.rating)}{'☆'.repeat(5-fb.rating)}</td>
                  <td>
                    <span className={`badge ${fb.sentiment.toLowerCase()}`}>
                      {fb.sentiment}
                    </span>
                  </td>
                  <td><div className="truncate" title={fb.comment}>{fb.comment}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
