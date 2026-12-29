import React from 'react';
import { ActivePage, ExamId } from '../types';
import { getPathForRoute } from '../utils/seo';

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
    icon: string;
    matchPages: ActivePage[];
  }[] = [
    {
      id: 'mobile-bottom-home',
      label: 'Home',
      page: 'home',
      icon: '◈',
      matchPages: ['home']
    },
    {
      id: 'mobile-bottom-speed',
      label: 'Speed',
      page: 'typing-speed-test',
      icon: '⌨',
      matchPages: ['typing-speed-test', 'typing-test', 'practice', 'mock-tests']
    },
    {
      id: 'mobile-bottom-exams',
      label: 'Exams',
      page: 'exams',
      icon: '◎',
      matchPages: ['exams', 'exam-detail', 'cpct', 'cpct-portal', 'countries', 'country']
    },
    {
      id: 'mobile-bottom-learn',
      label: 'Learn',
      page: 'touch-typing',
      icon: '▤',
      matchPages: ['touch-typing', 'lessons', 'efficiency-test']
    },
    {
      id: 'mobile-bottom-progress',
      label: 'Progress',
      page: 'dashboard',
      icon: '▥',
      matchPages: ['dashboard', 'referrals', 'pricing', 'leaderboard']
    }
  ];

  return (
    <nav
      id="mobile-bottom-nav"
      aria-label="Mobile Bottom Navigation"
      className="min-[851px]:hidden fixed bottom-0 inset-x-0 z-20 bg-white dark:bg-[#172233] border-t border-[#dfe5ee] dark:border-[#334157] px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))]"
    >
      <div className="flex justify-around">
        {items.map((item) => {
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
              className={`flex-1 min-w-0 grid justify-items-center gap-0.5 text-[11px] font-[640] p-[3px] text-center ${
                isActive ? 'text-[#3155cb] dark:text-[#9aafff]' : 'text-[#53637a] dark:text-[#a9b9d0]'
              }`}
            >
<span className="text-[20px] leading-[1.1]" aria-hidden="true">{item.icon}</span>
              <span className="truncate max-w-full leading-tight">{item.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomNav;
