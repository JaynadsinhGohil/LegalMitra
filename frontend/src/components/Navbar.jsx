import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  Scale, 
  FolderOpen, 
  UploadCloud, 
  User, 
  LogOut, 
  Menu, 
  X, 
  Sparkles,
  Info,
  Mail,
  Home
} from 'lucide-react';

export const Navbar = () => {
  const { user, loading, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    setIsOpen(false);
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  const navLink = (to, label, IconComponent) => (
    <Link
      to={to}
      onClick={() => setIsOpen(false)}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
        isActive(to)
          ? 'text-indigo-600 bg-indigo-50/70 font-semibold'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
      }`}
    >
      {IconComponent && <IconComponent className="w-4 h-4 shrink-0" />}
      <span>{label}</span>
    </Link>
  );

  return (
    <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/70 sticky top-0 left-0 w-full z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
            <Scale className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-lg tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
              LegalMitra
            </span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-[10px] font-bold tracking-wide">
              <Sparkles className="w-2.5 h-2.5" />
              AI
            </span>
          </div>
        </Link>

        {/* ── Desktop Nav Links ── */}
        <nav className="hidden md:flex items-center gap-1">
          {navLink('/', 'Home')}
          {user && navLink('/dashboard', 'Document Vault', FolderOpen)}
          {navLink('/about', 'About', Info)}
          {navLink('/contact', 'Support', Mail)}
        </nav>

        {/* ── Desktop Auth ── */}
        <div className="hidden md:flex items-center gap-2.5">
          {loading ? (
            <div className="h-8 w-28 rounded-xl bg-slate-100 animate-pulse" />
          ) : user ? (
            <>
              <Link
                to="/upload"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs hover:shadow transition-all active:scale-95"
              >
                <UploadCloud className="w-4 h-4" />
                Upload Document
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link 
                to="/signin" 
                className="text-xs font-semibold text-slate-700 hover:text-slate-900 px-3.5 py-2 rounded-xl hover:bg-slate-100 transition-colors"
              >
                Sign In
              </Link>
              <Link 
                to="/signup" 
                className="inline-flex items-center gap-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs hover:shadow transition-all active:scale-95"
              >
                Get Started Free
              </Link>
            </div>
          )}
        </div>

        {/* ── Mobile Hamburger ── */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Toggle navigation"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* ── Mobile Menu ── */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md px-4 py-4 space-y-1 animate-in fade-in duration-150">
          <MobileLink to="/" label="Home" icon={Home} onClick={() => setIsOpen(false)} active={isActive('/')} />
          {user && <MobileLink to="/dashboard" label="Document Vault" icon={FolderOpen} onClick={() => setIsOpen(false)} active={isActive('/dashboard')} />}
          {user && <MobileLink to="/upload" label="Upload Document" icon={UploadCloud} onClick={() => setIsOpen(false)} active={isActive('/upload')} />}
          {user && <MobileLink to="/profile" label="My Account" icon={User} onClick={() => setIsOpen(false)} active={isActive('/profile')} />}
          <MobileLink to="/about" label="About Platform" icon={Info} onClick={() => setIsOpen(false)} active={isActive('/about')} />
          <MobileLink to="/contact" label="Contact & FAQs" icon={Mail} onClick={() => setIsOpen(false)} active={isActive('/contact')} />

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 bg-rose-50 rounded-xl"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link to="/signin" onClick={() => setIsOpen(false)} className="text-center py-2.5 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl hover:bg-slate-50">
                  Sign In
                </Link>
                <Link to="/signup" onClick={() => setIsOpen(false)} className="text-center py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl shadow-xs">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

const MobileLink = ({ to, label, icon: IconComponent, onClick, active }) => (
  <Link 
    to={to} 
    onClick={onClick}
    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      active ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    {IconComponent && <IconComponent className="w-4 h-4 shrink-0 text-slate-400" />}
    <span>{label}</span>
  </Link>
);
