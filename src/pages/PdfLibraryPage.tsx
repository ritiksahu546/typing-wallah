import React, { useMemo } from 'react';
import { Download, FileText, Keyboard, Printer, CalendarDays, Languages } from 'lucide-react';
import { ActivePage, ExamId } from '../types';
import { PASSAGES_DATA } from '../data/passages';

interface PdfLibraryPageProps {
  onNavigate: (page: ActivePage, examId?: ExamId) => void;
}

/** Minimal dependency-free PDF writer (ASCII text, Helvetica). Hindi packs
 *  use the browser print route so Devanagari renders with system fonts. */
function buildSimplePdf(title: string, lines: string[]): Blob {
  const esc = (s: string) =>
    s.replace(/[^\x20-\x7E]/g, '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const wrap = (text: string, width = 92): string[] => {
    const out: string[] = [];
    for (const para of text.split('\n')) {
      let line = '';
      for (const word of para.split(/\s+/).filter(Boolean)) {
        if ((line + ' ' + word).trim().length > width) { out.push(line.trim()); line = word; }
        else line += ' ' + word;
      }
      out.push(line.trim());
    }
    return out;
  };
  const all = [title, 'TypingWallah - typingwallah.co.in - Free practice material', '', ...lines.flatMap((l) => wrap(l))];
  const perPage = 46;
  const pages: string[][] = [];
  for (let i = 0; i < all.length; i += perPage) pages.push(all.slice(i, i + perPage));
  const objects: string[] = [];
  const pageIds: number[] = [];
  let nextId = 3;
  const contentIds: number[] = [];
  pages.forEach(() => { pageIds.push(nextId++); contentIds.push(nextId++); });
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
  pages.forEach((pageLines, idx) => {
    const stream = [
      'BT /F1 13 Tf 48 792 Td 16 TL',
      ...pageLines.map((l, i) => `${i === 0 ? '' : 'T* '}(${esc(l)}) Tj`),
      'ET'
    ].join('\n');
    objects[pageIds[idx]] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents ${contentIds[idx]} 0 R /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> >>`;
    objects[contentIds[idx]] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });
  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let id = 1; id < nextId; id++) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${nextId}\n0000000000 65535 f \n`;
  for (let id = 1; id < nextId; id++) pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${nextId} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const PdfLibraryPage: React.FC<PdfLibraryPageProps> = ({ onNavigate }) => {
  const cpctEnglish = useMemo(
    () => PASSAGES_DATA.filter((p) => p.language === 'english' && !p.isPro && (p.examId === 'cpct' || p.targetExams?.includes('cpct'))),
    []
  );
  const cpctHindi = useMemo(
    () => PASSAGES_DATA.filter((p) => p.language === 'hindi' && !p.isPro && (p.examId === 'cpct' || p.targetExams?.includes('cpct'))),
    []
  );

  const downloadEnglishPack = () => {
    const lines: string[] = [];
    cpctEnglish.forEach((p, i) => {
      lines.push(`Passage ${i + 1}: ${p.title} (${p.wordCount} words)`, p.content, '');
    });
    downloadBlob(buildSimplePdf('CPCT English Typing Practice Passages', lines), 'typingwallah-cpct-english-passages.pdf');
  };

  const printHindiPack = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    const body = cpctHindi
      .map((p, i) => `<h2>गद्यांश ${i + 1}: ${p.title} (${p.wordCount} शब्द)</h2><p>${p.content}</p>`)
      .join('');
    w.document.write(
      `<!doctype html><html lang="hi"><head><meta charset="utf-8"><title>CPCT Hindi Typing Practice Passages - TypingWallah</title>` +
      `<style>body{font-family:system-ui,sans-serif;max-width:760px;margin:32px auto;padding:0 20px;line-height:1.9}h1{font-size:22px}h2{font-size:16px;margin-top:28px}p{font-size:15px}</style></head>` +
      `<body><h1>CPCT हिंदी टंकण अभ्यास गद्यांश</h1><p>TypingWallah - typingwallah.co.in - मुफ़्त अभ्यास सामग्री। Print dialog में "Save as PDF" चुनें।</p>${body}</body></html>`
    );
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 350);
  };

  const downloadKeyboardChart = () => {
    downloadBlob(
      buildSimplePdf('Keyboard Practice Chart - TypingWallah', [
        'HOME ROW (fingers rest here):  A S D F   J K L ;',
        'Left hand:  A=Little  S=Ring  D=Middle  F=Index (feel the bump on F)',
        'Right hand: J=Index (feel the bump on J)  K=Middle  L=Ring  ;=Little',
        'Thumbs: Space bar only. Eyes on the passage, never on the keys.',
        '',
        'HINDI LAYOUT DRILLS (Mangal Unicode output)',
        'Remington GAIL / Kruti Dev visual typing: press i-matra key BEFORE the consonant.',
        'Example drill: f + d = ki (as in kisan). Practice: ki, ti, ni, mi, si, di.',
        'Half letter + full letter makes a conjunct. Drill common conjuncts slowly first, then with a timer.',
        'InScript: matra keys follow the Devanagari order; practice one row at a time.',
        '',
        'DAILY DRILL (10 minutes)',
        '2 min home row words | 3 min difficult letters | 5 min timed passage.',
        'Accuracy first: aim 95%+ before chasing speed. Net speed decides CPCT qualification.',
        'Practice free at typingwallah.co.in - Hindi Mangal, Remington GAIL, InScript and Kruti Dev layouts.'
      ]),
      'typingwallah-keyboard-practice-chart.pdf'
    );
  };

  const downloadPlan = () => {
    const weeks = [
      'WEEK 1 - Accuracy base: 15 min daily. Home row + easy passages. Target 95% accuracy, no timer pressure first 3 days.',
      'WEEK 2 - Exam format: 5-minute tests daily in Hindi and English. Note net WPM after mistakes. Fix your 5 weakest keys.',
      'WEEK 3 - Full mocks: 15-minute CPCT-format tests on alternate days. Practice official mode without pause.',
      'WEEK 4 - Revision: daily challenge + mistake-only practice. One full mock every second day. Sleep well before exam day.',
      '',
      'CPCT QUALIFYING TARGETS (official): English 30 NWPM, Hindi 20 NWPM.',
      'Qualification is on net words per minute - clean typing beats fast, error-filled typing.',
      'Free mocks, daily passage and mistake analysis: typingwallah.co.in/mp-cpct-typing-test'
    ];
    downloadBlob(buildSimplePdf('CPCT 30-Day Typing Practice Plan', weeks), 'typingwallah-cpct-30-day-plan.pdf');
  };

  const cards = [
    {
      icon: FileText, title: 'CPCT English Passages PDF',
      desc: `${cpctEnglish.length} free English practice passages for MP CPCT in one downloadable PDF. Original TypingWallah practice text.`,
      action: downloadEnglishPack, label: 'Download PDF'
    },
    {
      icon: Languages, title: 'CPCT Hindi Passages (Mangal)',
      desc: `${cpctHindi.length} free Hindi Mangal Unicode passages. Opens a print view - choose "Save as PDF" to keep the file.`,
      action: printHindiPack, label: 'Print / Save PDF'
    },
    {
      icon: Keyboard, title: 'Keyboard Practice Chart',
      desc: 'Home-row finger chart plus Hindi layout drills for Remington GAIL, InScript and Kruti Dev practice.',
      action: downloadKeyboardChart, label: 'Download PDF'
    },
    {
      icon: CalendarDays, title: 'CPCT 30-Day Practice Plan',
      desc: 'Week-by-week plan from accuracy basics to full 15-minute official-format mocks before the exam.',
      action: downloadPlan, label: 'Download PDF'
    }
  ];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
          Free Typing PDF Library
        </h1>
        <p className="text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          Download free CPCT Hindi and English typing practice passages, a keyboard practice chart,
          and a 30-day practice plan. No login needed - share these PDFs with your study group on
          WhatsApp or Telegram, and practice the same passages with a live timer on TypingWallah.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {cards.map((card) => (
          <article
            key={card.title}
            className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 space-y-3 shadow-sm"
          >
            <card.icon className="w-8 h-8 text-blue-600" aria-hidden="true" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{card.title}</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{card.desc}</p>
            <button
              type="button"
              onClick={card.action}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 text-sm transition-colors"
            >
              {card.label.includes('Print') ? <Printer className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              {card.label}
            </button>
          </article>
        ))}
      </section>

      <section className="rounded-2xl bg-slate-100 dark:bg-slate-800/60 p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">PDF ke baad timer ke saath practice karo</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          PDF padhkar practice karna achha hai, lekin exam me speed timer ke saath banti hai.
          CPCT official format (English 30 NWPM, Hindi 20 NWPM) me free mock do aur apni
          galtiyon ki report dekho - bina login ke.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('cpct-portal')}
            className="rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold px-4 py-2.5 text-sm"
          >
            MP CPCT Typing Test
          </button>
          <button
            type="button"
            onClick={() => onNavigate('passages')}
            className="rounded-xl border border-slate-300 dark:border-slate-600 font-semibold px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100"
          >
            Passage Library
          </button>
        </div>
      </section>
    </main>
  );
};
