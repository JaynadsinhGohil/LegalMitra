import React, { useContext, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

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

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  const navLink = (to, label, icon) => (
    <Link
      to={to}
      onClick={() => setIsOpen(false)}
      className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${
        isActive(to)
          ? 'text-blue-600 font-semibold'
          : 'text-slate-500 hover:text-slate-900'
      }`}
    >
      {icon && <span className="material-symbols-outlined text-base hidden lg:inline">{icon}</span>}
      {label}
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
    <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200 fixed top-0 left-0 w-full z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* ── Logo ── */}
        <Link to="/" className="flex items-center gap-2 text-slate-900 font-extrabold text-xl tracking-tight shrink-0">
          <span className="material-symbols-outlined text-blue-600 text-2xl" style={{fontVariationSettings:"'FILL' 1"}}>gavel</span>
          <span>LegalMitra</span>
          <span className="bg-blue-100 text-blue-700 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full">AI</span>
        </Link>

        {/* ── Desktop Nav Links ── */}
        <div className="hidden md:flex items-center gap-7">
          {navLink('/', 'Home')}
          {user && navLink('/dashboard', 'My Vault', 'folder_open')}
          {navLink('/about', 'About')}
          {navLink('/contact', 'Contact')}
        </div>

        {/* ── Desktop Auth ── */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/upload"
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-base">upload_file</span>
                Upload
              </Link>
              {/* User Avatar Dropdown */}
              <div className="relative group">
                <Link to="/profile" className="flex items-center gap-2 cursor-pointer">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm">
                    {initials}
                  </div>
                  <div className="hidden lg:block text-left">
                    <p className="text-xs font-semibold text-slate-800 leading-none">{displayName}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[100px]">{user.email}</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-400 text-sm">expand_more</span>
                </Link>
                {/* Dropdown */}
                <div className="absolute right-0 top-12 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <Link to="/profile" className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 rounded-xl font-medium">
                    <span className="material-symbols-outlined text-slate-500 text-base">person</span>My Profile
                  </Link>
                  <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 rounded-xl font-medium">
                    <span className="material-symbols-outlined text-slate-500 text-base">folder_open</span>Document Vault
                  </Link>
                  <div className="border-t border-slate-100 my-1" />
                  <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50 rounded-xl font-medium w-full text-left">
                    <span className="material-symbols-outlined text-rose-500 text-base">logout</span>Sign Out
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/signin" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors px-2">Sign In</Link>
              <Link to="/signup" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm">
                Get Started Free
              </Link>
            </>
          )}
        </div>

        {/* ── Mobile Hamburger ── */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
          aria-label="Toggle menu"
        >
          <span className="material-symbols-outlined">{isOpen ? 'close' : 'menu'}</span>
        </button>
      </div>

      {/* ── Mobile Menu ── */}
      {isOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-1">
          <MobileLink to="/" label="Home" icon="home" onClick={() => setIsOpen(false)} active={isActive('/')} />
          {user && <MobileLink to="/dashboard" label="My Vault" icon="folder_open" onClick={() => setIsOpen(false)} active={isActive('/dashboard')} />}
          {user && <MobileLink to="/upload" label="Upload Document" icon="upload_file" onClick={() => setIsOpen(false)} active={isActive('/upload')} />}
          {user && <MobileLink to="/profile" label="My Profile" icon="person" onClick={() => setIsOpen(false)} active={isActive('/profile')} />}
          <MobileLink to="/about" label="About" icon="info" onClick={() => setIsOpen(false)} active={isActive('/about')} />
          <MobileLink to="/contact" label="Contact" icon="mail" onClick={() => setIsOpen(false)} active={isActive('/contact')} />

          <div className="pt-3 border-t border-slate-100 space-y-2">
            {user ? (
              <>
                <div className="flex items-center gap-2.5 px-3 py-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                    {initials}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-800">{user.username}</p>
                    <p className="text-[10px] text-slate-400">{user.email}</p>
                  </div>
                </div>
                <button onClick={handleLogout}
                  className="w-full text-left flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors">
                  <span className="material-symbols-outlined text-base">logout</span>Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/signin" onClick={() => setIsOpen(false)} className="block text-center py-2.5 border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 transition-colors">Sign In</Link>
                <Link to="/signup" onClick={() => setIsOpen(false)} className="block text-center py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-colors">Get Started Free</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

const MobileLink = ({ to, label, icon, onClick, active }) => (
  <Link to={to} onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
      active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'
    }`}>
    <span className="material-symbols-outlined text-base">{icon}</span>
    {label}
  </Link>
);
