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
  /** Official-source links shown on the page (Week 3 priority countries). */
  officialLinks?: { href: string; label: string }[];
}

interface CountryDeepening {
  quickAnswer: string;
  extraFaqs: { q: string; a: string }[];
  officialLinks: { href: string; label: string }[];
}

/**
 * Week 3 deepening (Philippines, USA, UK, Canada). Facts checked against
 * official sources on 31 Dec 2026: OPM secretary vacancy template (40 WPM,
 * 5-minute sample, three or fewer errors), RCMP CritiCall page (40 WPM,
 * under 5% errors), NHS Jobs person specifications (trust-set speeds).
 * Philippines: no single CSC typing-speed standard could be verified on
 * csc.gov.ph, so no CSC speed claim is made — agency/BPO screens control.
 */
const COUNTRY_DEEPENING: Record<string, CountryDeepening> = {
  Philippines: {
    quickAnswer:
      'Quick answer: the Philippines has no single national typing exam. Government clerk and encoder hiring is agency-by-agency (Civil Service eligibility is separate from any typing screen), and BPO employers set their own typing test by account — often a short 1-3 minute screen. Practise English QWERTY here at the disclosed practice benchmarks, build accuracy first, and always ask the agency or recruiter for the exact speed and test length for your post.',
    extraFaqs: [
      {
        q: 'Does the Civil Service Commission (CSC) set a typing speed for clerks?',
        a: 'TypingWallah could not verify a single CSC typing-speed standard on csc.gov.ph. The CSC runs Career Service eligibility examinations; whether a clerk or encoder post also has a typing screen, and at what speed, is set by the hiring agency or local government unit in its vacancy announcement. Treat any fixed "CSC typing speed" claim with caution and verify in your own announcement.'
      },
      {
        q: 'What typing speed do Philippines BPO companies ask for?',
        a: 'There is no industry-wide standard: each company and account sets its own passing score, and screens are often short (one to three minutes). Chat and email support usually needs faster, cleaner typing than voice accounts because you type while handling customers. Ask your recruiter for the exact speed, accuracy and test length, then practise 5-minute tests here to build stamina above a short screen.'
      },
      {
        q: 'How should I practise for a Philippines clerk or BPO typing test?',
        a: 'Use the Philippines Govt Clerk and Philippines BPO profiles above for 5-minute English QWERTY practice, plus the 15/30/60-second speed test to simulate short employer screens. Accuracy matters as much as speed in chat, email and data-entry work, so fix weak keys with the Weak-Key Drill before chasing higher WPM.'
      }
    ],
    officialLinks: [
      { href: 'https://csc.gov.ph', label: 'Verify eligibility at Civil Service Commission (csc.gov.ph)' }
    ]
  },
  USA: {
    quickAnswer:
      'Quick answer: for US federal secretary and clerical roles, the Office of Personnel Management (OPM) standard vacancy template asks for at least 40 words per minute based on a 5-minute sample with three or fewer errors, and applicants may self-certify that speed. 911 dispatcher typing bars are set agency by agency. Practise 5-minute English QWERTY tests here and verify the exact requirement in your USAJobs announcement.',
    extraFaqs: [
      {
        q: 'What typing speed does a US federal clerk or secretary need?',
        a: 'The OPM standard governmentwide vacancy announcement template for Secretary (GS-0318-05) states: type at least 40 words per minute, based on a 5-minute sample with three or fewer errors, with self-certification allowed. Individual USAJobs announcements control, so read yours for the exact proof the hiring agency accepts.'
      },
      {
        q: 'Is there one official USA typing test or certificate?',
        a: 'No. Federal agencies hire through USAJobs announcements, and 911/public-safety dispatch centres set their own keyboarding bars, often inside a wider assessment battery. TypingWallah is independent free practice, not an OPM test or certificate.'
      },
      {
        q: 'How should I practise for a USA clerical or dispatcher typing test?',
        a: 'Run the USA Federal Clerk profile as 5-minute tests and aim to finish with three or fewer errors, not just 40 WPM. For dispatch roles, add short speed-test sprints for data-entry pace. Use the WPM calculator to check net speed after errors.'
      }
    ],
    officialLinks: [
      { href: 'https://www.opm.gov', label: 'Verify at US Office of Personnel Management (opm.gov)' },
      { href: 'https://www.usajobs.gov', label: 'Check your announcement on USAJobs' }
    ]
  },
  UK: {
    quickAnswer:
      'Quick answer: the UK has no single national typing exam. NHS trusts state the required speed in each person specification on NHS Jobs — published examples include 40-50 words per minute at 90% accuracy as essential (over 50 WPM at 95% desirable) and 50-60 WPM as desirable for medical secretary posts. Audio typing is a separate skill from copy typing. Practise English QWERTY here and verify your exact advert.',
    extraFaqs: [
      {
        q: 'What typing speed does an NHS medical secretary need?',
        a: 'It depends on the trust and post. One published NHS Jobs person specification lists 40-50 words per minute with 90% accuracy as essential and over 50 WPM with at least 95% accuracy as desirable; another lists an average of at least 50-60 WPM as desirable. Your own advert on NHS Jobs is the authority.'
      },
      {
        q: 'Is audio typing the same as copy typing?',
        a: 'No. NHS medical secretary and legal secretary roles often test audio typing from dictation, which adds listening and medical or legal vocabulary to keyboard speed. TypingWallah practises copy typing, which builds the underlying speed and accuracy; treat dictation as a separate skill to train.'
      },
      {
        q: 'How should I practise for a UK secretary or call-handler typing test?',
        a: 'Use the UK NHS Medical Secretary, UK Legal Secretary and UK Police Call Handler profiles above at their disclosed practice benchmarks, in 5-minute English tests. Police forces set their own figures, so train accuracy under time pressure and verify your force vacancy notice.'
      }
    ],
    officialLinks: [
      { href: 'https://www.jobs.nhs.uk', label: 'Verify your person specification on NHS Jobs' }
    ]
  },
  Canada: {
    quickAnswer:
      'Quick answer: Canada has no single national typing exam — each department and centre sets its bar in the job poster. The RCMP 9-1-1 Police Dispatcher process uses the CritiCall exam and requires typing 40 words per minute with less than 5% error rate. Federal secretary and bilingual posts state their own requirements on GC Jobs, and bilingual roles may also test French. Practise English QWERTY here and verify your exact poster.',
    extraFaqs: [
      {
        q: 'What typing speed does an RCMP 9-1-1 dispatcher need?',
        a: 'The RCMP application process page states the CritiCall skill test requires typing 40 words per minute with less than 5% error rate, as one of 8 modules taking about 60-90 minutes in total. The RCMP also warns that over half of applicants do not pass CritiCall because of the typing requirement, so train accuracy at 40 WPM, not speed alone.'
      },
      {
        q: 'Is there one official Canada typing exam?',
        a: 'No. Federal departments hire through GC Jobs posters, RCMP and municipal 911 centres run their own assessment process, and health authorities set medical transcription requirements locally. Each poster or process page states the exact speed and format.'
      },
      {
        q: 'How should I practise for a Canada dispatcher or secretary typing test?',
        a: 'Use the Canada 911 Call Taker and Canada Federal Secretary profiles above in 5-minute English tests, aiming for 40 WPM with under 5% errors. If your poster is bilingual, also prepare for French typing, and verify the language requirement before you apply.'
      }
    ],
    officialLinks: [
      { href: 'https://rcmp.ca/en/bc/careers/9-1-1-police-dispatchers/application-process', label: 'Verify at RCMP 9-1-1 dispatcher process (rcmp.ca)' }
    ]
  }
};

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
  const deepening = COUNTRY_DEEPENING[country.name];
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
    ...(deepening ? deepening.extraFaqs : []),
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
    quickAnswer: deepening
      ? deepening.quickAnswer
      : isNepal
      ? 'Quick answer: Lok Sewa Kharidar/Nayab Subba typing is 150 words Devanagari and 200 words English, 5 minutes each, scored by correct words per minute (full marks at 25 Devanagari and 30 English correct WPM). Computer Operator is 200/225 words with full marks at 35/40. Practise Devanagari Unicode here, check whether your centre uses Preeti, and verify your vacancy notice at psc.gov.np.'
      : exams.length
        ? `Quick answer: ${country.name} typing practice benchmarks — ${benchmarkList}. Keyboard: ${keyboards}. Practice is free without sign-up; verify the exact rules in your official advertisement.`
        : `Quick answer: free ${country.name} typing practice without sign-up; verify the exact rules in your official advertisement.`,
    faqs,
    ...(deepening ? { officialLinks: deepening.officialLinks } : {})
  };
}
