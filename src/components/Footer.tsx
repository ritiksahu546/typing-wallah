import React from 'react';
import { ActivePage, ExamId } from '../types';
import { Keyboard, ShieldAlert, Award } from 'lucide-react';
import { EXAMS_DATA } from '../data/exams';
import { ALL_COUNTRIES } from '../data/globalCountries';
import { getPathForRoute } from '../utils/seo';

interface FooterProps {
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const totalExamsCount = Object.keys(EXAMS_DATA).length;
  const totalCountriesCount = ALL_COUNTRIES.length;

  const makeLinkProps = (page: ActivePage, examId?: ExamId) => ({
    href: getPathForRoute(page, examId),
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
        e.preventDefault();
        onNavigate(page, examId);
      }
    }
  });

  return (
    <footer id="main-footer" className="tw-footer text-slate-200 pt-12 pb-8 border-t border-indigo-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-slate-800">
          {/* Brand & Purpose */}
          <div className="lg:col-span-2 space-y-4">
            <a {...makeLinkProps('home')} className="inline-flex items-center space-x-3">
              <div className="tw-logo w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold">
                <Keyboard className="w-5 h-5" aria-hidden="true" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                TYPING <span className="text-indigo-300">WALLAH</span> <span className="text-[10px] font-black tracking-widest text-violet-300 align-middle">GLOBAL</span>
              </span>
            </a>
            <p className="text-sm text-slate-200 leading-relaxed max-w-sm">
              Global typing exam platform — {totalCountriesCount} countries, {totalExamsCount} exam profiles. Realistic exam interfaces, accurate WPM & penalty scoring, Hindi Mangal and native-language practice worldwide.
            </p>
            <div className="flex items-center space-x-2 text-xs text-amber-400 bg-slate-800/80 p-2.5 rounded-lg border border-slate-700/60 max-w-sm">
              <Award className="w-4 h-4 shrink-0 text-amber-400" aria-hidden="true" />
              <span>Practice Smart. Type Fast. Crack Your Exam.</span>
            </div>
          </div>

          {/* Government Exams */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-3">
              Government Exams
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  id="footer-exam-cpct"
                  {...makeLinkProps('cpct-portal')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  MP CPCT Portal
                </a>
              </li>
              {Object.values(EXAMS_DATA).slice(1, 6).map((exam) => (
                <li key={exam.id}>
                  <a
                    id={`footer-exam-${exam.id}`}
                    {...makeLinkProps('exam-detail', exam.id)}
                    className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                  >
                    {exam.name}
                  </a>
                </li>
              ))}
              <li>
                <a
                  id="footer-all-exams"
                  {...makeLinkProps('exams')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left font-semibold text-amber-300"
                >
                  All {totalExamsCount} Exam Simulators →
                </a>
              </li>
              <li>
                <a
                  id="footer-all-countries"
                  {...makeLinkProps('countries')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left font-semibold text-amber-300"
                >
                  Typing Tests by Country →
                </a>
              </li>
            </ul>
          </div>

          {/* Typing Practice */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-3">
              Typing Practice
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  id="footer-nav-touch-typing"
                  {...makeLinkProps('touch-typing')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Learn Touch Typing Course
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-lessons"
                  {...makeLinkProps('lessons')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  All 92 Touch Typing Lessons
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-daily-challenge"
                  {...makeLinkProps('daily-challenge')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Daily Challenge (5 Min)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-passages"
                  {...makeLinkProps('passages')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Passage Library (Curated)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-pdf-library"
                  {...makeLinkProps('pdf-library')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Free Typing PDFs (CPCT)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-efficiency-test"
                  {...makeLinkProps('efficiency-test')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Efficiency Test (MS Word &amp; Excel)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-custom-typing"
                  {...makeLinkProps('custom-typing-test')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Custom Typing Test (Paste / Upload)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-font-converter"
                  {...makeLinkProps('font-converter')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Hindi Font Converter (Kruti Dev ⇄ Mangal)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-typing-speed-test"
                  {...makeLinkProps('typing-speed-test')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Typing Speed Test (Speed Lab)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-wpm-calculator"
                  {...makeLinkProps('wpm-calculator')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  WPM &amp; KDPH Calculator
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-hindi"
                  {...makeLinkProps('hindi-typing')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Hindi InScript & Remington GAIL
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-remington-gail"
                  {...makeLinkProps('remington-gail-typing')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Remington GAIL Hindi Typing
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-remington-cbi"
                  {...makeLinkProps('remington-cbi-typing')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Remington CBI Hindi Typing
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-inscript"
                  {...makeLinkProps('inscript-typing')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  InScript (BIS IS 13194) Typing
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-english"
                  {...makeLinkProps('english-typing')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  English DEST (2000 Depressions)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-typing-test"
                  {...makeLinkProps('typing-test')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Online Typing Test (1–15 Min)
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-patna-hc"
                  {...makeLinkProps('exam-detail', 'patna-hc')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Patna High Court &amp; Judiciary
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-leaderboard"
                  {...makeLinkProps('leaderboard')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Leaderboard
                </a>
              </li>
            </ul>
          </div>

          {/* Platform & Legal */}
          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-3">
              Platform & Legal
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  id="footer-nav-dashboard"
                  {...makeLinkProps('dashboard')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Candidate Dashboard
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-pricing"
                  {...makeLinkProps('pricing')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Pricing & Plans
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-referrals"
                  {...makeLinkProps('referrals')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Invite & Referrals
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-blog"
                  {...makeLinkProps('blog')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Preparation Blog & Guides
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-about"
                  {...makeLinkProps('about')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  id="footer-nav-contact"
                  {...makeLinkProps('contact')}
                  className="text-slate-100 hover:text-amber-300 focus-visible:text-amber-300 transition-colors text-left"
                >
                  Contact Support
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Independent Disclaimer */}
        <div className="my-6 p-4 rounded-xl bg-slate-900/70 border border-slate-500/60 text-xs text-slate-200 flex items-start space-x-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-slate-200">
              Independent Platform Disclaimer & Non-Affiliation Statement:
            </p>
            <p className="leading-relaxed">
              <strong>Typing Wallah</strong> is an independent educational practice platform and is <strong>NOT</strong> affiliated with, associated with, authorized by, endorsed by, or in any way officially connected with Physics Wallah, MP CPCT (MAP_IT), Staff Selection Commission (SSC), Railway Recruitment Board (RRB), Delhi Police, State High Courts, UPSSSC, or any government department or public body in India or any other country.
            </p>
            <p className="text-[11px] text-slate-300">
              Exam names, syllabi, and marks schemes are referenced purely for informational and mock preparation purposes. Candidates should always verify official notifications on the respective government recruiting body websites.
            </p>
          </div>
        </div>

        {/* Bottom Bar with Legal Links */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-300 gap-3">
          <p>© {new Date().getFullYear()} Typing Wallah. Practice Smart. Type Fast. Crack Your Exam.</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              {...makeLinkProps('privacy')}
              className="text-slate-200 hover:text-amber-300 focus-visible:text-amber-300 transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">•</span>
            <a
              {...makeLinkProps('terms')}
              className="text-slate-200 hover:text-amber-300 focus-visible:text-amber-300 transition-colors"
            >
              Terms & Conditions
            </a>
            <span aria-hidden="true">•</span>
            <a
              {...makeLinkProps('disclaimer')}
              className="text-slate-200 hover:text-amber-300 focus-visible:text-amber-300 transition-colors"
            >
              Legal Disclaimer
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
