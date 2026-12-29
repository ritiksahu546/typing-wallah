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
import { useAuth } from '../context/AuthContext';
import { getPathForRoute } from '../utils/seo';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
  user: UserProfile;
  onOpenAuth: () => void;
  onUserLoginSuccess?: (user: UserProfile) => void;
  onUserLogout?: () => void;
}

/**
 * Prototype navbar (TypingWallah-Global-Frontend.html):
 * Home, Speed Test, Exam Practice, Learn, Daily Challenge, More ▾
 * (Countries, Passage Library, Custom Practice, Tools, Leaderboard,
 * My Progress, Plans, Guides), My progress + Start typing →.
 * Auth/profile functionality pehle jaisi hi hai; purane tool links
 * More menu ke neeche wale hisse me bache hain taaki Free PDFs /
 * converter / calculator discoverable rahen.
 */
export const Navbar: React.FC<NavbarProps> = ({
  activePage,
  onNavigate,
  user,
  onOpenAuth,
  onUserLogout
}) => {
  const { theme, toggleTheme } = useTheme();
  const { isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const moreRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const totalExamsCount = Object.keys(EXAMS_DATA).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) {
        setMoreDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreDropdownOpen(false);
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
    setMoreDropdownOpen(false);
    setUserDropdownOpen(false);
  };

  const handleScrollToHomeSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    setMoreDropdownOpen(false);
    setUserDropdownOpen(false);

    if (activePage !== 'home') {
      onNavigate('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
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

  const handleSignOut = () => {
    if (onUserLogout) {
      onUserLogout();
    }
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const navLinkClass = (isActive: boolean) =>
    `px-2.5 py-2 rounded-lg whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
      isActive
        ? 'text-[#3155cb] dark:text-blue-300 bg-[#edf1ff] dark:bg-blue-950/60'
        : 'text-[#53637a] dark:text-slate-300 hover:bg-[#f0f3fa] dark:hover:bg-slate-800 hover:text-[#14233b] dark:hover:text-white'
    }`;

  const menuItemClass =
    'block w-full text-left px-3 py-2.5 rounded-lg text-sm text-slate-700 dark:text-slate-200 hover:bg-[#f0f3fa] dark:hover:bg-slate-700/60 hover:text-[#14233b] dark:hover:text-white';

  const moreItems: { id: string; label: string; page: ActivePage }[] = [
    { id: 'dropdown-more-countries', label: 'Countries', page: 'countries' },
    { id: 'dropdown-more-passages', label: 'Passage Library', page: 'passages' },
    { id: 'dropdown-more-custom', label: 'Custom Practice', page: 'custom-typing-test' },
    { id: 'dropdown-more-leaderboard', label: 'Leaderboard', page: 'leaderboard' },
    { id: 'dropdown-more-progress', label: 'My Progress', page: 'dashboard' },
    { id: 'dropdown-more-plans', label: 'Plans', page: 'pricing' },
    { id: 'dropdown-more-guides', label: 'Guides', page: 'blog' }
  ];

  return (
    <header
      id="main-navbar"
      className="tw-nav sticky top-0 z-40 w-full max-w-full backdrop-blur-md transition-colors duration-200"
    >
      <div className="w-full max-w-[1376px] mx-auto px-3 sm:px-5 lg:px-[27px]">
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-5 h-16 lg:h-[72px] min-w-0">
          {/* Brand — TypingWallah + GLOBAL (prototype) */}
          <a
            id="brand-logo-container"
            {...makeLinkProps('home')}
            className="flex items-center gap-2.5 cursor-pointer shrink-0 min-w-0 whitespace-nowrap text-left"
          >
            <div className="tw-logo w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0">
              <Keyboard className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="leading-none">
              <span className="block text-[17px] sm:text-[19px] font-extrabold tracking-tight text-[#14233b] dark:text-white">
                TypingWallah
              </span>
              <span className="block text-[9px] font-semibold tracking-[2px] text-[#53637a] dark:text-slate-400 uppercase mt-0.5">
                GLOBAL
              </span>
            </span>
          </a>

          {/* Primary Desktop Navigation — prototype labels */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex flex-1 min-w-0 items-center gap-1 text-[13px] font-semibold"
          >
            <a
              id="nav-home"
              {...makeLinkProps('home')}
              aria-current={activePage === 'home' ? 'page' : undefined}
              className={navLinkClass(activePage === 'home')}
            >
              Home
            </a>
            <a
              id="nav-speed-test"
              {...makeLinkProps('typing-speed-test')}
              aria-current={activePage === 'typing-speed-test' ? 'page' : undefined}
              className={navLinkClass(activePage === 'typing-speed-test')}
            >
              Speed Test
            </a>
            <a
              id="nav-exam-practice"
              {...makeLinkProps('exams')}
              aria-current={activePage === 'exams' ? 'page' : undefined}
              className={navLinkClass(
                activePage === 'exams' ||
                  activePage === 'exam-detail' ||
                  activePage === 'cpct' ||
                  activePage === 'cpct-portal' ||
                  activePage === 'countries' ||
                  activePage === 'country'
              )}
            >
              Exam Practice
            </a>
            <a
              id="nav-learn"
              {...makeLinkProps('touch-typing')}
              aria-current={activePage === 'touch-typing' ? 'page' : undefined}
              className={navLinkClass(activePage === 'touch-typing' || activePage === 'lessons')}
            >
              Learn
            </a>
            <a
              id="nav-daily-challenge"
              {...makeLinkProps('daily-challenge')}
              aria-current={activePage === 'daily-challenge' ? 'page' : undefined}
              className={navLinkClass(activePage === 'daily-challenge')}
            >
              Daily Challenge
            </a>

            {/* More ▾ — prototype menu + purane tool links neeche */}
            <div className="relative shrink-0" ref={moreRef}>
              <button
                id="nav-more-dropdown"
                type="button"
                aria-expanded={moreDropdownOpen}
                aria-haspopup="true"
                aria-controls="more-menu-dropdown"
                onClick={() => setMoreDropdownOpen(!moreDropdownOpen)}
                className={`flex items-center gap-1 ${navLinkClass(false)}`}
              >
                <span>More</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${moreDropdownOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {moreDropdownOpen && (
                <div
                  id="more-menu-dropdown"
                  role="menu"
                  className="absolute left-0 mt-2 w-[225px] max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-800 rounded-xl shadow-[0_12px_36px_rgba(21,35,66,0.12)] border border-[#dfe5ee] dark:border-slate-700 p-1.5 z-50 max-h-[calc(100vh-6rem)] overflow-y-auto"
                >
                  {moreItems.slice(0, 3).map((item) => (
                    <a key={item.id} id={item.id} role="menuitem" {...makeLinkProps(item.page)} className={menuItemClass}>
                      {item.label}
                    </a>
                  ))}
                  <button
                    type="button"
                    role="menuitem"
                    id="dropdown-more-tools"
                    onClick={() => handleScrollToHomeSection('hindi-tools-section')}
                    className={menuItemClass}
                  >
                    Tools
                  </button>
                  {moreItems.slice(3).map((item) => (
                    <a key={item.id} id={item.id} role="menuitem" {...makeLinkProps(item.page)} className={menuItemClass}>
                      {item.label}
                    </a>
                  ))}
                  <div className="border-t border-[#dfe5ee] dark:border-slate-700 my-1.5" />
                  <a id="dropdown-cpct" role="menuitem" {...makeLinkProps('cpct')} className={menuItemClass}>
                    MP CPCT Portal
                  </a>
                  <a id="dropdown-tool-free-pdfs" role="menuitem" {...makeLinkProps('pdf-library')} className={menuItemClass}>
                    Free Typing PDFs
                  </a>
                  <a id="dropdown-tool-efficiency" role="menuitem" {...makeLinkProps('efficiency-test')} className={menuItemClass}>
                    Efficiency Test
                  </a>
                  <a id="dropdown-tool-keyboard" role="menuitem" {...makeLinkProps('hindi-typing')} className={menuItemClass}>
                    Hindi Typing Hub
                  </a>
                  <a id="dropdown-tool-english" role="menuitem" {...makeLinkProps('english-typing')} className={menuItemClass}>
                    English Typing
                  </a>
                  <a id="dropdown-tool-converter" role="menuitem" {...makeLinkProps('font-converter')} className={menuItemClass}>
                    Hindi Font Converter
                  </a>
                  <a id="dropdown-tool-wpm-calc" role="menuitem" {...makeLinkProps('wpm-calculator')} className={menuItemClass}>
                    WPM Calculator
                  </a>
                </div>
              )}
            </div>
          </nav>

          {/* Actions & Account */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto lg:ml-0">
            <button
              id="theme-toggle-btn"
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-[11px] bg-[#f0f3fa] dark:bg-slate-800 border border-[#dfe5ee] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0 min-w-[42px] min-h-[42px] flex items-center justify-center"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5 text-slate-600" aria-hidden="true" />
              )}
            </button>

            <a
              id="nav-my-progress"
              {...makeLinkProps('dashboard')}
              className="hidden xl:inline-flex px-[17px] py-3 rounded-[11px] bg-white dark:bg-slate-800 border border-[#dfe5ee] dark:border-slate-700 text-[#14233b] dark:text-slate-100 hover:bg-[#f0f3fa] dark:hover:bg-slate-700 font-bold text-sm transition-colors whitespace-nowrap shrink-0"
            >
              My progress
            </a>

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
                  <div className="w-7 h-7 rounded-full bg-[#142546] dark:bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {user.avatarSeed || (user.name ? user.name.slice(0, 1).toUpperCase() : 'U')}
                  </div>
                  <span className="hidden sm:inline font-bold text-xs text-slate-800 dark:text-slate-100 max-w-[84px] truncate">
                    {(user.name || 'Candidate').split(' ')[0]}
                  </span>
                  <ChevronDown
                    className={`hidden sm:block w-3.5 h-3.5 text-slate-400 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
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
                      className="block w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700"
                    >
                      My Dashboard & Analytics
                    </a>
                    {isAdmin && (
                      <a
                        role="menuitem"
                        {...makeLinkProps('admin')}
                        className="block w-full text-left px-4 py-2 text-xs font-bold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30"
                      >
                        Admin Panel
                      </a>
                    )}
                    <a
                      role="menuitem"
                      {...makeLinkProps('leaderboard')}
                      className="block w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700"
                    >
                      Leaderboard Standing
                    </a>
                    <a
                      role="menuitem"
                      {...makeLinkProps('referrals')}
                      className="block w-full text-left px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:text-blue-700"
                    >
                      Invite & Referrals
                    </a>
                    <div className="border-t border-slate-100 dark:border-slate-700 my-1" />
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
                className="hidden sm:flex items-center gap-1.5 px-3 py-2.5 rounded-[11px] border border-[#dfe5ee] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#14233b] dark:text-slate-100 hover:bg-[#f0f3fa] dark:hover:bg-slate-700 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <User className="w-4 h-4 text-[#3155cb] dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span className="hidden xl:inline">Login / Sign Up</span>
                <span className="xl:hidden">Login</span>
              </button>
            )}

            <a
              id="header-start-test-cta"
              {...makeLinkProps('typing-speed-test')}
              className="tw-primary hidden sm:inline-flex px-[17px] py-3 rounded-[11px] hover:opacity-95 text-white font-bold text-sm transition-opacity items-center gap-1.5 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <span>Start typing →</span>
            </a>

            <button
              id="mobile-menu-toggle"
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu-drawer"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-[11px] bg-[#f0f3fa] dark:bg-slate-800 border border-[#dfe5ee] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 min-w-[42px] min-h-[42px] flex items-center justify-center"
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
          className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 pt-2 pb-6 space-y-1.5 max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          {user.isLoggedIn && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 mb-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#142546] dark:bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {user.avatarSeed}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 shrink-0"
              >
                Logout
              </button>
            </div>
          )}

          <a id="mobile-nav-home" {...makeLinkProps('home')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Home
          </a>
          <a id="mobile-nav-speed-test" {...makeLinkProps('typing-speed-test')} aria-current={activePage === 'typing-speed-test' ? 'page' : undefined} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Speed Test
          </a>
          <a id="mobile-nav-exams" {...makeLinkProps('exams')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Exam Practice (All {totalExamsCount} Exams)
          </a>
          <a id="mobile-nav-touch-typing" {...makeLinkProps('touch-typing')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Learn
          </a>
          <a id="mobile-nav-daily-challenge" {...makeLinkProps('daily-challenge')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Daily Challenge
          </a>
          <a id="mobile-nav-countries" {...makeLinkProps('countries')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Countries
          </a>
          <a id="mobile-nav-passages" {...makeLinkProps('passages')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Passage Library
          </a>
          <a id="mobile-nav-custom-paste" {...makeLinkProps('custom-typing-test')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Custom Practice
          </a>
          <button
            type="button"
            id="mobile-nav-tools"
            onClick={() => handleScrollToHomeSection('hindi-tools-section')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Tools
          </button>
          <a id="mobile-nav-leaderboard" {...makeLinkProps('leaderboard')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Leaderboard
          </a>
          <a id="mobile-nav-dashboard" {...makeLinkProps('dashboard')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            My Progress
          </a>
          <a id="mobile-nav-pricing" {...makeLinkProps('pricing')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Plans
          </a>
          <a id="mobile-nav-blog" {...makeLinkProps('blog')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Guides
          </a>
          <div className="border-t border-slate-200 dark:border-slate-800 my-2" />
          <a id="mobile-nav-test" {...makeLinkProps('typing-test')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Practice & Typing Tests
          </a>
          <a id="mobile-nav-cpct" {...makeLinkProps('cpct')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            MP CPCT Special Portal
          </a>
          <a id="mobile-nav-free-pdfs" {...makeLinkProps('pdf-library')} aria-current={activePage === 'pdf-library' ? 'page' : undefined} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Free Typing PDFs (CPCT)
          </a>
          <a id="mobile-nav-efficiency-test" {...makeLinkProps('efficiency-test')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Efficiency Test (MS Word &amp; Excel)
          </a>
          <a id="mobile-nav-hindi" {...makeLinkProps('hindi-typing')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Hindi Typing (Mangal GAIL &amp; InScript)
          </a>
          <a id="mobile-nav-english" {...makeLinkProps('english-typing')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            English Typing (DEST Pattern)
          </a>
          <a id="mobile-nav-font-converter" {...makeLinkProps('font-converter')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Hindi Font Converter (Kruti Dev ⇄ Mangal)
          </a>
          <a id="mobile-nav-wpm-calc" {...makeLinkProps('wpm-calculator')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            WPM &amp; KDPH Calculator (Official Scoring)
          </a>
          <a id="mobile-nav-referrals" {...makeLinkProps('referrals')} className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            Invite & Referrals
          </a>

          {!user.isLoggedIn && (
            <div className="pt-3 mt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuth();
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#3155cb] hover:bg-[#2645b3] text-white font-bold text-xs flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>Login / Create Account</span>
              </button>
            </div>
          )}
        </nav>
      )}
    </header>
  );
};

export default Navbar;
