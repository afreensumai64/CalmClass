import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { FaChartBar, FaSmile, FaDownload, FaCalendarAlt } from 'react-icons/fa';
import { isAuthenticated, getAnalyticsReport } from '../lib/api';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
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
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

/**
 * Focus Journal Page Component
 * Displays analytics on focus vs. time, emotion patterns, and insights
 */
export default function JournalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);
  const [timeRange, setTimeRange] = useState('weekly'); // weekly, monthly

  // Protect route
  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
    } else {
      fetchReport();
    }
  }, [router, timeRange]);

  // Fetch analytics report
  const fetchReport = async () => {
    setLoading(true);
    try {
      const reportData = await getAnalyticsReport({ range: timeRange });
      
      // Use sample data if API returns nothing
      if (!reportData) {
        setReport({
          focusVsTime: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            data: [75, 80, 70, 85, 90, 88, 92],
          },
          emotionPatterns: {
            labels: ['Happy', 'Neutral', 'Sad'],
            data: [60, 30, 10],
          },
          insights: [
            'Your focus is highest on weekends.',
            'You tend to feel happier during morning sessions.',
            'Consider taking more breaks on Wednesdays.',
          ],
          summary: {
            avgFocus: '82%',
            peakTime: 'Saturday, 10 AM',
            dominantEmotion: 'Happy',
          },
        });
      } else {
        setReport(reportData);
      }
    } catch (error) {
      console.error('Error fetching analytics report:', error);
    } finally {
      setLoading(false);
    }
  };

  // Chart options
  const commonChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => value + '%',
        },
      },
    },
  };

  // Focus vs. Time chart data
  const focusChartData = {
    labels: report?.focusVsTime?.labels || [],
    datasets: [
      {
        label: 'Focus Level',
        data: report?.focusVsTime?.data || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  // Emotion Pattern chart data
  const emotionChartData = {
    labels: report?.emotionPatterns?.labels || [],
    datasets: [
      {
        label: 'Emotion Distribution',
        data: report?.emotionPatterns?.data || [],
        backgroundColor: [
          'rgba(75, 192, 192, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
        borderColor: [
          'rgba(75, 192, 192, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  if (loading) {
    return (
      <Layout title="Focus Journal">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Focus Journal">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        {/* Time Range Selector */}
        <div className="flex bg-neutral-100 rounded-xl p-1">
          <button
            onClick={() => setTimeRange('weekly')}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all duration-200 ${
              timeRange === 'weekly'
                ? 'bg-white text-primary-600 shadow-soft'
                : 'text-neutral-600 hover:text-neutral-800'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setTimeRange('monthly')}
            className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all duration-200 ${
              timeRange === 'monthly'
                ? 'bg-white text-primary-600 shadow-soft'
                : 'text-neutral-600 hover:text-neutral-800'
            }`}
          >
            Monthly
          </button>
        </div>

        {/* Download Report Button */}
        <button className="btn btn-primary flex items-center space-x-2">
          <FaDownload />
          <span>Download Report</span>
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Focus vs. Time Chart */}
          <div className="card">
            <h3 className="subsection-title mb-4">Focus vs. Time</h3>
            <div className="h-80">
              <Line data={focusChartData} options={commonChartOptions} />
            </div>
          </div>

          {/* Emotion Pattern Chart */}
          <div className="card">
            <h3 className="subsection-title mb-4">Emotion Patterns</h3>
            <div className="h-80">
              <Bar data={emotionChartData} options={commonChartOptions} />
            </div>
          </div>
        </div>

        {/* Right Column - Insights & Summary */}
        <div className="space-y-6">
          {/* Insights Box */}
          <div className="card bg-gradient-to-br from-primary-50 to-calm-50">
            <h3 className="subsection-title mb-4">Key Insights</h3>
            <ul className="space-y-3">
              {report?.insights?.map((insight, index) => (
                <li key={index} className="flex items-start text-sm text-neutral-700">
                  <span className="text-primary-500 mr-2 mt-1">✓</span>
                  {insight}
                </li>
              ))}
            </ul>
          </div>

          {/* Summary Stats */}
          <div className="card">
            <h3 className="subsection-title mb-4">Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-neutral-600">Average Focus</span>
                <span className="font-bold text-lg text-green-600">{report?.summary?.avgFocus}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-600">Peak Focus Time</span>
                <span className="font-bold text-lg text-primary-600">{report?.summary?.peakTime}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-600">Dominant Emotion</span>
                <span className="font-bold text-lg text-yellow-600">{report?.summary?.dominantEmotion}</span>
              </div>
            </div>
          </div>

          {/* Calendar View (Placeholder) */}
          <div className="card">
            <h3 className="subsection-title mb-4">Calendar View</h3>
            <div className="text-center py-8 text-neutral-500">
              <FaCalendarAlt className="mx-auto text-4xl mb-2 opacity-50" />
              <p>Calendar view coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
