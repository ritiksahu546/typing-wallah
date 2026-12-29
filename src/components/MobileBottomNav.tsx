import React from 'react';
import { ActivePage, ExamId } from '../types';
import { getPathForRoute } from '../utils/seo';
import { Home, Keyboard, Target, GraduationCap, BarChart3 } from 'lucide-react';

interface MobileBottomNavProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
  isLoggedIn: boolean;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activePage,
  onNavigate
}) => {
  const items: {
    id: string;
    label: string;
    page: ActivePage;
    icon: React.FC<{ className?: string }>;
    matchPages: ActivePage[];
  }[] = [
    {
      id: 'mobile-bottom-home',
      label: 'Home',
      page: 'home',
      icon: Home,
      matchPages: ['home']
    },
    {
      id: 'mobile-bottom-speed',
      label: 'Speed',
      page: 'typing-speed-test',
      icon: Keyboard,
      matchPages: ['typing-speed-test', 'typing-test', 'practice', 'mock-tests']
    },
    {
      id: 'mobile-bottom-exams',
      label: 'Exams',
      page: 'exams',
      icon: Target,
      matchPages: ['exams', 'exam-detail', 'cpct', 'cpct-portal', 'countries', 'country']
    },
    {
      id: 'mobile-bottom-learn',
      label: 'Learn',
      page: 'touch-typing',
      icon: GraduationCap,
      matchPages: ['touch-typing', 'lessons', 'efficiency-test']
    },
    {
      id: 'mobile-bottom-progress',
      label: 'Progress',
      page: 'dashboard',
      icon: BarChart3,
      matchPages: ['dashboard', 'referrals', 'pricing', 'leaderboard']
    }
  ];

  return (
    <nav
      id="mobile-bottom-nav"
      aria-label="Mobile Bottom Navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-8px_rgba(15,23,42,0.12)]"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchPages.includes(activePage);
          return (
            <a
              key={item.id}
              id={item.id}
              href={getPathForRoute(item.page)}
              aria-current={isActive ? 'page' : undefined}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  onNavigate(item.page);
                }
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors min-h-[44px] px-1 ${
                isActive
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span
                className={`p-1 rounded-lg transition-colors ${
                  isActive ? 'bg-blue-50 dark:bg-blue-950/60' : ''
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              </span>
              <span className="truncate max-w-full leading-tight">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
