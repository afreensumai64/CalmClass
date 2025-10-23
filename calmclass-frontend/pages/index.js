import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { FaBrain, FaHeart, FaEye, FaEyeSlash } from 'react-icons/fa';
import { loginUser, registerUser, isAuthenticated } from '../lib/api';

/**
 * Login/Register Page Component
 * Landing page with authentication forms
 */
export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: 'afreensumai@gmail.com',
    password: 'test_1234',
  });

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated()) {
      router.push('/dashboard');
    }
  }, [router]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError(''); // Clear error on input
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        // Login
        await loginUser(formData.email, formData.password);
        router.push('/dashboard');
      } else {
        // Register
        if (!formData.name) {
          setError('Please enter your name');
          setLoading(false);
          return;
        }
        await registerUser(formData);
        router.push('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'An error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse-soft"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-calm-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-pulse-soft animation-delay-200"></div>
      </div>

      {/* Main content */}
      <div className="relative w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-500 to-calm-500 rounded-3xl mb-4 shadow-soft-lg">
            <FaBrain className="text-white text-4xl" />
          </div>
          <h1 className="text-4xl font-bold gradient-text mb-2">CalmClass</h1>
          <p className="text-neutral-600 text-lg">Neurodiversity-Aware Learning</p>
        </div>

        {/* Auth Card */}
        <div className="card animate-slide-up">
          {/* Toggle between Login/Register */}
          <div className="flex mb-6 bg-neutral-100 rounded-xl p-1">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all duration-200 ${
                isLogin
                  ? 'bg-white text-primary-600 shadow-soft'
                  : 'text-neutral-600 hover:text-neutral-800'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all duration-200 ${
                !isLogin
                  ? 'bg-white text-primary-600 shadow-soft'
                  : 'text-neutral-600 hover:text-neutral-800'
              }`}
            >
              Register
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name field (Register only) */}
            {!isLogin && (
              <div>
                <label htmlFor="name" className="label">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input"
                  placeholder="Enter your full name"
                  required={!isLogin}
                />
              </div>
            )}

            {/* Email field */}
            <div>
              <label htmlFor="email" className="label">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="input"
                placeholder="Enter your email"
                required
              />
            </div>

            {/* Password field */}
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="input pr-12"
                  placeholder="Enter your password"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-700 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full btn btn-calm ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Processing...
                </span>
              ) : (
                <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
              )}
            </button>
          </form>

          {/* Features highlight */}
          <div className="mt-6 pt-6 border-t-2 border-neutral-100">
            <p className="text-sm text-neutral-600 mb-3 font-semibold">What makes CalmClass special:</p>
            <div className="space-y-2">
              <div className="flex items-start text-sm text-neutral-600">
                <FaBrain className="text-primary-500 mt-1 mr-2 flex-shrink-0" />
                <span>Adaptive pacing based on your cognitive comfort</span>
              </div>
              <div className="flex items-start text-sm text-neutral-600">
                <FaHeart className="text-primary-500 mt-1 mr-2 flex-shrink-0" />
                <span>Emotion-aware content adjustments</span>
              </div>
              <div className="flex items-start text-sm text-neutral-600">
                <FaEye className="text-primary-500 mt-1 mr-2 flex-shrink-0" />
                <span>Sensory-friendly, customizable interface</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-sm text-neutral-500 mt-6">
          Built with ❤️ for inclusive education
        </p>
      </div>
    </div>
  );
}
