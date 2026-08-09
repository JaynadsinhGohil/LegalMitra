import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export const SignUp = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const validate = () => {
    const errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!username.trim()) {
      errors.username = 'Please enter your full name.';
    } else if (username.trim().length < 2) {
      errors.username = 'Full name must be at least 2 characters.';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!emailRegex.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validate()) return;

    setLoading(true);
    try {
      await register(username.trim(), email.trim(), password);
      // On success, redirect to login page with success notice
      navigate('/signin', { state: { message: 'Account created successfully. Please sign in.' } });
    } catch (err) {
      setError(err.message || 'Registration failed. Username or email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">

      {/* ── Left Branding Panel ── */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-indigo-600 to-blue-700 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/cubes.png')" }} />
        <Link to="/" className="flex items-center gap-2.5 text-white font-extrabold text-2xl relative hover:opacity-90 transition-opacity">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>gavel</span>
          LegalMitra
        </Link>
        <div className="relative space-y-5">
          <h2 className="text-white text-3xl font-bold leading-snug">Join thousands of citizens who now understand their legal rights.</h2>
          <div className="grid grid-cols-2 gap-4 pt-2">
            {[
              { val: '5,000+', label: 'Documents Analyzed' },
              { val: '3', label: 'Indian Languages' },
              { val: 'RAG AI', label: 'Retrieval Technology' },
              { val: 'Free', label: 'For All Citizens' },
            ].map((s) => (
              <div key={s.label} className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-4">
                <p className="text-white font-extrabold text-xl">{s.val}</p>
                <p className="text-blue-100 text-xs mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="text-blue-200 text-xs relative">© 2025 LegalMitra AI. All rights reserved.</p>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md space-y-7">
          <div className="space-y-1">
            <Link to="/" className="inline-flex items-center gap-2 text-blue-600 lg:hidden font-extrabold text-2xl mb-4 hover:opacity-80 transition-opacity">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>gavel</span>
              LegalMitra
            </Link>
            <h1 className="text-2xl font-extrabold text-slate-900">Sign Up</h1>
            <p className="text-slate-500 text-sm">Start understanding your legal documents in minutes.</p>
          </div>

          {/* General Error Alert */}
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-center gap-2.5" role="alert">
              <span className="material-symbols-outlined text-rose-500 text-base shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide" htmlFor="reg-username">
                Full Name
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">person</span>
                <input
                  id="reg-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (fieldErrors.username) setFieldErrors((prev) => ({ ...prev, username: null }));
                  }}
                  placeholder="John Doe"
                  aria-invalid={!!fieldErrors.username}
                  aria-describedby={fieldErrors.username ? "username-error" : undefined}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl bg-white text-slate-800 text-sm outline-none transition-all ${
                    fieldErrors.username
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-500'
                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                />
              </div>
              {fieldErrors.username && (
                <p id="username-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-sm">error</span>
                  {fieldErrors.username}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide" htmlFor="reg-email">
                Email Address
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">mail</span>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: null }));
                  }}
                  placeholder="you@example.com"
                  aria-invalid={!!fieldErrors.email}
                  aria-describedby={fieldErrors.email ? "email-error" : undefined}
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl bg-white text-slate-800 text-sm outline-none transition-all ${
                    fieldErrors.email
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-500'
                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p id="email-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-sm">error</span>
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide" htmlFor="reg-password">
                Password
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">lock</span>
                <input
                  id="reg-password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: null }));
                  }}
                  placeholder="Minimum 8 characters"
                  aria-invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? "password-error" : undefined}
                  className={`w-full pl-10 pr-10 py-3 border rounded-xl bg-white text-slate-800 text-sm outline-none transition-all ${
                    fieldErrors.password
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-500'
                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <span className="material-symbols-outlined text-base">{showPass ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
              {fieldErrors.password && (
                <p id="password-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-sm">error</span>
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide" htmlFor="reg-confirm">
                Confirm Password
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-base">lock_reset</span>
                <input
                  id="reg-confirm"
                  type={showConfirmPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: null }));
                  }}
                  placeholder="Repeat password"
                  aria-invalid={!!fieldErrors.confirmPassword}
                  aria-describedby={fieldErrors.confirmPassword ? "confirm-error" : undefined}
                  className={`w-full pl-10 pr-10 py-3 border rounded-xl bg-white text-slate-800 text-sm outline-none transition-all ${
                    fieldErrors.confirmPassword
                      ? 'border-rose-400 focus:ring-2 focus:ring-rose-500'
                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  aria-label={showConfirmPass ? "Hide confirm password" : "Show confirm password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <span className="material-symbols-outlined text-base">{showConfirmPass ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p id="confirm-error" className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-sm">error</span>
                  {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-xl shadow-md shadow-blue-100 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">person_add</span>
                  Create Account
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t border-slate-200" />
            <span className="text-xs text-slate-400 font-medium">or</span>
            <div className="flex-1 border-t border-slate-200" />
          </div>

          {/* Google OAuth Option */}
          <button
            type="button"
            onClick={() => alert('Google OAuth integration will be available in future releases.')}
            className="w-full flex items-center justify-center gap-3 py-3 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-100 text-slate-600 text-sm font-semibold transition-all shadow-2xs relative group cursor-pointer"
          >
            <svg className="w-5 h-5 opacity-80" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            <span>Sign up with Google</span>
            <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full ml-1">
              Coming Soon
            </span>
          </button>

          <p className="text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/signin" className="text-blue-600 font-semibold hover:text-blue-700 transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
