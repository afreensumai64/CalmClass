import { useRouter } from 'next/router';
import { FaBrain, FaHome, FaBook, FaChartLine, FaCog, FaSignOutAlt } from 'react-icons/fa';
import { logoutUser, getStoredUser } from '../lib/api';

/**
 * Layout Component
 * Provides consistent navigation and structure for authenticated pages
 */
export default function Layout({ children, title = 'Dashboard' }) {
  const router = useRouter();
  const user = getStoredUser();

  // Navigation items
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: FaHome },
    { name: 'Lesson', path: '/lesson', icon: FaBook },
    { name: 'Journal', path: '/journal', icon: FaChartLine },
    { name: 'Settings', path: '/settings', icon: FaCog },
  ];

  // Handle logout
  const handleLogout = () => {
    logoutUser();
  };

  // Check if nav item is active
  const isActive = (path) => router.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-primary-50 via-white to-calm-50">
      {/* Header / Navigation Bar */}
      <header className="bg-white shadow-soft sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-calm-500 rounded-xl flex items-center justify-center">
                <FaBrain className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-xl font-bold gradient-text">CalmClass</h1>
                <p className="text-xs text-neutral-500">Neurodiversity-Aware Learning</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.path}
                    onClick={() => router.push(item.path)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold transition-all duration-200 ${
                      isActive(item.path)
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    <Icon />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </nav>

            {/* User menu */}
            <div className="flex items-center space-x-4">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-semibold text-neutral-800">{user?.name || 'User'}</p>
                <p className="text-xs text-neutral-500">{user?.email || ''}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold text-red-600 hover:bg-red-50 transition-all duration-200"
                title="Logout"
              >
                <FaSignOutAlt />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden border-t border-neutral-200">
          <div className="flex justify-around py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => router.push(item.path)}
                  className={`flex flex-col items-center space-y-1 px-3 py-2 rounded-xl transition-all duration-200 ${
                    isActive(item.path)
                      ? 'text-primary-600'
                      : 'text-neutral-500'
                  }`}
                >
                  <Icon size={20} />
                  <span className="text-xs font-medium">{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-neutral-800">{title}</h2>
          <div className="h-1 w-20 bg-gradient-to-r from-primary-500 to-calm-500 rounded-full mt-2"></div>
        </div>

        {/* Page Content */}
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-neutral-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-neutral-500">
            Built with ❤️ for inclusive education | CalmClass © 2025
          </p>
        </div>
      </footer>
    </div>
  );
}
