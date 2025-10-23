import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { FaPlay, FaPause, FaForward, FaBackward, FaCoffee, FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import { isAuthenticated, getLesson, updateLessonProgress, uploadFrame, submitEmotionData, submitFocusData } from '../lib/api';

/**
 * Lesson Player Page Component
 * Interactive lesson player with adaptive pace control and emotion tracking
 */
export default function LessonPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [lesson, setLesson] = useState(null);
  const [currentSection, setCurrentSection] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [pace, setPace] = useState('normal'); // slow, normal, fast
  const [showBreakSuggestion, setShowBreakSuggestion] = useState(false);
  const [emotion, setEmotion] = useState('neutral');
  const [focusLevel, setFocusLevel] = useState('high');
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef(null);
  const webcamRef = useRef(null);

  // Protect route
  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
    } else {
      fetchLesson();
      startEmotionTracking();
    }
  }, [router]);

  // Fetch lesson data
  const fetchLesson = async () => {
    try {
      // Get lesson ID from query or use default
      const lessonId = router.query.id || '1';
      const lessonData = await getLesson(lessonId);
      
      // If no data from API, use sample lesson
      if (!lessonData) {
        setLesson({
          id: '1',
          title: 'Introduction to Web Development',
          description: 'Learn the fundamentals of HTML, CSS, and JavaScript',
          sections: [
            {
              title: 'What is Web Development?',
              type: 'text',
              content: 'Web development is the process of creating websites and web applications. It involves both frontend (client-side) and backend (server-side) development.',
              duration: 5,
            },
            {
              title: 'HTML Basics',
              type: 'text',
              content: 'HTML (HyperText Markup Language) is the standard markup language for creating web pages. It provides the structure and content of a webpage.',
              duration: 8,
            },
            {
              title: 'CSS Fundamentals',
              type: 'text',
              content: 'CSS (Cascading Style Sheets) is used to style and layout web pages. It controls colors, fonts, spacing, and the overall visual appearance.',
              duration: 10,
            },
          ],
        });
      } else {
        setLesson(lessonData);
      }
    } catch (error) {
      console.error('Error fetching lesson:', error);
    } finally {
      setLoading(false);
    }
  };

  // Start emotion and focus tracking
  const startEmotionTracking = () => {
    // Simulate emotion tracking every 30 seconds
    const interval = setInterval(async () => {
      try {
        // In a real implementation, capture webcam frame and send to backend
        // For now, simulate random emotion and focus
        const emotions = ['happy', 'neutral', 'sad'];
        const focuses = ['high', 'medium', 'low'];
        
        const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
        const randomFocus = focuses[Math.floor(Math.random() * focuses.length)];
        
        setEmotion(randomEmotion);
        setFocusLevel(randomFocus);

        // Submit to backend
        await submitEmotionData({ emotion: randomEmotion, timestamp: new Date() });
        await submitFocusData({ level: randomFocus, timestamp: new Date() });

        // Show break suggestion if focus is low
        if (randomFocus === 'low') {
          setShowBreakSuggestion(true);
        }
      } catch (error) {
        console.error('Error tracking emotion:', error);
      }
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  };

  // Handle section navigation
  const goToSection = (index) => {
    if (index >= 0 && index < lesson.sections.length) {
      setCurrentSection(index);
      setIsPlaying(false);
    }
  };

  // Handle pace change
  const handlePaceChange = (newPace) => {
    setPace(newPace);
    // In a real app, adjust content display speed
  };

  // Handle lesson completion
  const handleComplete = async () => {
    try {
      await updateLessonProgress(lesson.id, {
        completed: true,
        sectionsCompleted: lesson.sections.length,
        timeSpent: 30, // minutes
      });
      router.push('/dashboard');
    } catch (error) {
      console.error('Error completing lesson:', error);
    }
  };

  if (loading) {
    return (
      <Layout title="Lesson Player">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }

  if (!lesson) {
    return (
      <Layout title="Lesson Player">
        <div className="text-center py-12">
          <p className="text-neutral-600">Lesson not found</p>
          <button onClick={() => router.push('/dashboard')} className="btn btn-primary mt-4">
            Back to Dashboard
          </button>
        </div>
      </Layout>
    );
  }

  const currentSectionData = lesson.sections[currentSection];
  const progress = ((currentSection + 1) / lesson.sections.length) * 100;

  return (
    <Layout title={lesson.title}>
      <div className="max-w-5xl mx-auto">
        {/* Top Bar - Lesson Info & Controls */}
        <div className="card mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-neutral-800 mb-1">{lesson.title}</h3>
              <p className="text-sm text-neutral-600">{lesson.description}</p>
              
              {/* Progress bar */}
              <div className="mt-3">
                <div className="flex justify-between text-sm text-neutral-600 mb-1">
                  <span>Progress</span>
                  <span className="font-semibold">{Math.round(progress)}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                </div>
              </div>
            </div>

            {/* Real-time indicators */}
            <div className="flex gap-3">
              <div className="card bg-gradient-to-br from-primary-50 to-calm-50 border-2 border-primary-200">
                <p className="text-xs text-neutral-600 mb-1">Emotion</p>
                <p className={`text-lg font-bold capitalize ${emotion === 'happy' ? 'text-green-600' : emotion === 'neutral' ? 'text-yellow-600' : 'text-red-600'}`}>
                  {emotion}
                </p>
              </div>
              <div className="card bg-gradient-to-br from-primary-50 to-calm-50 border-2 border-primary-200">
                <p className="text-xs text-neutral-600 mb-1">Focus</p>
                <p className={`text-lg font-bold capitalize ${focusLevel === 'high' ? 'text-green-600' : focusLevel === 'medium' ? 'text-yellow-600' : 'text-red-600'}`}>
                  {focusLevel}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Content Viewer */}
          <div className="lg:col-span-3 space-y-6">
            {/* Break Suggestion */}
            {showBreakSuggestion && (
              <div className="card bg-gradient-to-br from-orange-50 to-yellow-50 border-2 border-orange-300 animate-slide-up">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <FaCoffee className="text-orange-600 text-xl mr-2" />
                      <h4 className="font-bold text-neutral-800">Micro-Break Suggested</h4>
                    </div>
                    <p className="text-sm text-neutral-700">
                      Your focus level has decreased. Taking a 5-minute break can help you refocus and retain information better.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowBreakSuggestion(false)}
                    className="text-neutral-500 hover:text-neutral-700 text-xl ml-4"
                  >
                    ×
                  </button>
                </div>
                <div className="flex gap-3 mt-4">
                  <button className="btn btn-calm flex-1">Take a Break</button>
                  <button onClick={() => setShowBreakSuggestion(false)} className="btn btn-secondary flex-1">
                    Continue Learning
                  </button>
                </div>
              </div>
            )}

            {/* Content Display */}
            <div className="card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-neutral-800">
                  Section {currentSection + 1}: {currentSectionData.title}
                </h3>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="btn btn-secondary"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
                </button>
              </div>

              {/* Content based on type */}
              {currentSectionData.type === 'text' && (
                <div className="prose max-w-none">
                  <p className="text-lg leading-relaxed text-neutral-700">
                    {currentSectionData.content}
                  </p>
                </div>
              )}

              {currentSectionData.type === 'video' && (
                <div className="aspect-video bg-neutral-900 rounded-xl overflow-hidden">
                  <video ref={videoRef} className="w-full h-full" controls>
                    <source src={currentSectionData.videoUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              )}

              {/* Estimated time */}
              <div className="mt-6 flex items-center text-sm text-neutral-600">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Estimated time: {currentSectionData.duration} minutes
              </div>
            </div>

            {/* Navigation Controls */}
            <div className="card">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => goToSection(currentSection - 1)}
                  disabled={currentSection === 0}
                  className={`btn flex items-center space-x-2 ${currentSection === 0 ? 'opacity-50 cursor-not-allowed' : 'btn-secondary'}`}
                >
                  <FaBackward />
                  <span>Previous</span>
                </button>

                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="btn btn-calm flex items-center space-x-2"
                >
                  {isPlaying ? <FaPause /> : <FaPlay />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                {currentSection < lesson.sections.length - 1 ? (
                  <button
                    onClick={() => goToSection(currentSection + 1)}
                    className="btn btn-primary flex items-center space-x-2"
                  >
                    <span>Next</span>
                    <FaForward />
                  </button>
                ) : (
                  <button
                    onClick={handleComplete}
                    className="btn btn-primary"
                  >
                    Complete Lesson ✓
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar - Pace Control & Sections */}
          <div className="space-y-6">
            {/* Pace Control */}
            <div className="card">
              <h3 className="subsection-title mb-4">Adaptive Pace</h3>
              
              <div className="space-y-2">
                <button
                  onClick={() => handlePaceChange('slow')}
                  className={`w-full btn ${pace === 'slow' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  🐢 Slow
                </button>
                <button
                  onClick={() => handlePaceChange('normal')}
                  className={`w-full btn ${pace === 'normal' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  🚶 Normal
                </button>
                <button
                  onClick={() => handlePaceChange('fast')}
                  className={`w-full btn ${pace === 'fast' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  🏃 Fast
                </button>
              </div>

              <p className="text-xs text-neutral-600 mt-3">
                Adjust the pace based on your comfort level
              </p>
            </div>

            {/* Sections List */}
            <div className="card">
              <h3 className="subsection-title mb-4">Sections</h3>
              
              <div className="space-y-2">
                {lesson.sections.map((section, index) => (
                  <button
                    key={index}
                    onClick={() => goToSection(index)}
                    className={`w-full text-left p-3 rounded-xl transition-all ${
                      currentSection === index
                        ? 'bg-primary-100 border-2 border-primary-500 text-primary-700'
                        : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">
                        {index + 1}. {section.title}
                      </span>
                      {index < currentSection && (
                        <span className="text-green-600">✓</span>
                      )}
                    </div>
                    <span className="text-xs opacity-75">{section.duration} min</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Settings */}
            <div className="card bg-gradient-to-br from-primary-50 to-calm-50">
              <h3 className="subsection-title mb-3">Need Help?</h3>
              <p className="text-sm text-neutral-700 mb-3">
                Adjust settings for better comfort
              </p>
              <button
                onClick={() => router.push('/settings')}
                className="btn btn-secondary w-full"
              >
                Go to Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
