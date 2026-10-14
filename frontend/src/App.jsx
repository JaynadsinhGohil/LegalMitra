import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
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
import { Styleguide } from './pages/Styleguide';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { TermsOfService } from './pages/TermsOfService';
import { LoadingSpinner } from './components/common/LoadingSpinner';


// Layout wrapper to conditionally render Navbar and Footer
// Only shown on public marketing pages: /, /about, /contact, /privacy, /terms
const AppLayout = ({ children }) => {
  const location = useLocation();
  const publicMarketingRoutes = ['/', '/about', '/contact', '/styleguide', '/privacy', '/terms'];
  const showShell = publicMarketingRoutes.includes(location.pathname);

  return (
    <div className="flex flex-col min-h-screen">
      {showShell && <Navbar />}
      <div key={location.pathname} className="flex-grow flex flex-col page-enter">{children}</div>
      {showShell && <Footer />}
    </div>
  );
};

// Route wrapper to protect routes requiring authentication
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="bg-[#F8FAFC] min-h-screen flex items-center justify-center">
        <LoadingSpinner label="Verifying secure session..." />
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

// Backward-compatibility redirect preserving :id for legacy document URLs
export const LegacyDocumentRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/document/${id}/results`} replace />;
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
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsOfService />} />
            <Route path="/styleguide" element={<Styleguide />} />

            {/* Public Auth Routes (Redirects if logged in) */}
            <Route path="/signin" element={<PublicOnlyRoute><SignIn /></PublicOnlyRoute>} />
            <Route path="/login" element={<PublicOnlyRoute><SignIn /></PublicOnlyRoute>} />
            <Route path="/signup" element={<PublicOnlyRoute><SignUp /></PublicOnlyRoute>} />

            {/* Protected Document Workflows */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />

            {/* Canonical Structured Resource Routes */}
            <Route path="/document/:id/results" element={<ProtectedRoute><Results /></ProtectedRoute>} />
            <Route path="/document/:id/processing" element={<ProtectedRoute><Processing /></ProtectedRoute>} />
            <Route path="/document/:id/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />

            {/* Backward Compatibility & Legacy Document Routes */}
            <Route path="/documents/:id" element={<ProtectedRoute><LegacyDocumentRedirect /></ProtectedRoute>} />
            <Route path="/document/:id/details" element={<ProtectedRoute><LegacyDocumentRedirect /></ProtectedRoute>} />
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

