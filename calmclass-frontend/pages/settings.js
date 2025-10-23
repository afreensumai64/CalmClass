import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { FaFont, FaPalette, FaFilm, FaBell, FaTachometerAlt, FaHeart } from 'react-icons/fa';
import { isAuthenticated, getSettings, updateSettings } from '../lib/api';

/**
 * Settings Page Component
 * Allows users to customize neurodiversity-friendly features
 */
export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [settings, setSettings] = useState({
    fontType: 'sans',
    colorPalette: 'default',
    animationMode: 'full',
    notificationStyle: 'subtle',
    paceAutoAdjust: true,
    emotionTracking: true,
  });
  const [saveStatus, setSaveStatus] = useState(''); // 'saving', 'success', 'error'

  // Protect route and fetch settings
  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/');
    } else {
      fetchSettings();
    }
  }, [router]);

  // Fetch user settings
  const fetchSettings = async () => {
    setLoading(true);
    try {
      const userSettings = await getSettings();
      if (userSettings) {
        setSettings(userSettings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle setting changes
  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    
    // Apply visual changes immediately
    if (key === 'fontType') {
      document.documentElement.classList.toggle('font-dyslexic', value === 'dyslexic');
      localStorage.setItem('fontPreference', value);
    }
    if (key === 'animationMode') {
      localStorage.setItem('reducedMotion', value === 'reduced');
    }
    if (key === 'colorPalette') {
      localStorage.setItem('colorPalette', value);
    }
  };

  // Handle saving settings
  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      await updateSettings(settings);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 2000); // Reset status after 2s
    } catch (error) {
      console.error('Error saving settings:', error);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  // Reusable toggle card component
  const ToggleCard = ({ icon, title, description, settingKey, options }) => {
    const Icon = icon;
    return (
      <div className="card">
        <div className="flex items-start">
          <div className="icon-container mr-4">
            <Icon className="text-primary-500 text-xl" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg text-neutral-800">{title}</h3>
            <p className="text-sm text-neutral-600 mt-1">{description}</p>
          </div>
          <div className="flex bg-neutral-100 rounded-xl p-1">
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => handleChange(settingKey, option.value)}
                className={`px-3 py-1 rounded-lg text-sm font-semibold transition-all ${
                  settings[settingKey] === option.value
                    ? 'bg-white text-primary-600 shadow-soft'
                    : 'text-neutral-600'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // Reusable switch component
  const Switch = ({ settingKey, isEnabled }) => (
    <button
      onClick={() => handleChange(settingKey, !isEnabled)}
      className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors ${
        isEnabled ? 'bg-primary-500' : 'bg-neutral-300'
      }`}
    >
      <span
        className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
          isEnabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  if (loading) {
    return (
      <Layout title="Settings">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Settings">
      <div className="max-w-4xl mx-auto">
        <p className="text-neutral-600 mb-6">
          Customize your learning environment for optimal comfort and focus.
        </p>

        {/* Settings Grid */}
        <div className="space-y-6">
          {/* Font Type */}
          <ToggleCard
            icon={FaFont}
            title="Font Type"
            description="Choose a font that is comfortable for you to read."
            settingKey="fontType"
            options={[
              { label: 'Standard', value: 'sans' },
              { label: 'Dyslexic-Friendly', value: 'dyslexic' },
            ]}
          />

          {/* Color Palette */}
          <ToggleCard
            icon={FaPalette}
            title="Color Palette"
            description="Select a color scheme that reduces visual stress."
            settingKey="colorPalette"
            options={[
              { label: 'Default', value: 'default' },
              { label: 'High Contrast', value: 'high-contrast' },
            ]}
          />

          {/* Animation Mode */}
          <ToggleCard
            icon={FaFilm}
            title="Animation Mode"
            description="Control animations to minimize distractions."
            settingKey="animationMode"
            options={[
              { label: 'Full', value: 'full' },
              { label: 'Reduced', value: 'reduced' },
            ]}
          />

          {/* Notification Style */}
          <ToggleCard
            icon={FaBell}
            title="Notification Style"
            description="Choose how you receive notifications and reminders."
            settingKey="notificationStyle"
            options={[
              { label: 'Subtle', value: 'subtle' },
              { label: 'Standard', value: 'standard' },
            ]}
          />

          {/* Pace Auto-Adjust */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-start">
                <div className="icon-container mr-4">
                  <FaTachometerAlt className="text-primary-500 text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-neutral-800">Pace Auto-Adjust</h3>
                  <p className="text-sm text-neutral-600 mt-1">
                    Automatically adjust lesson pace based on your focus levels.
                  </p>
                </div>
              </div>
              <Switch settingKey="paceAutoAdjust" isEnabled={settings.paceAutoAdjust} />
            </div>
          </div>

          {/* Emotion Tracking */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div className="flex items-start">
                <div className="icon-container mr-4">
                  <FaHeart className="text-primary-500 text-xl" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-neutral-800">Emotion Tracking</h3>
                  <p className="text-sm text-neutral-600 mt-1">
                    Enable emotion-aware adjustments for a more supportive experience.
                  </p>
                </div>
              </div>
              <Switch settingKey="emotionTracking" isEnabled={settings.emotionTracking} />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8 flex items-center justify-end">
          {saveStatus === 'success' && (
            <span className="text-green-600 mr-4">Settings saved successfully!</span>
          )}
          {saveStatus === 'error' && (
            <span className="text-red-600 mr-4">Failed to save settings.</span>
          )}
          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className={`btn btn-primary ${saveStatus === 'saving' ? 'opacity-50' : ''}`}
          >
            {saveStatus === 'saving' ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </Layout>
  );
}
