import { ExamInfo } from '../types';
import { GlobalCountry } from './globalCountries';
import { getExamBenchmarkLabel, getExamNativeLabels } from './examNativeLabels';

/**
 * Country page local-language SEO content.
 * Har desh ke page par usi desh ki bhasha me ek chhota intro +
 * direct-answer FAQ, taaki local search (AEO/GEO) me page mile.
 * Benchmark hamesha exam record se aata hai — koi fake cutoff nahi.
 */
interface LocalCopy {
  lang: string;
  heading: string;
  intro: string;
}

const LOCAL_COPY: Record<string, LocalCopy> = {
  India: { lang: 'hi', heading: 'भारत के सरकारी टाइपिंग एग्ज़ाम', intro: 'CPCT, SSC, RRB, High Court और राज्य परीक्षाओं के लिए हिंदी (Mangal) और English टाइपिंग का मुफ़्त अभ्यास — बिना लॉगिन, असली एग्ज़ाम पैटर्न के साथ।' },
  Nepal: { lang: 'ne', heading: 'नेपालका सरकारी टाइपिङ परीक्षा', intro: 'लोक सेवा आयोग (Lok Sewa) का लागि नेपाली (देवनागरी) र English टाइपिङ अभ्यास — Kharidar, Nayab Subba र Computer Operator का लागि निःशुल्क मक टेस्ट।' },
  Pakistan: { lang: 'ur', heading: 'پاکستان کے سرکاری ٹائپنگ امتحانات', intro: 'FPSC اور PPSC کے لیے English ٹائپنگ کی مفت مشق — LDC، UDC اور Stenotypist کے پیٹرن کے ساتھ، بغیر سائن اپ۔' },
  Bangladesh: { lang: 'bn', heading: 'বাংলাদেশের সরকারি টাইপিং পরীক্ষা', intro: 'BPSC Computer Operator ও Stenotypist পদের জন্য English টাইপিং অনুশীলন — বিনামূল্যে, সাইন আপ ছাড়াই।' },
  UAE: { lang: 'ar', heading: 'اختبارات الطباعة الحكومية في الإمارات', intro: 'تدريب مجاني على الطباعة بالعربية والإنجليزية لوظائف الإدارة والمستندات القانونية في الإمارات — بدون تسجيل.' },
  'Saudi Arabia': { lang: 'ar', heading: 'اختبارات الطباعة في السعودية', intro: 'تدريب مجاني على الطباعة بالإنجليزية لوظائف الإدارة وإدخال البيانات والسكرتارية في السعودية — بدون تسجيل.' },
  Egypt: { lang: 'ar', heading: 'اختبارات الطباعة في مصر', intro: 'تدريب مجاني على الطباعة بالإنجليزية لوظائف الإدارة وإدخال البيانات والسكرتارية في مصر — بدون تسجيل.' },
  Germany: { lang: 'de', heading: 'Tastschreiben für deutsche Prüfungen', intro: 'Kostenloses Tastschreib-Training für IHK Büromanagement und Justiz-Schreibkraft — mit Anschlägen pro Minute und Fehlerquote.' },
  France: { lang: 'fr', heading: 'Tests de dactylographie en France', intro: 'Entraînement gratuit à la frappe pour adjoint administratif, greffier et secrétariat médical — clavier AZERTY, sans inscription.' },
  Japan: { lang: 'ja', heading: '日本のタイピング検定対策', intro: '日本語ワープロ検定と文章入力スピード認定の無料練習 — 文字数とミス減点の公式基準で採点します。' },
  Korea: { lang: 'ko', heading: '한국 타자 자격증 연습', intro: '워드프로세서와 ITQ 한글 자격증을 위한 무료 타자 연습 — 분당 타수와 정확도를 측정합니다.' },
  Indonesia: { lang: 'id', heading: 'Tes mengetik CPNS Indonesia', intro: 'Latihan mengetik gratis Bahasa Indonesia untuk CPNS dan transkrip pengadilan — tanpa daftar, dengan timer pola ujian.' },
  Malaysia: { lang: 'ms', heading: 'Ujian menaip SPA Malaysia', intro: 'Latihan menaip percuma Bahasa Melayu dan English untuk Pembantu Tadbir SPA — tanpa pendaftaran.' },
  Italy: { lang: 'it', heading: 'Prove di dattilografia in Italia', intro: 'Allenamento gratuito di dattilografia per concorsi amministrativi — battute al minuto e precisione, senza registrazione.' },
  Spain: { lang: 'es', heading: 'Pruebas de mecanografía en España', intro: 'Práctica gratuita de mecanografía para oposiciones — pulsaciones netas por minuto con penalización por error.' },
  Brazil: { lang: 'pt', heading: 'Provas de digitação no Brasil', intro: 'Treino gratuito de digitação para concursos administrativos e escrivão — toques líquidos por minuto, sem cadastro.' },
  Thailand: { lang: 'th', heading: 'แบบทดสอบพิมพ์ดีดประเทศไทย', intro: 'ฝึกพิมพ์ภาษาไทยฟรีสำหรับเจ้าหน้าที่ธุรการ — คำนวณคำสุทธิตามสูตร ก.พ. ไม่ต้องสมัครสมาชิก' },
  Vietnam: { lang: 'vi', heading: 'Bài kiểm tra đánh máy Việt Nam', intro: 'Luyện đánh máy tiếng Việt miễn phí cho văn thư và thư ký y khoa — có dấu đầy đủ, không cần đăng ký.' },
  'Türkiye': { lang: 'tr', heading: 'Türkiye zabıt kâtibi klavye sınavı', intro: 'Zabıt kâtipliği için ücretsiz klavye uygulama sınavı — F klavye ve Q klavye, kayıt olmadan.' },
  'Sri Lanka': { lang: 'si', heading: 'ශ්‍රී ලංකා රජයේ යතුරුලියන විභාග', intro: 'අධිකරණ ලඝුලේඛක තනතුරු සඳහා නොමිලේ English යතුරුලියන පුහුණුව — ලියාපදිංචියකින් තොරව.' },
  Philippines: { lang: 'fil', heading: 'Typing test para sa Pilipinas', intro: 'Libreng typing practice para sa government clerk at BPO — may exam timer at WPM benchmark, walang sign-up.' }
};

