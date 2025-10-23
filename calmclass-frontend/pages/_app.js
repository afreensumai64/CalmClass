import '../styles/globals.css';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import { isAuthenticated } from '../lib/api';

/**
 * Custom Next.js App component
 * Wraps all pages and provides global configuration and authentication checks
 */
function CalmClassApp({ Component, pageProps }) {
  const router = useRouter();
  const noAuthRequired = ['/']; // Pages that don't require authentication

  useEffect(() => {
    // Client-side authentication check
    if (!noAuthRequired.includes(router.pathname) && !isAuthenticated()) {
      router.push('/'); // Redirect to login if not authenticated
    }

    // Apply saved font preference on load
    const savedFont = localStorage.getItem('fontPreference');
    if (savedFont === 'dyslexic') {
      document.documentElement.classList.add('font-dyslexic');
    } else {
      document.documentElement.classList.remove('font-dyslexic');
    }

    // Apply reduced motion preference
    const reducedMotion = localStorage.getItem('reducedMotion');
    if (reducedMotion === 'true') {
      document.documentElement.style.setProperty('--animation-duration', '0.01ms');
    } else {
      document.documentElement.style.removeProperty('--animation-duration');
    }

    // Apply color palette preference
    const colorPalette = localStorage.getItem('colorPalette');
    if (colorPalette === 'high-contrast') {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
  }, [router.pathname]); // Re-run effect when route changes

  // If it's a page that doesn't require authentication, render directly
  if (noAuthRequired.includes(router.pathname)) {
    return <Component {...pageProps} />;
  }

  // For authenticated pages, wrap with the Layout component
  return (
    <Layout title={pageProps.title}>
      <Component {...pageProps} />
    </Layout>
  );
}

export default CalmClassApp;
