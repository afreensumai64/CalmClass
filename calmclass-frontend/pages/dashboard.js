import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { FaBrain, FaSmile, FaMeh, FaFrown, FaFire, FaBook, FaClock } from 'react-icons/fa';
import { isAuthenticated, getLessons, getAnalyticsReport } from '../lib/api';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

/**
 * Dashboard Page Component
 * Main overview page with focus summary, engagement chart, current lesson, and emotion insights
 */
export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [lessons, setLessons] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [currentEmotion, setCurrentEmotion] = useState('happy');
  const [focusLevel, setFocusLevel] = useState('high');

  // Protect route
  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
    } else {
      fetchData();
    }
  }, [router]);

  // Fetch dashboard data
  const fetchData = async () => {
    try {
      const [lessonsData, analyticsData] = await Promise.all([
        getLessons(),
        getAnalyticsReport(),
      ]);
      setLessons(lessonsData);
      setAnalytics(analyticsData);
      
      // Set current emotion and focus from analytics or use defaults
      if (analyticsData?.currentEmotion) {
        setCurrentEmotion(analyticsData.currentEmotion);
      }
      if (analyticsData?.currentFocus) {
        setFocusLevel(analyticsData.currentFocus);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Emotion icon mapping
  const getEmotionIcon = (emotion) => {
    switch (emotion) {
      case 'happy':
        return <FaSmile className="emotion-happy text-3xl" />;
      case 'neutral':
        return <FaMeh className="emotion-neutral text-3xl" />;
      case 'sad':
        return <FaFrown className="emotion-sad text-3xl" />;
      default:
        return <FaSmile className="emotion-happy text-3xl" />;
    }
  };

  // Engagement chart data
  const engagementChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Engagement Level',
        data: analytics?.weeklyEngagement || [65, 78, 82, 75, 88, 90, 85],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'white',
        titleColor: '#333',
        bodyColor: '#666',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          callback: (value) => value + '%',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  if (loading) {
    return (
      <Layout title="Dashboard">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard">
      {/* Dashboard Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Top Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Focus Summary */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="subsection-title flex items-center">
                <div className="icon-container mr-3">
                  <FaBrain className="text-primary-500 text-xl" />
                </div>
                Today's Focus Summary
              </h3>
              <span className="badge badge-info">
                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Focus Time */}
              <div className="stat-card bg-gradient-to-br from-primary-50 to-calm-50">
                <FaClock className="text-primary-500 text-2xl mb-2" />
                <p className="text-3xl font-bold text-neutral-800">2h 34m</p>
                <p className="text-sm text-neutral-600">Focus Time</p>
              </div>

              {/* Lessons Completed */}
              <div className="stat-card bg-gradient-to-br from-green-50 to-emerald-50">
                <FaBook className="text-green-500 text-2xl mb-2" />
                <p className="text-3xl font-bold text-neutral-800">3</p>
                <p className="text-sm text-neutral-600">Lessons Completed</p>
              </div>

              {/* Current Streak */}
              <div className="stat-card bg-gradient-to-br from-orange-50 to-yellow-50">
                <FaFire className="text-orange-500 text-2xl mb-2" />
                <p className="text-3xl font-bold text-neutral-800">7 Days</p>
                <p className="text-sm text-neutral-600">Current Streak</p>
              </div>
            </div>
          </div>

          {/* Engagement Chart */}
          <div className="card">
            <h3 className="subsection-title mb-4">Weekly Engagement Trend</h3>
            <div className="h-64">
              <Line data={engagementChartData} options={chartOptions} />
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-neutral-600">
              <span>Average: 80%</span>
              <span className="text-green-600 font-semibold">↑ 12% from last week</span>
            </div>
          </div>

          {/* Current Lesson */}
          <div className="card">
            <h3 className="subsection-title mb-4">Continue Learning</h3>
            {lessons.length > 0 ? (
              <div className="border-2 border-primary-100 rounded-xl p-4 hover:border-primary-300 transition-colors cursor-pointer"
                   onClick={() => router.push('/lesson')}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-lg text-neutral-800">{lessons[0].title || 'Introduction to Web Development'}</h4>
                    <p className="text-sm text-neutral-600 mt-1">{lessons[0].description || 'Learn the fundamentals of HTML, CSS, and JavaScript'}</p>
                  </div>
                  <span className="badge badge-success">In Progress</span>
                </div>
                
                {/* Progress bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-sm text-neutral-600 mb-1">
                    <span>Progress</span>
                    <span className="font-semibold">65%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: '65%' }}></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-600">Estimated time: 45 minutes</span>
                  <button className="btn-primary px-4 py-2 text-sm">
                    Resume Lesson →
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-neutral-500">
                <FaBook className="mx-auto text-4xl mb-2 opacity-50" />
                <p>No lessons available yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Emotion Insight */}
          <div className="card">
            <h3 className="subsection-title mb-4">Emotion Insight</h3>
            
            <div className="text-center mb-4">
              <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-primary-100 to-calm-100 rounded-full mb-3">
                {getEmotionIcon(currentEmotion)}
              </div>
              <p className="text-lg font-semibold text-neutral-800 capitalize">{currentEmotion}</p>
              <p className="text-sm text-neutral-600">Current emotional state</p>
            </div>

            <div className="bg-primary-50 rounded-xl p-4 text-sm">
              <p className="text-neutral-700 leading-relaxed">
                {currentEmotion === 'happy' && "You're in a great mood! This is an excellent time for learning."}
                {currentEmotion === 'neutral' && "You're feeling calm and focused. Good conditions for learning."}
                {currentEmotion === 'sad' && "Take it easy. Consider a break or lighter content."}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-neutral-600">Engagement</span>
                <span className={`badge ${focusLevel === 'high' ? 'focus-high' : focusLevel === 'medium' ? 'focus-medium' : 'focus-low'}`}>
                  {focusLevel}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h3 className="subsection-title mb-4">Quick Actions</h3>
            
            <div className="space-y-3">
              <button
                onClick={() => router.push('/lesson')}
                className="w-full btn btn-primary text-left flex items-center justify-between"
              >
                <span>Start New Lesson</span>
                <FaBook />
              </button>
              
              <button
                onClick={() => router.push('/journal')}
                className="w-full btn btn-secondary text-left flex items-center justify-between"
              >
                <span>View Journal</span>
                <span>→</span>
              </button>
              
              <button
                onClick={() => router.push('/settings')}
                className="w-full btn btn-secondary text-left flex items-center justify-between"
              >
                <span>Adjust Settings</span>
                <span>→</span>
              </button>
            </div>
          </div>

          {/* Micro-Break Reminder */}
          <div className="card bg-gradient-to-br from-calm-50 to-primary-50 border-2 border-calm-200">
            <h3 className="subsection-title mb-3">💆‍♂️ Time for a Break?</h3>
            <p className="text-sm text-neutral-700 mb-4">
              You've been learning for 45 minutes. Taking a 5-minute break can improve focus and retention.
            </p>
            <button className="btn btn-calm w-full">
              Start 5-Min Break
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
