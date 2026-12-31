import React from 'react';
import { ActivePage, ExamId } from '../types';
import { Keyboard, ShieldAlert } from 'lucide-react';
import { getPathForRoute } from '../utils/seo';

interface FooterProps {
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

/**
 * Prototype footer (TypingWallah-Global-Frontend.html): brand +
 * Practice / Explore / Platform columns, asli routes ke saath.
 * Independent disclaimer aur legal links (privacy/terms/disclaimer)
 * zaroori hain, woh bache hain.
 */
export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const makeLinkProps = (page: ActivePage, examId?: ExamId) => ({
    href: getPathForRoute(page, examId),
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
        e.preventDefault();
        onNavigate(page, examId);
      }
    }
  });

  const scrollToTools = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate('home');
      setTimeout(() => {
        document.getElementById('more-ways-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  const linkClass =
    'block py-1 text-[13px] text-[#53637a] dark:text-slate-300 hover:text-[#3155cb] dark:hover:text-blue-300 focus-visible:text-[#3155cb] transition-colors';

  const columns: {
    heading: string;
    links: { id: string; label: string; page: ActivePage }[];
  }[] = [
    {
      heading: 'Practice',
      links: [
        { id: 'footer-nav-typing-speed-test', label: 'Typing speed test', page: 'typing-speed-test' },
        { id: 'footer-all-exams', label: 'Exam simulators', page: 'exams' },
        { id: 'footer-nav-passages', label: 'Passage library', page: 'passages' },
        { id: 'footer-nav-daily-challenge', label: 'Daily challenge', page: 'daily-challenge' },
        { id: 'footer-nav-free-pdfs', label: 'Free typing PDFs', page: 'pdf-library' },
        { id: 'footer-nav-custom-typing', label: 'Custom passages', page: 'custom-typing-test' }
      ]
    },
    {
      heading: 'Explore',
      links: [
        { id: 'footer-all-countries', label: 'Countries', page: 'countries' },
        { id: 'footer-nav-touch-typing', label: 'Touch typing lessons', page: 'touch-typing' },
        { id: 'footer-nav-leaderboard', label: 'Leaderboard', page: 'leaderboard' },
        { id: 'footer-nav-blog', label: 'Guides', page: 'blog' }
      ]
    },
    {
      heading: 'Platform',
      links: [
        { id: 'footer-nav-dashboard', label: 'My progress', page: 'dashboard' },
        { id: 'footer-nav-pricing', label: 'Plans', page: 'pricing' },
        { id: 'footer-nav-about', label: 'About', page: 'about' },
        { id: 'footer-nav-contact', label: 'Support', page: 'contact' },
        { id: 'footer-nav-referrals', label: 'Invite friends', page: 'referrals' },
        { id: 'footer-nav-privacy-terms', label: 'Privacy & terms', page: 'privacy' }
      ]
    }
  ];

  return (
    <footer
      id="main-footer"
      className="tw-footer bg-white dark:bg-slate-900 border-t border-[#dfe5ee] dark:border-slate-800 pt-9 pb-5"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-[1.6fr_repeat(3,1fr)] gap-6 lg:gap-[25px]">
          {/* Brand & Purpose */}
          <div className="col-span-2 lg:col-span-1">
            <a {...makeLinkProps('home')} className="inline-flex items-center gap-2.5">
              <span className="tw-logo w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold shrink-0">
                <Keyboard className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="leading-none">
                <span className="block text-[19px] font-extrabold tracking-tight text-[#14233b] dark:text-white">
                  TypingWallah
                </span>
                <span className="block text-[9px] font-semibold tracking-[2px] text-[#53637a] dark:text-slate-300 uppercase mt-0.5">
                  GLOBAL
                </span>
              </span>
            </a>
            <p className="text-[13px] text-[#53637a] dark:text-slate-300 leading-relaxed max-w-sm mt-3">
              Typing practice for learners, job seekers, and exam candidates worldwide.
            </p>
            <p className="text-[13px] text-[#53637a] dark:text-slate-300 leading-relaxed max-w-sm mt-2">
              Independent practice platform. Not affiliated with any examination authority.
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.heading}>
              <h4 className="text-sm font-bold text-[#14233b] dark:text-white mb-3">{column.heading}</h4>
              {column.links.map((link) => (
                <React.Fragment key={link.id}>
                  <a id={link.id} {...makeLinkProps(link.page)} className={linkClass}>
                    {link.label}
                  </a>
                  {column.heading === 'Explore' && link.id === 'footer-nav-touch-typing' && (
                    <a id="footer-nav-tools" href="/#more-ways-section" onClick={scrollToTools} className={linkClass}>
                      Typing tools
                    </a>
                  )}
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>

        {/* Mandatory Independent Disclaimer */}
        <div className="mt-7 p-4 rounded-xl bg-[#f0f3fa] dark:bg-slate-800/70 border border-[#dfe5ee] dark:border-slate-700 text-xs text-[#53637a] dark:text-slate-300 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-[#14233b] dark:text-slate-100">
              Independent Platform Disclaimer & Non-Affiliation Statement:
            </p>
            <p className="leading-relaxed">
              <strong>TypingWallah</strong> is an independent educational practice platform and is <strong>NOT</strong> affiliated with, associated with, authorized by, endorsed by, or in any way officially connected with Physics Wallah, MP CPCT (MAP_IT), Staff Selection Commission (SSC), Railway Recruitment Board (RRB), Delhi Police, State High Courts, UPSSSC, or any government department or public body in India or any other country.
            </p>
            <p className="text-[11px]">
              Exam names, syllabi, and marks schemes are referenced purely for informational and mock preparation purposes. Candidates should always verify official notifications on the respective government recruiting body websites.
            </p>
          </div>
        </div>

        {/* Bottom Bar with Legal Links */}
        <div className="border-t border-[#dfe5ee] dark:border-slate-800 mt-6 pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-[#53637a] dark:text-slate-300 gap-3">
          <p>© {new Date().getFullYear()} TypingWallah. Independent learning platform.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              {...makeLinkProps('privacy')}
              className="hover:text-[#3155cb] dark:hover:text-blue-300 focus-visible:text-[#3155cb] transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">•</span>
            <a
              {...makeLinkProps('terms')}
              className="hover:text-[#3155cb] dark:hover:text-blue-300 focus-visible:text-[#3155cb] transition-colors"
            >
              Terms & Conditions
            </a>
            <span aria-hidden="true">•</span>
            <a
              {...makeLinkProps('disclaimer')}
              className="hover:text-[#3155cb] dark:hover:text-blue-300 focus-visible:text-[#3155cb] transition-colors"
            >
              Legal Disclaimer
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
