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
  ChevronDown, 
  Sparkles,
  Info,
  Mail,
  Home
} from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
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

  const displayName = user?.name || user?.username || 'User';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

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
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/upload"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs hover:shadow transition-all active:scale-95"
              >
                <UploadCloud className="w-4 h-4" />
                Upload Document
              </Link>

              {/* User Avatar Dropdown */}
              <div className="relative group">
                <Link to="/profile" className="flex items-center gap-2 py-1 px-1.5 rounded-xl hover:bg-slate-100 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-white font-bold text-xs shadow-2xs">
                    {initials}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-semibold text-slate-800 leading-tight">{displayName}</p>
                    <p className="text-[10px] text-slate-400 truncate max-w-[110px]">{user.email}</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform group-hover:rotate-180" />
                </Link>

                {/* Dropdown Menu */}
                <div className="absolute right-0 top-11 w-52 bg-white border border-slate-200/80 rounded-2xl shadow-lg p-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-semibold text-slate-900">{displayName}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                  </div>
                  <Link to="/profile" className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    Account Settings
                  </Link>
                  <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors">
                    <FolderOpen className="w-3.5 h-3.5 text-slate-400" />
                    My Document Vault
                  </Link>
                  <div className="border-t border-slate-100 my-1" />
                  <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg w-full text-left transition-colors cursor-pointer">
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    Sign Out
                  </button>
                </div>
              </div>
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