export interface CountrySeoContent {
  lang: string;
  heading: string;
  intro: string;
  /** Direct-answer (AEO) opening, visible on page. Facts only from exam records. */
  quickAnswer: string;
  faqs: { q: string; a: string }[];
}

export function getCountrySeoContent(country: GlobalCountry, exams: ExamInfo[]): CountrySeoContent {
  const local = LOCAL_COPY[country.name];
  const names = exams.map((e) => e.name).join(', ');
  // Benchmark label already carries its language (e.g. "30 WPM English •
  // 25 WPM Nepali (Devanagari)") — never append "in <language>" after it.
  const benchmarkList = exams
    .map((e) => `${e.name}: ${getExamBenchmarkLabel(e)} (${e.durationMinutes} min)`)
    .join('; ');
  const keyboards = [...new Set(exams.map((e) => getExamNativeLabels(e).keyboard))].join(', ');
  const languages = [
    ...new Set(
      exams.flatMap((e) => {
        const labels = getExamNativeLabels(e);
        return labels.devanagariLanguage
          ? [labels.primaryLanguage, labels.devanagariLanguage]
          : [labels.primaryLanguage];
      })
    )
  ].join(' and ');
  const isNepal = country.name === 'Nepal';
  const faqs = [
    {
      q: `Which typing exams can I practice for ${country.name}?`,
      a: `TypingWallah has ${exams.length} free ${country.name} typing exam profile${exams.length === 1 ? '' : 's'}: ${names}. Each opens with its exam-pattern timer and benchmark.`
    },
    {
      q: `What typing speed is needed in ${country.name}?`,
      a: exams.length
        ? `Practice benchmarks by exam — ${benchmarkList}. Where there is no single national standard, the benchmark comes from published adverts and notices, so always verify the exact speed in your official advertisement.`
        : 'Verify the exact speed in your official advertisement or notice.'
    },
    {
      q: `Which keyboard and language should I practise for ${country.name} typing tests?`,
      a: `The ${country.name} profiles here use ${keyboards} for ${languages} typing. Check your vacancy notice for the exact layout used at your exam centre before the test.`
    },
    ...(isNepal
      ? [
          {
            q: 'What is the Lok Sewa Kharidar and Nayab Subba typing pattern?',
            a: 'In the computer skill test, Kharidar and Nayab Subba type a 150-word Devanagari text in 5 minutes and a 200-word English text in 5 minutes. Marks follow correct words per minute — (total words typed minus wrong words) divided by 5 — with full marks at 25 correct WPM in Devanagari and 30 correct WPM in English. Computer Operator uses longer texts: 200 words Devanagari and 225 words English, full marks at 35 and 40 correct WPM. Verify the pattern in your own vacancy notice and syllabus at psc.gov.np.'
          },
          {
            q: 'Preeti or Unicode — which Nepali layout should I practise?',
            a: 'The Lok Sewa syllabus says Devanagari typing without naming one layout, and centres vary: many use Preeti, others Unicode. TypingWallah practises Devanagari Unicode with Remington GAIL and InScript layouts. Check your notice, and also practise Preeti if your centre uses it.'
          },
          {
            q: 'How do I practise Nepal Lok Sewa typing free?',
            a: 'Open the Nepal Lok Sewa or Nepal Computer Operator profile above and run 5-minute sprints in both Nepali (Devanagari) and English — both sections carry marks. Accuracy first: a wrong word is deducted, so clean typing scores more than fast careless typing. The daily challenge and free typing speed test work as warm-ups.'
          }
        ]
      : []),
    {
      q: `Is ${country.name} typing practice free on TypingWallah?`,
      a: `Yes. Core practice for ${names} is free for guests with no sign-up. You get live WPM, accuracy, mistake analysis and a daily challenge.`
    }
  ];
  return {
    lang: local?.lang || 'en',
    heading: local?.heading || `${country.name} government typing exams`,
    intro:
      local?.intro ||
      `Free typing practice for ${country.name} government and workplace exams — ${names}. Exam-pattern timers, speed benchmarks and mistake scoring, no sign-up needed.`,
    quickAnswer: isNepal
      ? 'Quick answer: Lok Sewa Kharidar/Nayab Subba typing is 150 words Devanagari and 200 words English, 5 minutes each, scored by correct words per minute (full marks at 25 Devanagari and 30 English correct WPM). Computer Operator is 200/225 words with full marks at 35/40. Practise Devanagari Unicode here, check whether your centre uses Preeti, and verify your vacancy notice at psc.gov.np.'
      : exams.length
        ? `Quick answer: ${country.name} typing practice benchmarks — ${benchmarkList}. Keyboard: ${keyboards}. Practice is free without sign-up; verify the exact rules in your official advertisement.`
        : `Quick answer: free ${country.name} typing practice without sign-up; verify the exact rules in your official advertisement.`,
    faqs
  };
}
