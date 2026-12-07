import React, { useState, useRef, useEffect } from 'react';
import { ActivePage, ExamId, UserProfile } from '../types';
import {
  Keyboard,
  ChevronDown,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  User
} from 'lucide-react';
import { EXAMS_DATA } from '../data/exams';
import { useTheme } from '../context/ThemeContext';
import { getPathForRoute } from '../utils/seo';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
  user: UserProfile;
  onOpenAuth: () => void;
  onUserLoginSuccess?: (user: UserProfile) => void;
  onUserLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  user,
  onOpenAuth,
  onUserLogout
}) => {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [examsDropdownOpen, setExamsDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const examsRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const totalExamsCount = Object.keys(EXAMS_DATA).length;

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (examsRef.current && !examsRef.current.contains(event.target as Node)) {
        setExamsDropdownOpen(false);
      }
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExamsDropdownOpen(false);
        setLangDropdownOpen(false);
        setUserDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNav = (page: ActivePage, examId?: ExamId) => {
    onNavigate(page, examId);
    setMobileMenuOpen(false);
    setExamsDropdownOpen(false);
    setLangDropdownOpen(false);
    setUserDropdownOpen(false);
  };

  const makeLinkProps = (page: ActivePage, examId?: ExamId) => ({
    href: getPathForRoute(page, examId),
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
        e.preventDefault();
        handleNav(page, examId);
      }
    }
  });

  // Logout (delegated to AuthContext.logout which handles Firebase signOut lazily)
  const handleSignOut = () => {
    if (onUserLogout) {
      onUserLogout();
    }
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <header
      id="main-navbar"
      className="sticky top-0 z-40 w-full max-w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-200"
    >
      <div className="w-full max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-5">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 lg:gap-3 h-16 min-w-0">
          {/* Zone 1: Brand Wordmark */}
          <a
            id="brand-logo-container"
            {...makeLinkProps('home')}
            className="flex items-center gap-1.5 sm:gap-2 cursor-pointer group shrink-0 min-w-0 whitespace-nowrap text-left"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-xs shrink-0">
              <Keyboard className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>
            <span className="text-sm sm:text-base xl:text-lg font-black tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              TYPING <span className="text-blue-600 dark:text-blue-400">WALLAH</span>
            </span>
          </a>

          {/* Zone 2: Primary Navigation Links (Crawlable <a href> links) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-2.5 xl:gap-3 text-xs xl:text-[13px] font-semibold"
          >
            <a
              id="nav-home"
              {...makeLinkProps('home')}
              aria-current={activePage === 'home' ? 'page' : undefined}
              className={`py-1 transition-colors whitespace-nowrap shrink cursor-pointer ${
                activePage === 'home'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Home
            </a>

            <a
              id="nav-tests"
              {...makeLinkProps('typing-test')}
              aria-current={activePage === 'typing-test' ? 'page' : undefined}
              className={`py-1 transition-colors whitespace-nowrap shrink cursor-pointer ${
                activePage === 'typing-test'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Typing Tests
            </a>

            <a
              id="nav-touch-typing"
              {...makeLinkProps('touch-typing')}
              aria-current={activePage === 'touch-typing' ? 'page' : undefined}
              className={`py-1 transition-colors whitespace-nowrap shrink cursor-pointer ${
                activePage === 'touch-typing'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Touch Typing
            </a>

            <a
              id="nav-efficiency-test"
              {...makeLinkProps('efficiency-test')}
              aria-current={activePage === 'efficiency-test' ? 'page' : undefined}
              className={`py-1 transition-colors whitespace-nowrap shrink cursor-pointer ${
                activePage === 'efficiency-test'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Efficiency Test
            </a>

            {/* Exams Dropdown */}
            <div className="relative shrink-0" ref={examsRef}>
              <button
                id="nav-exams-dropdown"
                type="button"
                aria-expanded={examsDropdownOpen}
                aria-haspopup="true"
                aria-controls="exams-menu-dropdown"
                onClick={() => {
                  setExamsDropdownOpen(!examsDropdownOpen);
                  setLangDropdownOpen(false);
                }}
                className={`flex items-center gap-1 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'exams' || activePage === 'exam-detail' || activePage === 'cpct'
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Exams</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${examsDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {examsDropdownOpen && (
                <div
                  id="exams-menu-dropdown"
                  role="menu"
                  className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50"
                >
                  <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500">
                    Official Exam Simulators
                  </div>
                  <a
                    id="dropdown-cpct"
                    role="menuitem"
                    {...makeLinkProps('cpct')}
                    className="w-full text-left px-3 py-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700 dark:hover:text-blue-300 font-bold flex items-center justify-between"
                  >
                    <span>MP CPCT Portal</span>
                    <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold">Featured</span>
                  </a>
                  {Object.values(EXAMS_DATA).slice(0, 5).map((exam) => (
                    <a
                      key={exam.id}
                      id={`dropdown-exam-${exam.id}`}
                      role="menuitem"
                      {...makeLinkProps('exam-detail', exam.id)}
                      className="w-full text-left px-3 py-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-700 dark:hover:text-blue-300 font-medium flex items-center justify-between"
                    >
                      <span>{exam.name}</span>
                      <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">{exam.qualifyingEnglishWpm || exam.qualifyingHindiWpm} WPM</span>
                    </a>
                  ))}
                  <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>
                  <a
                    id="dropdown-all-exams"
                    role="menuitem"
                    {...makeLinkProps('exams')}
                    className="block w-full text-left px-3 py-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30"
                  >
                    View All {totalExamsCount} Target Exams
                  </a>
                </div>
              )}
            </div>

            {/* Lower-priority items shown inline at xl+ and available in hamburger drawer below xl */}
            {/* Languages Dropdown */}
            <div className="relative hidden xl:block shrink-0" ref={langRef}>
              <button
                id="nav-lang-dropdown"
                type="button"
                aria-expanded={langDropdownOpen}
                aria-haspopup="true"
                aria-controls="lang-menu-dropdown"
                onClick={() => {
                  setLangDropdownOpen(!langDropdownOpen);
                  setExamsDropdownOpen(false);
                }}
                className={`flex items-center gap-1 py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activePage === 'hindi-typing' || activePage === 'english-typing'
                    ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>Languages</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${langDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>

              {langDropdownOpen && (
                <div
                  id="lang-menu-dropdown"
                  role="menu"
                  className="absolute left-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50"
                >
                  <a
                    id="dropdown-hindi-typing"
                    role="menuitem"
                    {...makeLinkProps('hindi-typing')}
                    className="w-full text-left px-3 py-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex flex-col"
                  >
                    <span className="font-bold">Hindi Typing (Mangal)</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">InScript & Remington GAIL</span>
                  </a>

                  <a
                    id="dropdown-english-typing"
                    role="menuitem"
                    {...makeLinkProps('english-typing')}
                    className="w-full text-left px-3 py-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/50 flex flex-col"
                  >
                    <span className="font-bold">English Typing (DEST)</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">1750 & 2000 Key Depressions</span>
                  </a>
                </div>
              )}
            </div>

            <a
              id="nav-leaderboard"
              {...makeLinkProps('leaderboard')}
              aria-current={activePage === 'leaderboard' ? 'page' : undefined}
              className={`hidden xl:inline-flex py-1 transition-colors whitespace-nowrap shrink cursor-pointer ${
                activePage === 'leaderboard'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Leaderboard
            </a>

            <a
              id="nav-pricing"
              {...makeLinkProps('pricing')}
              aria-current={activePage === 'pricing' ? 'page' : undefined}
              className={`hidden xl:inline-flex py-1 transition-colors whitespace-nowrap shrink cursor-pointer ${
                activePage === 'pricing'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Pricing
            </a>

            <a
              id="nav-blog"
              {...makeLinkProps('blog')}
              aria-current={activePage === 'blog' || activePage === 'blog-post' ? 'page' : undefined}
              className={`hidden xl:inline-flex py-1 transition-colors whitespace-nowrap shrink cursor-pointer ${
                activePage === 'blog' || activePage === 'blog-post'
                  ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Guides
            </a>
          </nav>

          {/* Zone 3: Actions & Account */}
          <div className="flex items-center gap-1 sm:gap-1.5 xl:gap-2 shrink-0">
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" aria-hidden="true" />
              )}
            </button>

            {user.isLoggedIn ? (
              <div className="relative shrink-0" ref={userMenuRef}>
                <button
                  id="nav-user-profile-btn"
                  type="button"
                  aria-expanded={userDropdownOpen}
                  aria-haspopup="true"
                  aria-controls="nav-user-dropdown"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {user.avatarSeed || (user.name ? user.name.slice(0, 1).toUpperCase() : 'U')}
                  </div>
                  <span className="hidden sm:inline font-bold text-xs text-slate-800 dark:text-slate-100 max-w-[84px] truncate">
                    {(user.name || 'Candidate').split(' ')[0]}
                  </span>
                  <ChevronDown className={`hidden sm:block w-3.5 h-3.5 text-slate-400 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>

                {userDropdownOpen && (
                  <div
                    id="nav-user-dropdown"
                    role="menu"
                    className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50"
                  >
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                    </div>
                    <a
                      role="menuitem"
                      {...makeLinkProps('dashboard')}
                      className="block w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600"
                    >
                      My Dashboard & Analytics
                    </a>
                    <a
                      role="menuitem"
                      {...makeLinkProps('leaderboard')}
                      className="block w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600"
                    >
                      Leaderboard Standing
                    </a>
                    <a
                      role="menuitem"
                      {...makeLinkProps('referrals')}
                      className="block w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-600"
                    >
                      Invite & Referrals
                    </a>
                    <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>
                    <button
                      type="button"
                      role="menuitem"
                      id="nav-logout-btn"
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="nav-login-btn"
                type="button"
                onClick={onOpenAuth}
                className="hidden sm:flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5 xl:w-4 xl:h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span>Login / Sign Up</span>
              </button>
            )}

            <a
              id="header-start-test-cta"
              {...makeLinkProps('typing-test')}
              className="px-2.5 sm:px-3 xl:px-3.5 py-1.5 xl:py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span>Start Test</span>
            </a>

            <button
              id="mobile-menu-toggle"
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu-drawer"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-1.5 sm:p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile & Medium-Screen Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-menu-drawer"
          aria-label="Mobile Navigation"
          className="xl:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-6 space-y-2 max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          {user.isLoggedIn && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 mb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                  {user.avatarSeed}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                Logout
              </button>
            </div>
          )}

          <a
            id="mobile-nav-home"
            {...makeLinkProps('home')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Home
          </a>
          <a
            id="mobile-nav-test"
            {...makeLinkProps('typing-test')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Typing Tests
          </a>
          <a
            id="mobile-nav-touch-typing"
            {...makeLinkProps('touch-typing')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Touch Typing Course
          </a>
          <a
            id="mobile-nav-efficiency-test"
            {...makeLinkProps('efficiency-test')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Efficiency Test (MS Word &amp; Excel)
          </a>
          <a
            id="mobile-nav-cpct"
            {...makeLinkProps('cpct')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            MP CPCT Special Portal
          </a>
          <a
            id="mobile-nav-exams"
            {...makeLinkProps('exams')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            All Government Exams
          </a>
          <a
            id="mobile-nav-hindi"
            {...makeLinkProps('hindi-typing')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Hindi Typing (InScript & Remington GAIL)
          </a>
          <a
            id="mobile-nav-english"
            {...makeLinkProps('english-typing')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            English Typing (DEST & TCS Pattern)
          </a>
          <a
            id="mobile-nav-leaderboard"
            {...makeLinkProps('leaderboard')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Leaderboard
          </a>
          <a
            id="mobile-nav-pricing"
            {...makeLinkProps('pricing')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Pricing & Plans
          </a>
          <a
            id="mobile-nav-blog"
            {...makeLinkProps('blog')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Typing Guides & Blog
          </a>
          <a
            id="mobile-nav-referrals"
            {...makeLinkProps('referrals')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Invite & Referrals
          </a>
          <a
            id="mobile-nav-dashboard"
            {...makeLinkProps('dashboard')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            User Dashboard & Progress
          </a>

          {/* Mobile Auth actions */}
          <div className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            {!user.isLoggedIn && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>Login / Create Account</span>
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
