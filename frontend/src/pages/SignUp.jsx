import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Scale, 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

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
      navigate('/dashboard', { replace: true, state: { message: 'Account created! Welcome to your LegalMitra Vault.' } });
    } catch (err) {
      setError(err.message || 'Registration failed. Username or email may already be registered.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex">

      {/* ── Left Branding Panel ── */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[radial-gradient(circle,_rgba(99,102,241,0.2)_0%,_transparent_70%)] pointer-events-none" />

        <Link to="/" className="flex items-center gap-2.5 text-white font-extrabold text-xl relative z-10 hover:opacity-90 transition-opacity">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xs">
            <Scale className="w-5 h-5" />
          </div>
          <span>LegalMitra</span>
          <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-bold px-2 py-0.5 rounded border border-indigo-400/20">AI</span>
        </Link>

        <div className="relative z-10 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Join 10,000+ Informed Citizens</span>
          </div>

          <h2 className="text-3xl xl:text-4xl font-extrabold text-white leading-tight tracking-tight">
            Take Control of Your Legal Documents
          </h2>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { val: '10,000+', label: 'Documents Analyzed' },
              { val: '4', label: 'Regional Languages' },
              { val: '100% Free', label: 'For Indian Citizens' },
              { val: '256-Bit', label: 'Bank-Grade Privacy' },
            ].map((s) => (
              <div key={s.label} className="bg-white/5 border border-white/10 rounded-xl p-3.5 backdrop-blur-xs">
                <p className="text-white font-extrabold text-lg">{s.val}</p>
                <p className="text-slate-400 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-slate-400 text-xs font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Compliant with Indian Data Privacy & GDPR standards</span>
        </div>
      </div>

      {/* ── Right Form Panel ── */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
        <div className="w-full max-w-md space-y-6">

          <div className="space-y-1">
            <Link to="/" className="inline-flex items-center gap-2 text-slate-900 lg:hidden font-extrabold text-xl mb-3 hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <Scale className="w-4 h-4" />
              </div>
              <span>LegalMitra</span>
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Create an account</h1>
            <p className="text-slate-500 text-xs sm:text-sm">Get started in seconds. No credit card required.</p>
          </div>

          {/* General Error Alert */}
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2 shadow-2xs" role="alert">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>

            {/* Full Name */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="reg-username">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
                <input
                  id="reg-username"
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (fieldErrors.username) setFieldErrors((prev) => ({ ...prev, username: null }));
                  }}
                  placeholder="Jaynadsinh Gohil"
                  aria-invalid={!!fieldErrors.username}
                  className={`w-full min-h-[42px] pl-10 pr-3.5 py-2 text-xs sm:text-sm text-slate-900 bg-white border rounded-xl shadow-2xs placeholder:text-slate-400 transition-all focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 ${
                    fieldErrors.username ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200/90'
                  }`}
                />
              </div>
              {fieldErrors.username && (
                <p className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <span>•</span> {fieldErrors.username}
                </p>
              )}
            </div>

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="reg-email">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: null }));
                  }}
                  placeholder="name@example.com"
                  aria-invalid={!!fieldErrors.email}
                  className={`w-full min-h-[42px] pl-10 pr-3.5 py-2 text-xs sm:text-sm text-slate-900 bg-white border rounded-xl shadow-2xs placeholder:text-slate-400 transition-all focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 ${
                    fieldErrors.email ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200/90'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <span>•</span> {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="reg-password">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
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
                  className={`w-full min-h-[42px] pl-10 pr-10 py-2 text-xs sm:text-sm text-slate-900 bg-white border rounded-xl shadow-2xs placeholder:text-slate-400 transition-all focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 ${
                    fieldErrors.password ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200/90'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <span>•</span> {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="reg-confirm">
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 absolute left-3.5 text-slate-400 pointer-events-none" />
                <input
                  id="reg-confirm"
                  type={showConfirmPass ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: null }));
                  }}
                  placeholder="Repeat your password"
                  aria-invalid={!!fieldErrors.confirmPassword}
                  className={`w-full min-h-[42px] pl-10 pr-10 py-2 text-xs sm:text-sm text-slate-900 bg-white border rounded-xl shadow-2xs placeholder:text-slate-400 transition-all focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 ${
                    fieldErrors.confirmPassword ? 'border-rose-400 bg-rose-50/20' : 'border-slate-200/90'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-3.5 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="text-xs text-rose-600 font-medium flex items-center gap-1 mt-1">
                  <span>•</span> {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[42px] py-2.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Creating your vault...</span>
                  </>
                ) : (
                  <>
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Terms and Privacy Agreement */}
            <p className="text-[11px] text-slate-400 text-center leading-relaxed">
              By creating an account, you agree to our{' '}
              <Link to="/terms" className="text-indigo-600 hover:underline font-semibold">Terms of Service</Link>
              {' '}and{' '}
              <Link to="/privacy" className="text-indigo-600 hover:underline font-semibold">Privacy Policy</Link>.
            </p>
          </form>

          <p className="text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/signin" className="text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">
              Sign In
            </Link>
          </p>

        </div>
      </div>

    </div>
  );
};
