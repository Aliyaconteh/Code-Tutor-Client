import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Button } from '../Common/Button';
import { UserAvatar } from '../Common/UserAvatar';
import { cn } from '../../utils/helpers';
import {
  Code,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  User,
  Plus,
  ChevronDown,
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/analyze', label: 'Analyze', icon: Code },
  { path: '/history', label: 'History', icon: History },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 4);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  const isActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav
        className={cn(
          'fixed top-0 left-0 right-0 z-40 bg-white/80 dark:bg-dark-950/80 backdrop-blur-lg border-b border-dark-200 dark:border-dark-800 transition-shadow',
          scrolled && 'shadow-sm'
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link to="/dashboard" className="flex items-center gap-2">
                <Code className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                <span className="text-xl font-bold text-dark-900 dark:text-dark-100 hidden sm:block">
                  DevMind
                </span>
              </Link>

              <div className="hidden md:flex md:gap-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={cn(
                        'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors',
                        active
                          ? 'bg-primary-50 text-primary-700 font-semibold dark:bg-primary-900/30 dark:text-primary-300'
                          : 'font-medium text-dark-600 hover:text-dark-900 hover:bg-dark-100 dark:text-dark-400 dark:hover:text-dark-100 dark:hover:bg-dark-800'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {user && (
                <Link to="/analyze" className="hidden md:block">
                  <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                    New Analysis
                  </Button>
                </Link>
              )}

              <button
                onClick={toggleDarkMode}
                className="p-2 rounded-lg text-dark-600 hover:bg-dark-100 dark:text-dark-400 dark:hover:bg-dark-800 transition-colors"
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>

              {user ? (
                <div className="hidden md:block relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="flex items-center gap-2 py-1.5 pl-1.5 pr-2.5 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
                    aria-haspopup="menu"
                    aria-expanded={userMenuOpen}
                    aria-label="Account menu"
                  >
                    <UserAvatar user={user} size="sm" />
                    <span className="text-sm font-medium text-dark-700 dark:text-dark-300 max-w-[140px] truncate">
                      {user.name}
                    </span>
                    <ChevronDown className={cn('h-4 w-4 text-dark-400 transition-transform', userMenuOpen && 'rotate-180')} />
                  </button>

                  {userMenuOpen && (
                    <div
                      role="menu"
                      aria-label="Account"
                      className="absolute right-0 mt-2 w-64 rounded-xl border border-dark-200 dark:border-dark-700 bg-white dark:bg-dark-900 shadow-xl py-1.5 motion-safe:animate-fade-in"
                    >
                      <div className="px-3 py-2 border-b border-dark-100 dark:border-dark-800">
                        <p className="text-sm font-medium text-dark-900 dark:text-dark-100 truncate">{user.name}</p>
                        <p className="text-xs text-dark-500 dark:text-dark-400 truncate">{user.email}</p>
                      </div>
                      <Link
                        to="/profile"
                        role="menuitem"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-sm text-dark-700 dark:text-dark-300 hover:bg-dark-50 dark:hover:bg-dark-800 transition-colors"
                      >
                        <User className="h-4 w-4" /> Profile Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        role="menuitem"
                        className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <LogOut className="h-4 w-4" /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex md:gap-2">
                  <Link to="/login">
                    <Button variant="ghost" size="sm">Sign in</Button>
                  </Link>
                  <Link to="/register">
                    <Button size="sm">Get Started</Button>
                  </Link>
                </div>
              )}

              <button
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="md:hidden p-2 rounded-lg text-dark-600 hover:bg-dark-100 dark:text-dark-400 dark:hover:bg-dark-800 transition-colors"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile drawer overlay */}
      <div
        className={cn(
          'fixed inset-0 z-50 transition-opacity duration-300 md:hidden',
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setMobileMenuOpen(false)}
      >
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      </div>

      {/* Mobile drawer panel */}
      <div
        className={cn(
          'fixed top-0 right-0 z-50 h-full w-80 max-w-[85vw] bg-white dark:bg-dark-900 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden flex flex-col',
          mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* Drawer header - fixed at top */}
        <div className="flex items-center justify-between p-4 border-b border-dark-200 dark:border-dark-700 flex-shrink-0">
          <span className="text-lg font-bold text-dark-900 dark:text-dark-100">
            DevMind
          </span>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-dark-100 dark:hover:bg-dark-800 transition-colors"
            aria-label="Close menu"
          >
            <X className="h-6 w-6 text-dark-600 dark:text-dark-400" />
          </button>
        </div>

        {/* Scrollable content: user info, nav links, theme toggle */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {user && (
            <Link
              to="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 p-3 rounded-lg bg-dark-50 dark:bg-dark-800/50 hover:bg-dark-100 dark:hover:bg-dark-700 transition-colors"
            >
              <UserAvatar user={user} size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark-900 dark:text-dark-100 truncate">
                  {user.name}
                </p>
                <p className="text-xs text-dark-500 dark:text-dark-400 truncate">
                  {user.email}
                </p>
              </div>
            </Link>
          )}

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors',
                    isActive(item.path)
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                      : 'text-dark-600 hover:text-dark-900 hover:bg-dark-100 dark:text-dark-400 dark:hover:text-dark-100 dark:hover:bg-dark-800'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Theme toggle inside scrollable area (top part) */}
          <div className="pt-4 border-t border-dark-200 dark:border-dark-700">
            <button
              onClick={toggleDarkMode}
              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-dark-600 hover:bg-dark-100 dark:text-dark-400 dark:hover:bg-dark-800 transition-colors"
            >
              {darkMode ? (
                <>
                  <Sun className="h-5 w-5" /> Light Mode
                </>
              ) : (
                <>
                  <Moon className="h-5 w-5" /> Dark Mode
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer - fixed at bottom, right‑aligned logout (or auth buttons) */}
        <div className="border-t border-dark-200 dark:border-dark-700 p-4 flex-shrink-0 flex justify-end bg-white dark:bg-dark-900">
          {user ? (
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="h-5 w-5" /> Logout
            </button>
          ) : (
            <div className="flex gap-2 w-full">
              <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1">
                <Button variant="outline" className="w-full">Sign in</Button>
              </Link>
              <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex-1">
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default Navbar;