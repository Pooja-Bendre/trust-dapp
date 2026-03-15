import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useDarkMode } from './hooks/useDarkMode';
import { ProjectProvider } from './context/ProjectContext';

// Layout
import Navbar from './components/layout/Navbar';
import LiveTicker from './components/layout/LiveTicker';
import Footer from './components/layout/Footer';

// Pages
import Home from './pages/Home';
import Explore from './pages/Explore';
import ProjectDetail from './pages/ProjectDetail';
import LaunchProject from './pages/LaunchProject';
import InvestorDashboard from './pages/InvestorDashboard';
import FounderDashboard from './pages/FounderDashboard';
import Leaderboard from './pages/Leaderboard';
import InvestPage from './pages/InvestPage';
import FounderProfile from './pages/FounderProfile';

// Error Boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-off-white dark:bg-black p-8">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-text-primary mb-2">Something went wrong</h1>
          <p className="text-text-secondary mb-6 text-center max-w-md">
            {this.state.error?.message || 'An unexpected error occurred.'}
          </p>
          <button
            onClick={() => { this.setState({ hasError: false }); window.location.href = '/'; }}
            className="btn-primary"
          >
            Go to Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null;
}

// 404 Page
function NotFound() {
  return (
    <div className="min-h-screen pt-24 pb-20 bg-off-white dark:bg-black">
      <div className="container-custom text-center">
        <div className="text-9xl font-bold text-gold mb-6">404</div>
        <h1 className="heading-lg mb-4">Page Not Found</h1>
        <p className="text-text-secondary mb-8 text-lg">
          Oops! The page you're looking for doesn't exist.
        </p>
        <a
          href="/"
          className="inline-flex items-center justify-center px-8 py-3 bg-gold hover:bg-gold-hover text-white font-semibold rounded-lg transition-all shadow-gold"
        >
          Back to Home
        </a>
      </div>
    </div>
  );
}

function App() {
  const { isDark } = useDarkMode();

  // Apply dark mode class to html element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <Router>
      <ProjectProvider>
      <ErrorBoundary>
      <div className="min-h-screen bg-off-white dark:bg-black text-text-primary transition-colors">
        <ScrollToTop />
        <Navbar />
        
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/launch" element={<LaunchProject />} />
          <Route path="/invest" element={<InvestPage />} />
          <Route path="/dashboard/investor" element={<InvestorDashboard />} />
          <Route path="/dashboard/founder" element={<FounderDashboard />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/founder/:address" element={<FounderProfile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

        <LiveTicker />
        <Footer />

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: isDark ? '#1a1a1a' : '#fff',
              color: isDark ? '#f5f5f5' : '#1a1a1a',
              border: '1px solid',
              borderColor: isDark ? '#2a2a2a' : '#e5e7eb',
              borderRadius: '12px',
              padding: '16px',
              fontSize: '14px',
              fontWeight: '500',
            },
            success: {
              iconTheme: {
                primary: '#10B981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />
      </div>
      </ErrorBoundary>
      </ProjectProvider>
    </Router>
  );
}

export default App;
