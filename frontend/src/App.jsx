import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Contact } from './pages/Contact';
import { SignIn } from './pages/SignIn';
import { SignUp } from './pages/SignUp';
import { Upload } from './pages/Upload';
import { Processing } from './pages/Processing';
import { Results } from './pages/Results';
import { Chat } from './pages/Chat';
import { Dashboard } from './pages/Dashboard';
import { Profile } from './pages/Profile';
import { DocumentDetails } from './pages/DocumentDetails';


// Layout wrapper to conditionally render Navbar and Footer
// Only shown on public marketing pages: /, /about, /contact
const AppLayout = ({ children }) => {
  const location = useLocation();
  const publicMarketingRoutes = ['/', '/about', '/contact'];
  const showShell = publicMarketingRoutes.includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen">
      {showShell && <Navbar />}
      <div className="flex-grow flex flex-col">{children}</div>
      {showShell && <Footer />}
    </div>
  );
};

// Route wrapper to protect routes requiring authentication
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="bg-slate-50 min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 text-sm font-medium">Verifying secure session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  return children;
};

// Route wrapper to redirect users who are already logged in away from auth screens
const PublicOnlyRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return null;
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout>
          <Routes>
            {/* Public General Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />

            {/* Public Auth Routes (Redirects if logged in) */}
            <Route path="/signin" element={<PublicOnlyRoute><SignIn /></PublicOnlyRoute>} />
            <Route path="/login" element={<PublicOnlyRoute><SignIn /></PublicOnlyRoute>} />
            <Route path="/signup" element={<PublicOnlyRoute><SignUp /></PublicOnlyRoute>} />

            {/* Protected Document Workflows */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />

            {/* Structured Resource Routes */}
            <Route path="/documents/:id" element={<ProtectedRoute><DocumentDetails /></ProtectedRoute>} />
            <Route path="/document/:id/details" element={<ProtectedRoute><DocumentDetails /></ProtectedRoute>} />
            <Route path="/document/:id/processing" element={<ProtectedRoute><Processing /></ProtectedRoute>} />
            <Route path="/document/:id/results" element={<ProtectedRoute><Results /></ProtectedRoute>} />
            <Route path="/document/:id/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />

            {/* Backward Compatibility Query Parameter Routes */}
            <Route path="/processing" element={<ProtectedRoute><Processing /></ProtectedRoute>} />
            <Route path="/results" element={<ProtectedRoute><Results /></ProtectedRoute>} />
            <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />

            {/* Catch-all Redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </Router>
    </AuthProvider>
  );
}

