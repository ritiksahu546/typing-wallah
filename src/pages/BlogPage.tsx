import React, { useState } from 'react';
import { ActivePage, BlogPost } from '../types';
import { BLOG_POSTS } from '../data/blogs';
import { BLOG_HUB_FAQS } from '../data/seoContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { BookOpen, Clock, ArrowRight, Search } from 'lucide-react';

interface BlogPageProps {
  onSelectPost: (post: BlogPost) => void;
  onNavigate: (page: ActivePage) => void;
}

export const BlogPage: React.FC<BlogPageProps> = ({
  onSelectPost,
  onNavigate
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    'All',
    'CPCT',
    'SSC',
    'Railway',
    'Hindi Typing',
    'English Typing',
    'Typing Tips',
    'Exam Updates',
    'Keyboard Layouts'
  ];

  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesCat = selectedCategory === 'All' || post.category === selectedCategory;
    const matchesQuery =
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, page: ActivePage) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      onNavigate(page);
    }
  };

  return (
    <div id="blog-root" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: 'Home', page: 'home' },
          { label: 'Blog & Exam Guides' }
        ]}
        onNavigate={onNavigate}
      />
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 text-xs font-bold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5 text-blue-300" />
          <span>Typing Guides & Knowledge Base</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight">
          Typing Wallah Blog &amp; Exam Guides
        </h1>

        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          Practical guides on Indian government typing exam syllabi, Mangal InScript vs. Remington GAIL keyboard layouts, SSC CGL DEST 2,000 key-depression formulas, MP CPCT qualifying benchmarks, and backspace pacing rules.
        </p>
      </div>

      {/* Category Filters & Search */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 w-full md:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search guides & exam tips..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-600 dark:placeholder-slate-400 focus:outline-hidden focus:border-blue-600"
          />
        </div>
      </div>

      {/* Blog Cards Grid — semantic crawlable <article> + <a href> */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredPosts.map((post) => (
          <article
            key={post.id}
            className="bg-white rounded-3xl border border-slate-200 shadow-xs hover:shadow-md hover:border-blue-300 transition-all group"
          >
            <a
              href={`/blog/${post.slug}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                  e.preventDefault();
                  onSelectPost(post);
                }
              }}
              className="p-6 flex flex-col justify-between h-full space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-blue-50 text-blue-700">
                    {post.category}
                  </span>
                  <span className="flex items-center space-x-1 text-slate-400">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{post.readTime}</span>
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                  {post.title}
                </h2>

                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {post.summary}
                </p>

                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-semibold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {post.author} • {post.date}
                </span>
                <span className="font-bold text-blue-600 flex items-center space-x-1 group-hover:translate-x-1 transition-transform">
                  <span>Read Full Article</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </a>
          </article>
        ))}
      </div>

      {/* Practice Simulators Quick Links */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
        <div className="space-y-1">
          <h2 className="text-lg font-black text-slate-900">
            Put These Exam Rules Into Daily Practice
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Apply the pacing, keyboard layout, and mistake-minimization strategies from our articles directly inside our free exam-pattern typing simulators.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 text-xs font-bold">
          <a
            href="/typing-test"
            onClick={(e) => handleNavClick(e, 'typing-test')}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            Online Typing Test Simulator
          </a>
          <a
            href="/mp-cpct-typing-test"
            onClick={(e) => handleNavClick(e, 'cpct')}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
          >
            MP CPCT Typing Portal
          </a>
          <a
            href="/hindi-typing-test"
            onClick={(e) => handleNavClick(e, 'hindi-typing')}
            className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors"
          >
            Hindi Mangal (Remington GAIL &amp; InScript)
          </a>
          <a
            href="/english-typing-test"
            onClick={(e) => handleNavClick(e, 'english-typing')}
            className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 transition-colors"
          >
            English Typing Test (SSC DEST)
          </a>
          <a
            href="/learn-touch-typing"
            onClick={(e) => handleNavClick(e, 'touch-typing')}
            className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 transition-colors"
          >
            92-Lesson Touch Typing Course
          </a>
          <a
            href="/exams"
            onClick={(e) => handleNavClick(e, 'exams')}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors"
          >
            All 142 Exam Patterns
          </a>
        </div>
      </section>

      {/* Preparation FAQs */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Typing Exam Preparation Frequently Asked Questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BLOG_HUB_FAQS.map((faq, idx) => (
            <article
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-xs"
            >
              <h3 className="text-sm sm:text-base font-bold text-slate-900">{faq.question}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
