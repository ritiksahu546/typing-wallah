import { ExamId, TypingMetrics } from '../types';
import { EXAMS_DATA } from '../data/exams';
import { getExamScoringRule } from '../data/examScoringRules';

/**
 * Splits a string into Unicode grapheme clusters (handling Devanagari base characters + matras/halant/nukta)
 * with graceful fallback if Intl.Segmenter is unavailable.
 */
export function splitGraphemes(text: string): string[] {
  const normalized = (text || '').normalize('NFC');
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new (Intl as any).Segmenter('hi', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(normalized), (s: any) => s.segment);
  }
  return Array.from(normalized);
}

/**
 * Official & Site Standard Scoring Formulas Documented per Exam Mode (All 69 Exams):
 */
export const EXAM_SCORING_DOCUMENTATION: Record<string, string> = {
  general: 'Site Standard Net WPM: Gross WPM = (Chars/5)/Min, Net WPM = Gross WPM - (Mistake Words/Min)',
  'ssc-chsl': 'SSC CHSL Tier-II (Official): Full & Half Mistakes, 10,500 KDPH (Eng) / 9,000 KDPH (Hin), <=7% error',
  'ssc-cgl-dest': 'SSC CGL DEST (Official): 2,000 Key Depressions in 15 min (8,000 KDPH), Full & Half Mistakes, <=5% error',
  'ssc-selection-post': 'SSC Selection Post (Official SSC Norms): Full & Half Mistakes, 10,500 KDPH (Eng) / 9,000 KDPH (Hin), <=7% error',
  'ssc-steno': 'SSC Stenographer (Official Mistake Rules): Full & Half Mistakes, <=5% (Grade C) / <=7% (Grade D)',
  'rrb-ntpc': 'RRB NTPC (Official): 5% of total words allowed free; excess mistakes penalized at 10x words deducted',
  cpct: 'MP CPCT (Official MAP_IT): NWPM = Correct Words / Time Taken (min); English >=30 NWPM / Hindi >=20 NWPM = 50% scaled score, language-wise scaled brackets up to 100%; no separate accuracy/error % cutoff',
  'patna-hc': 'Patna High Court (Official Cutoffs): >=40 WPM (Eng) / >=30 WPM (Hin), >=90% accuracy, 1 Error = 1 Word',
  'high-court': 'Judicial High Court (Site Standard): >=35 WPM (Eng) / >=30 WPM (Hin), >=90% accuracy, Backspace locked in Exam Mode',
  'supreme-court-jca': 'Supreme Court JCA (Official Cutoffs): >=35 WPM English with strict <=3.0% maximum mistake limit',
  'bssc-bihar': 'Bihar BSSC (Official Cutoffs): >=35 WPM (Eng) / >=30 WPM (Hin) with strict <=2.0% mistake cutoff',
  dsssb: 'DSSSB LDC/Jr Asst (Official Cutoffs): >=35 WPM (10,500 KDPH Eng) / >=30 WPM (9,000 KDPH Hin), <=5.0% error',
  'delhi-police-hcm': 'Delhi Police HCM (Official 25-Mark Brackets): >=30 WPM (Eng) / >=25 WPM (Hin); up to 25 merit marks at 50+ WPM',
  upsssc: 'UPSSSC Jr Asst (Official Cutoffs): >=30 WPM (Eng) & >=25 WPM (Hin) in 5-min sessions, >=85% accuracy',
  'state-gov': 'State Secretariat & Ministerial (Site Standard): >=30 WPM (Eng) / >=25 WPM (Hin), <=8% error limit',
  'autonomous-inst': 'AIIMS & Autonomous JAA (Site Standard NTA Pattern): >=35 WPM (10,500 KDPH Eng) / >=30 WPM (Hin), <=7% error',
  'nepal-lok-sewa': 'Nepal Lok Sewa (Official Syllabus): Correct WPM = (Typed - Wrong Words) / 5 min; full marks 25 Devanagari / 30 English correct WPM',
  'pakistan-fpsc': 'Pakistan FPSC (Advertisement-specific): LDC/UDC about 30 WPM English; Stenotypist about 40 WPM typing + 80 WPM shorthand; Net WPM site-standard evaluation',
  'pakistan-ppsc': 'Pakistan PPSC (Advertisement-specific): Junior Clerk about 25 WPM English on computer; Net WPM site-standard evaluation',
  'bangladesh-bpsc': 'Bangladesh BPSC (Circular-specific): Computer Operator/Stenotypist about 30 WPM English and 25 WPM Bangla; Office Assistant about 20 WPM in both; Net WPM site-standard evaluation',
  'usa-federal-clerk': 'USA Federal Clerk (OPM Standard): 40 WPM on a 5-minute sample with three or fewer errors',
  'usa-california': 'USA California (CalHR): minimum 40 WPM on a 5-minute proctored certificate test, honoured four years; practice here is not a certificate',
  'sri-lanka-stenographer': 'Sri Lanka Labour Tribunal Stenographer (Ministry of Justice Notice 2023): English typewriting approx. 600 words in 20 minutes at 30 WPM, 100 marks, 40 percent pass; Sinhala/Tamil approx. 400 words at 20 WPM; shorthand separate',
  'canada-federal-secretary': 'Canada Federal Secretary (Government of Canada Classification): minimum 40 WPM with maximum 5 percent error rate; duration/format per GC Jobs poster, French may be required for bilingual posts',
  'uk-nhs-medical-secretary': 'UK NHS Medical Secretary (Trust Person Specification): commonly 50-60 WPM, often audio typing; no single national test, practice benchmark 50 WPM at 95 percent accuracy',
  'uk-police-call-handler': 'UK Police Call Handler (Force Selection): published figures commonly 26-35 WPM, sometimes with accuracy condition; no single national test, practice benchmark 35 WPM at 90 percent accuracy',
  'australia-aps-admin': 'Australia APS Admin (Agency Selection): most APS roles do not test typing, admin roles that do commonly expect 40-60 WPM in the APSJobs job pack; no single national test, practice benchmark 40 WPM at 95 percent accuracy',
  'australia-court-transcription': 'Australia Court Transcription (Court/Contractor Selection): SA Audio Reporter 70-80 WPM at 98 percent accuracy, NSW Sound Reporter minimum 50 WPM, contractors commonly 75 WPM; no single national test, practice benchmark 70 WPM at 98 percent accuracy',
  'philippines-govt-clerk': 'Philippines Govt Clerk (Agency Hiring): CSC exam itself has no typing module, agencies/LGUs that test clerk and encoder hiring commonly use 30-40 WPM; practice benchmark 35 WPM at 95 percent accuracy',
  'philippines-bpo': 'Philippines BPO (Employer Screen): no single industry standard, voice 30-35 WPM, chat/email 40-50 WPM, data entry 35-50 WPM; practice benchmark 40 WPM at 95 percent accuracy',
  'uae-admin-document-controller': 'UAE Admin / Document Controller (Employer Hiring): no single national typing exam, administration/data entry commonly 35-45 WPM English, typist posts commonly 40-50 WPM, Arabic around 30 WPM where bilingual; practice benchmark 40 WPM English at 95 percent accuracy, Arabic planned later',
  'malaysia-spa-pembantu-tadbir': 'Malaysia SPA Pembantu Tadbir (SPA + JPA): SPA sets no typing speed to apply, JPA service exam transcript 20 WPM with at most 4 percent errors, notes 30 WPM; practice benchmark 30 WPM Bahasa Melayu + English at 96 percent accuracy',
  'south-africa-dpsa-admin': 'South Africa DPSA Admin Clerk / Data Capturer (Advert-Set): no single national typing exam, administration commonly 35-45 WPM where printed, data capturing up to about 55 WPM, some posts supervised certificate; practice benchmark 40 WPM English at 95 percent accuracy, Afrikaans/isiZulu planned later',
  'south-africa-ocj-court-typist': 'South Africa OCJ Court Typist (Advert-Printed): Grade 12 plus typing at 35 WPM for court orders and documents, some posts dictaphone typing; practice benchmark 35 WPM English at 95 percent accuracy',
  'singapore-public-service-admin': 'Singapore Public Service Admin Support (Agency-Set): no centralised typing exam, Careers@Gov adverts ask MS Office proficiency and records management, admin employers commonly expect 40-50 WPM; practice benchmark 40 WPM English at 95 percent accuracy, Mandarin/Malay/Tamil planned later',
  'singapore-banking-customer-ops': 'Singapore Banking / Customer Operations (Employer-Screened): no single industry exam, banking and customer support commonly prefer 50-60 WPM; practice benchmark 50 WPM English at 95 percent accuracy',
  'ireland-public-service-clerical': 'Ireland Public Service Clerical Officer (Employer-Expected): no national typing standard, publicjobs clerical competitions generally use aptitude tests and interview, clerical employers commonly expect 35-50 WPM where typing is checked; practice benchmark 40 WPM English at 95 percent accuracy, Irish (Gaeilge) planned later',
  'ireland-hse-medical-legal-secretary': 'Ireland HSE Medical / Legal Secretary (Employer-Set): no national exam, audio typing commonly 50-60+ WPM set by employer; practice benchmark 50 WPM English copy typing at 95 percent accuracy, audio practice planned later',
  'new-zealand-public-service-admin': 'New Zealand Public Service Admin (Employer-Expected): no national typing test, agencies recruit separately and position descriptions on NZ Government Jobs state any skills test, admin employers commonly look for 40-55 WPM where typing is checked; practice benchmark 40 WPM English at 95 percent accuracy, te reo Maori planned later',
  'new-zealand-health-medical-secretary': 'New Zealand Health Medical Secretary (Employer-Set): no national exam, advert-printed examples 50 WPM or more essential and at least 60 WPM at 95 percent accuracy; practice benchmark 50 WPM English copy typing at 95 percent accuracy, audio practice planned later',
  'saudi-admin-data-entry': 'Saudi Arabia Admin / Data Entry (Employer-Expected): no published national typing standard verified, advertisements including on Jadarat state their own requirement, admin and data entry employers commonly expect 35-40 WPM; practice benchmark 40 WPM English at 95 percent accuracy, Arabic planned later',
  'saudi-bilingual-secretary-document-controller': 'Saudi Bilingual Secretary / Document Controller (Employer-Expected): no published national standard verified, bilingual roles commonly expect 40-50 WPM English with 95 percent accuracy alongside Arabic; practice benchmark 45 WPM English copy typing at 95 percent accuracy, Arabic planned later',
  'germany-ihk-tastschreiben': 'Germany IHK Tastschreiben / Büromanagement (10-Minuten-Abschrift Tradition): no single national typing exam, counted in Anschläge per minute with strict error quotient, IHK München floor 1,200 Anschläge in 10 minutes at most 0.36 percent errors on PC, office employers commonly expect 200-250 Anschläge/min; practice benchmark 40 WPM (about 200 Anschläge/min) German copy typing at 95 percent accuracy, QWERTZ recommended',
  'germany-justiz-schreibkraft': 'Germany Justiz / Schreibkraft (Employer-Set): no single national exam, Justiz and Kanzlei employers commonly expect 250-350 Anschläge/min at very high accuracy; practice benchmark 50 WPM (about 250 Anschläge/min) German copy typing at 95 percent accuracy, QWERTZ recommended',
  'france-adjoint-administratif': 'France Adjoint Administratif (Concours Bureautique): no published typing speed, territorial épreuve pratique de bureautique 15 minutes coefficient 1 checking word processing, spreadsheet and IT; practice benchmark 40 WPM French at 95 percent accuracy, AZERTY recommended',
  'france-greffier-secretariat': 'France Greffier / Secrétariat (Employer-Set): no single national exam, secretarial employers commonly expect 45-60 WPM accuracy first; practice benchmark 50 WPM French copy typing at 95 percent accuracy, AZERTY recommended',
  'japan-nihongo-wapro-kentei': 'Japan Nihongo Wapro Kentei (Official): 10-minute speed test counted in Japanese characters, Grade 2 = 500 characters with 3 deducted per mistake, plus 20-minute document-making test; practice benchmark Grade 2 (50 characters a minute, 10 WPM equivalent), spaced-phrase passages',
  'japan-bunsho-nyuryoku-speed': 'Japan Bunsho Nyuryoku Speed (Official): 10-minute pure input test certified by net characters, Grade 2 = 600 net characters with 1 deducted per error; practice benchmark Grade 2 (60 characters a minute, 12 WPM equivalent), spaced-phrase passages',
  'korea-word-processor': 'Korea Word Processor 워드프로세서 (KCCI): written 60 questions/60 minutes plus practical document editing 30 minutes at 80 points, no published keystroke cutoff; practice benchmark 350 keystrokes a minute (타수, about 140 Hangul syllables a minute, 35 WPM equivalent), Dubeolsik layout',
  'korea-itq-hangul': 'Korea ITQ Hangul (KPC): practical-only subjects scored out of 500, Grade A from 400, no published keystroke cutoff; practice benchmark 400 keystrokes a minute (타수, about 160 Hangul syllables a minute, 40 WPM equivalent), Dubeolsik layout',
  'indonesia-cpns-admin': 'Indonesia CPNS Agency Admin (BKN Framework, Instansi SKB): no single national typing exam, typing only where an instansi sets a practical computer test in its petunjuk teknis; practice benchmark 35 WPM Bahasa Indonesia at 95 percent accuracy',
  'indonesia-court-transcriber': 'Indonesia Court Transcriber (Mahkamah Konstitusi Evidence): mkri.id April 2024 ad hoc transcribers needed at least 350 characters a minute, about 70 WPM equivalent, not a national court standard; practice benchmark 70 WPM Bahasa Indonesia copy typing at 95 percent accuracy, audio planned later',
  'italy-concorso-amministrativo': 'Italy Concorso Amministrativo (Bando-Set Practical): no single national typing threshold, every bando sets duration, battute counting and penalties, most concorsi test practical IT and videoscrittura; practice benchmark 200 battute a minute (40 WPM equivalent, 1 parola about 5 battute) Italian at 95 percent accuracy',
  'italy-assemblea-segreteria': 'Italy Assemblea Segreteria (Bando Evidence): Assemblea Regionale Siciliana 2023 practical copied about 1,340 battute in 5 minutes, two attempts best valid, about 270 battute a minute finish pace, not a national standard; practice benchmark 275 battute a minute (55 WPM equivalent) Italian at 95 percent accuracy',
  'spain-cortes-generales': 'Spain Cortes Generales Administrativo (BOE-A-2025-13262): 10-minute transcription at minimum 250 net pulsaciones a minute (2,500 total), each erroneous pulsación penalises 5 pulsaciones, errors max 3 percent of gross; practice shown as 50 WPM equivalent at 97 percent accuracy',
  'spain-auxiliar-administrativo': 'Spain Auxiliar Administrativo Local/Autonómico (Bases-Set): no single national figure, local and autonomic bases commonly report 200-280 net pulsaciones a minute, state Auxiliar and Justicia no longer test typing; practice benchmark 225 pulsaciones a minute (45 WPM equivalent) Spanish at 95 percent accuracy',
  'brazil-concurso-administrativo': 'Brazil Concurso Administrativo (Edital-Set): no single national typing minimum, each edital sets duration, toques líquidos formula and error cost, FGV format about 1,800 characters in 11 minutes marked out of 10; practice benchmark 120 toques líquidos a minute (24 WPM equivalent) Portuguese at 95 percent accuracy',
  'brazil-escrivao-policia-civil': 'Brazil Escrivão Polícia Civil (Edital-Set): published examples 100-140 toques líquidos a minute with 2-3 toques deducted per error, no single national figure; practice benchmark 140 toques líquidos a minute (28 WPM equivalent) Portuguese at 97 percent accuracy',
  'thailand-clerical-officer': 'Thailand Clerical Officer เจ้าพนักงานธุรการ (Announcement-Set): no single national cutoff, published examples Thai 25 / English 25 net words a minute and government-employee clerical Thai 20 / English 15; old OCSC formula 4 Thai keystrokes = 1 word minus 10 words per wrong word, practice benchmark Thai 25 net words a minute, spaced-word passages, Kedmanee',
  'thailand-meeting-report-officer': 'Thailand Meeting Report Officer เจ้าพนักงานจัดทำรายงานการประชุม (Announcement-Set): published example Thai 35 / English 25 net words a minute, no single national cutoff; old OCSC formula 4 Thai keystrokes = 1 word minus 10 words per wrong word, practice benchmark Thai 35 net words a minute, spaced-word passages, Kedmanee',
  'vietnam-van-thu-hanh-chinh': 'Vietnam Văn Thư / Hành Chính Văn Phòng (No Verified National Cutoff): the công chức exam has no standard typing stage (vòng 1 MCQ, vòng 2 written professional paper) and no official speed figure is published; practice benchmark 40 WPM Vietnamese at 95 percent accuracy, Telex input',
  'vietnam-thu-ky-y-khoa': 'Vietnam Thư Ký / Thư Ký Y Khoa (Employer-Set): thư ký văn phòng textbook standard 60-70 chữ a minute, hospital hành chính / thư ký y khoa advert evidence 50 từ a minute ten-finger; practice benchmark 50 WPM Vietnamese at 95 percent accuracy, Telex input',
  'kenya-psc-office-administrator': 'Kenya PSC Office Administrator (KNEC Certificate Ladder): Assistant Office Administrator adverts ask Typewriting III 50 w.p.m. or Computerised Document Processing III with Shorthand II 80 w.p.m.; practice benchmark 50 WPM English at 95 percent accuracy, practice is not a KNEC certificate, Kiswahili planned later',
  'kenya-secretary-copy-typist': 'Kenya Secretary / Copy Typist (KNEC Certificate Ladder): Secretary adverts ask Typewriting II 40 w.p.m., Copy Typist Typewriting I 30 w.p.m.; practice benchmark 40 WPM English at 95 percent accuracy, Kiswahili planned later',
  'nigeria-confidential-secretary': 'Nigeria Confidential Secretary (Scheme of Service Ladder): Grade IV shorthand/typewriting 80/35, Grade III 100/50, Grade II 120/60 w.p.m.; practice benchmark 50 WPM English at 95 percent accuracy, shorthand separate, practice is not a certificate, Hausa/Yoruba/Igbo planned later',
  'nigeria-typist-secretariat-assistant': 'Nigeria Typist / Secretariat Assistant (Scheme of Service Ladder): entry typewriting 25, Typist Grade II 35, Grade I 50 w.p.m.; practice benchmark 40 WPM English at 95 percent accuracy, Hausa/Yoruba/Igbo planned later',
  'ghana-civil-service-secretary': 'Ghana Civil Service Secretary (Advert-Assessed): Government Secretarial School secretarial class; public service secretary adverts have printed typing speed 50 w.p.m. with typing skills assessment; practice benchmark 50 WPM English at 95 percent accuracy, shorthand separate, practice is not a certificate, Twi/Ga/Ewe planned later',
  'ghana-typist-records-assistant': 'Ghana Typist / Records Assistant (Advert-Set): no verified official grade figure claimed, secretary level 50 w.p.m.; practice benchmark 40 WPM English at 95 percent accuracy, Twi/Ga/Ewe planned later',
  'egypt-admin-data-entry': 'Egypt Admin / Data Entry (Advert-Set): no verified national typing figure claimed, adverts ask good speed with high accuracy plus Arabic and English; practice benchmark 40 WPM English at 95 percent accuracy, Arabic planned later, practice is not a certificate',
  'egypt-bilingual-secretary-executive-assistant': 'Egypt Bilingual Secretary / Executive Assistant (Employer-Set): fluent Arabic and English commonly required, no verified national figure claimed; practice benchmark 45 WPM English at 95 percent accuracy, Arabic planned later',
  'usa-911-dispatcher': 'USA 911 Dispatcher (Agency-Set): no national standard, published minimums commonly 30-45 net WPM and many agencies 40; practice benchmark 40 WPM English at 95 percent accuracy, audio/CAD modules separate, practice is not a certificate',
  'uk-legal-secretary': 'UK Legal Secretary (Employer-Set): no national exam, law-firm adverts commonly 60-70 WPM audio/copy typing; practice benchmark 60 WPM English copy at 95 percent accuracy, dictation separate and audio planned later',
  'canada-911-call-taker': 'Canada 911 Call Taker (Centre-Set): published minimums 35-45 WPM, most centres 40, RCMP 40 net WPM with under 5 percent errors; practice benchmark 40 WPM English at 95 percent accuracy, CritiCall modules separate',
  'canada-medical-transcriptionist': 'Canada Medical Transcriptionist (Employer-Set): health-authority postings commonly keyboard 60 WPM with approved program and experience; practice benchmark 60 WPM English copy at 95 percent accuracy, dictation separate',
  'australia-triple-zero-call-taker': 'Australia Triple Zero Call Taker (Service-Set): Triple Zero Victoria minimum 40 WPM, other published standards 30-40 WPM at 95 percent accuracy; practice benchmark 40 WPM English at 95 percent, listening/CAD separate',
  'pakistan-court-stenographer': 'Pakistan Court Stenographer (Advertisement-Set): commonly shorthand 80 WPM plus English typing 40 WPM, senior posts higher; practice benchmark typing 40 WPM at 95 percent accuracy, shorthand separate, Urdu planned later',
  'pakistan-data-entry-operator': 'Pakistan Data Entry Operator (Advertisement-Set): commonly minimum 40 WPM, ECP also asks Urdu typing; practice benchmark 40 WPM English at 95 percent accuracy, Urdu planned later',
  'bangladesh-data-entry-operator': 'Bangladesh Data Entry Operator (Circular-Set): commonly Bangla 20 WPM plus English 20 WPM with Standard Aptitude Test; practice benchmark English 20 WPM at 95 percent accuracy target, Bangla planned later',
  'bangladesh-stenographer-computer-operator': 'Bangladesh Stenographer (Circular-Set): Grade 13 shorthand Bangla 50 / English 80 with typing 25 / 30 WPM; practice benchmark English typing 30 WPM at 95 percent accuracy, shorthand and Bangla separate',
  'nepal-computer-operator': 'Nepal Computer Operator (Official Syllabus): Devanagari 200 words and English 225 words in 5 minutes each, full marks 35 correct WPM Devanagari and 40 English, correct WPM formula',
  'nepal-rastra-bank-typist': 'Nepal Rastra Bank Typist (Official Syllabus): Devanagari and English typing 5 marks / 5 minutes each, full marks above 35 correct WPM Devanagari and above 40 English',
  'philippines-court-stenographer': 'Philippines Court Stenographer (Notice-Set): stenography commonly 80-120 WPM with transcription typing about 40 WPM, CSC exam under review; practice benchmark typing 40 WPM at 95 percent accuracy, shorthand separate',
  'sri-lanka-court-stenographer': "Sri Lanka Court Stenographer: official Judicial Service Commission gazette: shorthand dictation 70 WPM, typing 500-word passage at 25 WPM in Sinhala and Tamil; practice benchmark typing 25 WPM, Sinhala/Tamil script planned later, shorthand separate",
  'sri-lanka-management-assistant': "Sri Lanka Management Assistant: advert-set Management Assistant work, a 2026 AASL advert asked 30 WPM English and 25 WPM Sinhala; practice benchmark 30 WPM English, Sinhala planned later (verify your exact advert)",
  'malaysia-data-entry-clerk': "Malaysia Data Entry Clerk: advert-set private data entry work, Kuala Lumpur adverts commonly 50-60 WPM, no national standard; practice benchmark 50 WPM English (verify your exact advert)",
  'uae-arabic-legal-typist': "UAE Arabic Legal Typist: advert-set Arabic legal typing, Dubai adverts commonly 60-70 WPM Arabic and English, no national standard; practice benchmark 60 WPM English copy, Arabic RTL planned later (verify your exact advert)",
  'uae-medical-transcriptionist': "UAE Medical Transcriptionist: employer-set medical transcription, Dubai hospital adverts commonly 50-65 WPM; practice benchmark 60 WPM English copy at 98 percent accuracy target, dictation separate (verify your exact advert)",
  'singapore-transcript-editor': "Singapore Transcript Editor: published listing copy typing minimum 50 WPM and audio typing 25 WPM with 99 percent accuracy target; practice benchmark copy typing 50 WPM, audio separate",
  'ireland-garda-control-room': "Ireland Garda Control Room Operative: publicjobs competition minimum 40 WPM plus an audio typing stage with unpublished pass mark; practice benchmark 40 WPM English copy, audio separate",
  'ireland-dictaphone-typist': "Ireland Dictaphone Typist: advert-set dictaphone typing, Dublin adverts over 50 WPM, no national standard; practice benchmark 50 WPM English copy, dictation separate (verify your exact advert)",
  'new-zealand-court-reporter': "New Zealand Court Reporter: Ministry of Justice advert accurate audio typing base 70 WPM or more; practice benchmark 70 WPM English copy, audio separate",
  'new-zealand-fenz-dispatcher': "New Zealand FENZ Dispatcher: FENZ advert accurate touch typing while listening, 45 WPM minimum; practice benchmark 45 WPM English copy, listening separate",
  'south-africa-data-capturer': "South Africa Data Capturer: advert-set data capturing, adverts commonly 45 WPM at 97 percent accuracy, no DPSA national standard published; practice benchmark 45 WPM English (verify your exact advert)",
  'south-africa-litigation-secretary': "South Africa Litigation Secretary: advert-set litigation secretary work, dictaphone typing above 60 WPM; practice benchmark 60 WPM English copy, dictation separate (verify your exact advert)",
  'egypt-bpo-customer-support': "Egypt BPO Customer Support: employer-set BPO customer support, Cairo adverts commonly 30-40 WPM, no national standard; practice benchmark 35 WPM English (verify your exact advert)",
  'germany-kriminalpolizei-schreibdienst': "Germany Kriminalpolizei Schreibdienst: Bayerische Polizei selection test 2000 Anschlaege in 10 minutes for interrogation transcription; practice benchmark 200 Anschlaege/min German copy, listening separate",
  'germany-medizinischer-schreibdienst': "Germany Medizinischer Schreibdienst: advert-set medical typing service, adverts from 150 Anschlaege/min, some clinics 250, no national figure; practice benchmark 150 Anschlaege/min German copy (verify your exact advert)",
  'france-secretaire-medical': "France Secrétaire Médical: advert-set medical secretary work, France Travail and hospital adverts 40-50 mots/min, no national standard; practice benchmark 40 WPM French on AZERTY (verify your exact advert)",
  'france-stenotypiste-transcription': "France Sténotypiste Transcription: RNCP39095 conference stenotypist keyboard transcription at least 42 mots/min; steno capture over 200 mots/min is a separate Grandjean skill; practice benchmark 42 WPM French",
  'italy-stenodattilografo': "Italy Stenodattilografo: historical official Gazzetta concorso 2002: typing dictation at least 250 battute/min for 5 minutes, shorthand separate; practice benchmark 250 battute/min Italian, verify current bando",
  'spain-administrativo-servicios-generales': "Spain Administrativo Servicios Generales: Astillero local bases: 10-minute copy at 270 pulsaciones/min, 270 without faults to pass; practice benchmark 270 pulsaciones/min Spanish, verify your exact convocatoria",
  'brazil-oficial-promotoria-mpsp': "Brazil Oficial de Promotoria MP-SP: MP-SP 2022 edital format about 1800 caracteres in 11 minutes, about 164 caracteres/min pace, no minimum speed fixed; practice benchmark Portuguese at that pace, verify current edital",
  'japan-chat-operator': "Japan Chat Operator (チャットオペレーター): advert-set chat operator work, about 100 Japanese characters/min touch typing checked at interview; practice benchmark Japanese spaced phrases at that pace",
  'korea-data-entry-clerk': "Korea Data Entry Clerk (전산자료입력원): advert-preferred Hangul/English 200 keystrokes/min for data entry clerks, not mandatory; practice benchmark Korean at that level",
  'indonesia-data-entry-specialist': "Indonesia Data Entry Specialist: advert-set data entry specialist 50 WPM at 90 percent accuracy, no CPNS national standard; practice benchmark 50 WPM Bahasa Indonesia",
  'indonesia-billing-customer-service': "Indonesia Billing Customer Service: advert-set billing and customer service at least 40 WPM, no national standard; practice benchmark 40 WPM Bahasa Indonesia",
  'vietnam-data-entry-operator': "Vietnam Data Entry Operator: advert-set BPO data entry, English typing above 28 WPM with entry test, not Vietnamese speed and no national standard; practice benchmark 28 WPM English",
  'vietnam-health-records-data-entry': "Vietnam Health Records Data Entry: advert-set health records data entry 50-60 words/min, no national standard; practice benchmark 50 WPM Vietnamese with Telex",
  'kenya-hansard-reporter': "Kenya Hansard Reporter: Kisumu County Assembly advert Hansard Reporter III Typing II 30 WPM plus Audio Typing I and II; practice benchmark 30 WPM English copy, audio separate",
  'kenya-judiciary-qa-transcriber': "Kenya Judiciary QA Transcriber: programme advert minimum typing speed at least 30 WPM for judiciary transcript QA, not a permanent cadre standard; practice benchmark 30 WPM English copy",
  'nigeria-data-entry-officer': "Nigeria Data Entry Officer: advert-set data entry officer at least 40 WPM with high accuracy, no national standard; practice benchmark 40 WPM English",
  'nigeria-waec-typewriting': "Nigeria WAEC Typewriting: WAEC WASSCE Typewriting syllabus document production at 40 WPM with a 5-minute speed and accuracy test; practice benchmark 40 WPM English",
  'ghana-court-recorder': "Ghana Court Recorder: Judicial Service advert court recorder typing speed 50 WPM, advert-set; practice benchmark 50 WPM English copy",
  'ghana-us-embassy-admin-assistant': "Ghana U.S. Embassy Admin Assistant: U.S. Embassy Accra vacancy able to type 40 WPM, employer-set not a Ghana national standard; practice benchmark 40 WPM English",
  "epfo-ssa": "epfo-ssa: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "esic-udc": "esic-udc: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "fci-typist": "fci-typist: published benchmark 40 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "kvs-jsa": "kvs-jsa: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "nvs-junior-assistant": "nvs-junior-assistant: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "drdo-ceptam-admin": "drdo-ceptam-admin: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "rssb-ldc": "rssb-ldc: published benchmark 18 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "up-police-computer-operator": "up-police-computer-operator: published benchmark 30 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "mp-esb-group4": "mp-esb-group4: published benchmark 30 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "haryana-setc-clerk": "haryana-setc-clerk: published benchmark 30 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "uksssc-junior-assistant": "uksssc-junior-assistant: published benchmark 14 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "wbpsc-clerkship": "wbpsc-clerkship: published benchmark 20 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "turkey-zabit-katibi": "turkey-zabit-katibi: published benchmark 30 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "hong-kong-clerical-officer": "hong-kong-clerical-officer: published benchmark 30 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "mauritius-word-processing-operator": "mauritius-word-processing-operator: published benchmark 25 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "trinidad-clerk-typist": "trinidad-clerk-typist: published benchmark 45 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "jamaica-secretary": "jamaica-secretary: published benchmark 40 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "fiji-steno-typist": "fiji-steno-typist: published benchmark 40 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "zambia-typist": "zambia-typist: published benchmark 45 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "uganda-stenographer-secretary": "uganda-stenographer-secretary: published benchmark 40 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "tanzania-personal-secretary": "tanzania-personal-secretary: published benchmark 60 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "guyana-typist-clerk": "guyana-typist-clerk: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "seychelles-reporter": "seychelles-reporter: published benchmark 45 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "capf-hc-ministerial": "capf-hc-ministerial: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "cbse-junior-assistant": "cbse-junior-assistant: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "army-agniveer-clerk": "army-agniveer-clerk: published benchmark 30 WPM, notice/advert-set; practice Net WPM at 95 percent accuracy target, verify exact notice",
  "punjab-psssb-clerk": "punjab-psssb-clerk: published benchmark 30 WPM, notice/advert-set; practice Net WPM at 92 percent accuracy target, verify exact notice",
  "jkssb-junior-assistant": "jkssb-junior-assistant: published benchmark 35 WPM, notice/advert-set; practice Net WPM at 90 percent accuracy target, verify exact notice",
  "cgssb-assistant-grade-3": "cgssb-assistant-grade-3: published benchmark 17 WPM, notice/advert-set; practice Net WPM at 75 percent accuracy target, verify exact notice"
};

export interface DetailedMistakes {
  fullMistakes: number;
  halfMistakes: number;
  totalMistakes: number;
  omittedWords: number;
  substitutedWords: number;
  spellingErrors: number;
  capitalizationErrors: number;
  punctuationErrors: number;
}

export interface ExamScoreResult extends TypingMetrics {
  kdph: number;
  usesKdph: boolean;
  kdphTarget?: number;
  mistakesDetail: DetailedMistakes;
  fullMistakes: number;
  halfMistakes: number;
  totalMistakes: number;
  allowedMistakes: number;
  penaltyMistakes: number;
  penaltyDeductionWords: number;
  errorPercentage: number;
  mistakePercentage: number;
  allowedErrorPercent?: number;
  scaledScorePercent?: number | null;
  correctWords?: number;
  incorrectWords?: number;
  grossWordCount?: number;
  backspaceAllowed: boolean;
  ruleVerification: 'official' | 'site_standard';
  meritMarks?: number;
  maxMeritMarks?: number;
  targetSpeed: number;
  speedUnit: 'WPM' | 'KDPH';
  isQualified: boolean;
  qualificationReason: string;
  scoringFormulaName: string;
  scoringMode: 'exam' | 'practice';
  grade: string;
  /** True when the attempt was shorter than the minimum scoring time:
   *  speed was divided by minimumScoringSeconds, not the raw elapsed
   *  time, so the result must be labelled provisional. */
  isProvisional: boolean;
  provisionalReason?: string;
  /** Elapsed seconds actually used as the speed denominator. */
  scoringElapsedSeconds: number;
  /** Anti-inflation minimum scoring time (15s, or the full test
   *  duration when that is shorter). */
  minimumScoringSeconds: number;
}

/**
 * MP CPCT official typing assessment (MAP_IT Rule Book v1.5, sec. 3.9, and the
 * CPCT "Typing Test Assessment" formula published via cpct.mp.gov.in):
 * - Words are split on spaces and compared position-by-position with the passage.
 * - Gross Words (GW) = correct words + incorrect words; Net Words (NW) = correct words only.
 * - GWPM = GW / time taken in minutes; NWPM = NW / time taken in minutes.
 * - Accuracy % = NWPM x 100 / GWPM (reference only; there is NO separate
 *   accuracy or error-percentage cutoff, and no half-mistake credit).
 * - Qualifying: English >= 30 NWPM, Hindi (Unicode) >= 20 NWPM, each = 50% scaled score.
 * - Scaled score brackets differ per language (see getCpctScaledScorePercent).
 * - Time taken runs from test start to final submission, so finishing the
 *   passage and submitting early is scored over the elapsed time, not the
 *   full allotted duration.
 */
export const CPCT_QUALIFYING_NWPM: Record<'english' | 'hindi', number> = {
  english: 30,
  hindi: 20
};

/**
 * Official CPCT scaled score for a net speed, or null when below the
 * qualifying speed (score card shows "Not Qualified" under 50%).
 * Brackets are whole-NWPM ranges in the rule book, so the whole part of the
 * NWPM decides the bracket (e.g. 40.9 NWPM English is still the 50% bracket);
 * this never flatters the candidate.
 */
export function getCpctScaledScorePercent(
  netWpm: number,
  language: 'english' | 'hindi'
): number | null {
  const whole = Math.floor(netWpm);
  if (language === 'hindi') {
    if (whole >= 51) return 100;
    if (whole >= 41) return 90;
    if (whole >= 36) return 80;
    if (whole >= 31) return 70;
    if (whole >= 26) return 60;
    if (whole >= 20) return 50;
    return null;
  }
  if (whole >= 81) return 100;
  if (whole >= 71) return 90;
  if (whole >= 61) return 80;
  if (whole >= 51) return 70;
  if (whole >= 41) return 60;
  if (whole >= 30) return 50;
  return null;
}

export interface CpctWordCounts {
  correctWords: number;
  incorrectWords: number;
  grossWords: number;
}

/**
 * Counts CPCT correct/incorrect words exactly as the official assessment:
 * split on whitespace, compare each typed word with the passage word in the
 * same position, exact match only (case/punctuation differences are incorrect,
 * and a skipped or extra word shifts every following comparison).
 * While typing live, the in-progress last word (no trailing space yet) is not
 * counted until it is completed; on final submission it is counted as typed.
 */
export function countCpctWords(
  typedText: string,
  targetText: string,
  includeInProgressLastWord = false
): CpctWordCounts {
  const targetWords = (targetText || '').normalize('NFC').trim().split(/\s+/).filter(Boolean);
  const allTypedWords = (typedText || '').normalize('NFC').trim().split(/\s+/).filter(Boolean);
  const hasTrailingSpace = /\s$/.test(typedText || '');
  const typedWords =
    !includeInProgressLastWord && allTypedWords.length > 0 && !hasTrailingSpace
      ? allTypedWords.slice(0, -1)
      : allTypedWords;

  let correctWords = 0;
  for (let i = 0; i < typedWords.length; i++) {
    if (targetWords[i] !== undefined && typedWords[i] === targetWords[i]) {
      correctWords++;
    }
  }
  return {
    correctWords,
    incorrectWords: typedWords.length - correctWords,
    grossWords: typedWords.length
  };
}

/**
 * Computes word-level full and half mistakes according to official government exam guidelines.
 * Full mistake = Complete omission of a word, complete substitution, or extra inserted word.
 * Half mistake = Case mismatch (Capital/Small), punctuation mistake, or minor spelling transposition.
 * NOTE: Untyped words at the end of the passage are NOT mistakes; they are pending words.
 */
export function analyzeMistakes(typedText: string, targetText: string, includeInProgressLastWord = false): DetailedMistakes {
  const normTarget = targetText.normalize('NFC');
  const normTyped = typedText.normalize('NFC');

  const targetWords = normTarget.trim().split(/\s+/).filter(Boolean);
  const allTypedWords = normTyped.trim().split(/\s+/).filter(Boolean);

  // If the user is currently in the middle of typing the last word (no trailing space),
  // do not evaluate that incomplete word as a completed word mistake unless explicitly requested
  const hasTrailingSpace = /\s$/.test(normTyped);
  const typedWords =
    !includeInProgressLastWord && allTypedWords.length > 0 && !hasTrailingSpace
      ? allTypedWords.slice(0, -1)
      : allTypedWords;

  let fullMistakes = 0;
  let halfMistakes = 0;
  let omittedWords = 0;
  let substitutedWords = 0;
  let spellingErrors = 0;
  let capitalizationErrors = 0;
  let punctuationErrors = 0;

  if (typedWords.length === 0) {
    return {
      fullMistakes: 0,
      halfMistakes: 0,
      totalMistakes: 0,
      omittedWords: 0,
      substitutedWords: 0,
      spellingErrors: 0,
      capitalizationErrors: 0,
      punctuationErrors: 0
    };
  }

  let tgtIdx = 0;
  for (let i = 0; i < typedWords.length; i++) {
    const typ = typedWords[i];
    const tgt = targetWords[tgtIdx];

    if (tgt === undefined) {
      // Extra inserted word beyond passage
      fullMistakes += 1;
      substitutedWords += 1;
      continue;
    }

    // 1. Exact match
    if (tgt === typ) {
      tgtIdx++;
      continue;
    }

    // 2. Check if candidate skipped targetWords[tgtIdx] (lookahead 1 in target)
    if (tgtIdx + 1 < targetWords.length && targetWords[tgtIdx + 1] === typ) {
      fullMistakes += 1;
      omittedWords += 1;
      tgtIdx += 2; // Counted skipped word, current typ matches targetWords[tgtIdx + 1]
      continue;
    }

    // 3. Check if candidate inserted an extra word (lookahead 1 in typed)
    if (i + 1 < typedWords.length && typedWords[i + 1] === tgt) {
      fullMistakes += 1;
      substitutedWords += 1;
      // Do not advance tgtIdx so the next typed word matches tgt
      continue;
    }

    // 4. Check if difference is purely capitalization (Half mistake)
    if (tgt.toLowerCase() === typ.toLowerCase()) {
      halfMistakes += 1;
      capitalizationErrors += 1;
      tgtIdx++;
      continue;
    }

    // 5. Check if difference is punctuation (Half mistake, including Hindi Purna Viram '।' & '॥')
    const cleanTgt = tgt.replace(/[.,/#!$%^&*;:{}=\-_`~()?"'‘’“”–—।॥]/g, '');
    const cleanTyp = typ.replace(/[.,/#!$%^&*;:{}=\-_`~()?"'‘’“”–—।॥]/g, '');
    if (cleanTgt.length > 0 && cleanTgt.toLowerCase() === cleanTyp.toLowerCase()) {
      halfMistakes += 1;
      punctuationErrors += 1;
      tgtIdx++;
      continue;
    }

    // 6. Check edit distance on Unicode graphemes (so Devanagari matras/conjuncts count as 1 unit)
    const tgtGraphemes = splitGraphemes(tgt);
    const typGraphemes = splitGraphemes(typ);
    const dist = levenshteinDistance(tgtGraphemes, typGraphemes);
    if (dist === 1 || (dist <= 2 && tgtGraphemes.length >= 4)) {
      halfMistakes += 1;
      spellingErrors += 1;
    } else {
      fullMistakes += 1;
      substitutedWords += 1;
    }
    tgtIdx++;
  }

  const totalMistakes = fullMistakes + (halfMistakes * 0.5);

  return {
    fullMistakes,
    halfMistakes,
    totalMistakes: Number(totalMistakes.toFixed(1)),
    omittedWords,
    substitutedWords,
    spellingErrors,
    capitalizationErrors,
    punctuationErrors
  };
}

function levenshteinDistance(a: string[], b: string[]): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }

  return dp[m][n];
}

/**
 * Master Exam Scoring Engine for all government and skill tests
 */
export function calculateExamScore(
  typedText: string,
  targetText: string,
  elapsedSeconds: number,
  totalDurationSeconds: number,
  backspaceCount: number,
  examId?: ExamId | 'general',
  language: 'english' | 'hindi' = 'english',
  scoringMode: 'exam' | 'practice' = 'exam',
  options?: { evaluationBasis?: 'elapsed' | 'total_duration' }
): ExamScoreResult {
  const normTyped = typedText.normalize('NFC');
  const normTarget = targetText.normalize('NFC');
  const evaluationBasis = options?.evaluationBasis ?? 'elapsed';
  const isFinalSubmission = evaluationBasis === 'total_duration';
  // Scoring divides by the time actually taken (start to final submission),
  // in both live and final evaluation, so live WPM and final WPM use the
  // same denominator. Early submit is not punished with the full timer.
  const isCpctExamMode = examId === 'cpct' && scoringMode === 'exam';

  // Anti-inflation minimum scoring time: speed is never divided by a
  // near-zero elapsed time. The SAME 15s floor (or the full duration
  // when shorter) applies live and on final submission, so live WPM,
  // final WPM, gross, net and KDPH all use one consistent elapsed
  // denominator — pehle live floor 10s aur final 15s tha, isliye 30
  // correct chars/7s live 36 WPM aur final 24 WPM dikhta tha.
  // Official CPCT final scoring (correct words / time taken with this
  // same floor) is unchanged. Provisional labelling is practice-only:
  // an official attempt is never labelled provisional, its scoring and
  // labelling stay exactly as before. Short practice attempts are
  // labelled provisional (isProvisional) with the rule stated.
  const minimumScoringSeconds = Math.min(15, Math.max(totalDurationSeconds, 1));
  const canScoreSpeed =
    normTyped.length > 0 &&
    (isFinalSubmission ? elapsedSeconds >= 5 : elapsedSeconds >= 3);
  const speedDenominatorSeconds = Math.max(elapsedSeconds, minimumScoringSeconds);
  const isProvisional =
    scoringMode === 'practice' &&
    normTyped.length > 0 &&
    elapsedSeconds < minimumScoringSeconds;
  const safeElapsedMinutes = speedDenominatorSeconds / 60;
  const remainingSeconds = Math.max(0, Math.ceil(totalDurationSeconds - elapsedSeconds));

  const targetWords = normTarget.trim().split(/\s+/).filter(Boolean);
  const typedWords = normTyped.trim().split(/\s+/).filter(Boolean);
  const hasTrailingSpace = /\s$/.test(normTyped);

  // Word-aligned character accuracy calculation (without inflating totalChars beyond normTyped.length)
  let correctChars = 0;
  let incorrectChars = 0;

  let alignTgtIdx = 0;
  for (let i = 0; i < typedWords.length; i++) {
    const typ = typedWords[i];
    const tgt = targetWords[alignTgtIdx];
    const isLastWord = i === typedWords.length - 1;
    const isInProgressWord = isLastWord && !hasTrailingSpace;
    const wordHasSpaceAfter = !isLastWord || hasTrailingSpace;

    if (!tgt) {
      incorrectChars += typ.length + (wordHasSpaceAfter ? 1 : 0);
      continue;
    }

    if (isInProgressWord) {
      // User is still typing this word: only evaluate the characters typed so far
      for (let c = 0; c < typ.length; c++) {
        if (c < tgt.length && typ[c] === tgt[c]) {
          correctChars++;
        } else {
          incorrectChars++;
        }
      }
      alignTgtIdx++;
      continue;
    }

    if (typ === tgt) {
      // Exact completed word match: all letters + trailing space are correct
      correctChars += typ.length + (wordHasSpaceAfter ? 1 : 0);
      alignTgtIdx++;
    } else if (alignTgtIdx + 1 < targetWords.length && targetWords[alignTgtIdx + 1] === typ) {
      // Candidate skipped tgt, current typ matches next target word
      correctChars += typ.length + (wordHasSpaceAfter ? 1 : 0);
      alignTgtIdx += 2;
    } else if (i + 1 < typedWords.length && typedWords[i + 1] === tgt) {
      // Candidate inserted an extra word
      incorrectChars += typ.length + (wordHasSpaceAfter ? 1 : 0);
    } else {
      // Completed word with mismatch: compare character by character up to typ.length
      for (let c = 0; c < typ.length; c++) {
        if (c < tgt.length && typ[c] === tgt[c]) {
          correctChars++;
        } else {
          incorrectChars++;
        }
      }
      if (wordHasSpaceAfter) {
        // If user pressed space early before completing the word, the space itself was premature
        if (typ.length < tgt.length) {
          incorrectChars++;
        } else {
          correctChars++;
        }
      }
      alignTgtIdx++;
    }
  }

  const totalChars = normTyped.length;
  correctChars = Math.min(totalChars, correctChars);
  incorrectChars = Math.max(0, totalChars - correctChars);

  const keyDepressions = totalChars;
  const kdph = canScoreSpeed ? Math.round((keyDepressions / safeElapsedMinutes) * 60) : 0;

  // Standard word conversion: 5 characters / keystrokes = 1 word
  const grossWords = totalChars / 5;
  let grossWpm = canScoreSpeed ? Math.round(grossWords / safeElapsedMinutes) : 0;

  // Detailed full and half mistakes evaluation (include final word on test completion)
  let mistakesDetail = analyzeMistakes(normTyped, normTarget, isFinalSubmission);
  let accuracy = totalChars > 0 ? Number(((correctChars / totalChars) * 100).toFixed(1)) : 100;
  let errorPercentage = totalChars > 0 ? Number(((incorrectChars / totalChars) * 100).toFixed(2)) : 0;

  // Effective mistake words accounts for both word-level mistakes and raw mistyped character spans
  const effectiveMistakeWords = Math.max(mistakesDetail.totalMistakes, incorrectChars / 5);

  // Initialize scoring variables
  let netWpm = 0;
  let allowedMistakes = 0;
  let penaltyMistakes = 0;
  let penaltyDeductionWords = 0;
  let isQualified = false;
  let qualificationReason = '';
  let scoringFormulaName = 'Standard WPM Formula';
  let targetSpeed = 30;
  let speedUnit: 'WPM' | 'KDPH' = 'WPM';

  const effectiveScoringMode: 'exam' | 'practice' =
    scoringMode === 'practice' || !examId || examId === 'general' ? 'practice' : 'exam';
  const examConfig = examId && examId !== 'general' ? EXAMS_DATA[examId] : null;
  const ruleSpec = getExamScoringRule(examId);
  const usesKdph = Boolean(ruleSpec?.usesKdph);
  const kdphTarget = usesKdph
    ? language === 'hindi'
      ? ruleSpec?.kdphTargetHindi ?? ruleSpec?.kdphTargetEnglish
      : ruleSpec?.kdphTargetEnglish
    : undefined;
  const backspaceAllowed = effectiveScoringMode === 'practice' ? true : (ruleSpec?.backspaceAllowed ?? true);
  const ruleVerification: 'official' | 'site_standard' =
    effectiveScoringMode === 'practice' ? 'site_standard' : (ruleSpec?.overallRuleSource ?? 'site_standard');
  // CPCT has no official error-percentage limit; never report one for it.
  const allowedErrorPercent =
    examId === 'cpct' ? undefined : examConfig?.allowedErrorPercent ?? 5;
  let mistakePercentage = grossWords > 0
    ? Number(((effectiveMistakeWords / grossWords) * 100).toFixed(2))
    : 0;
  let scaledScorePercent: number | null | undefined = undefined;
  let correctWordCount: number | undefined = undefined;
  let incorrectWordCount: number | undefined = undefined;
  let grossWordCount: number | undefined = undefined;
  let meritMarks: number | undefined = undefined;
  let maxMeritMarks: number | undefined = undefined;

  if (examConfig) {
    targetSpeed = language === 'hindi'
      ? (examConfig.qualifyingHindiWpm || 25)
      : (examConfig.qualifyingEnglishWpm || 30);
  }

  const effectiveExamSwitch = effectiveScoringMode === 'practice' ? 'practice' : examId;

  switch (effectiveExamSwitch) {
    case 'patna-hc': {
      // Official High Court of Judicature at Patna:
      // Minimum Qualifying: 40 WPM (English) / 30 WPM (Hindi) with 90% accuracy
      scoringFormulaName = 'Patna High Court Evaluation (1 Error = 1 Word Deduction)';
      const reqSpeed = language === 'hindi' ? 30 : 40;
      targetSpeed = reqSpeed;

      penaltyMistakes = mistakesDetail.totalMistakes;
      penaltyDeductionWords = effectiveMistakeWords;
      const netWords = Math.max(0, grossWords - penaltyDeductionWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed && accuracy >= 90;

      if (isQualified) {
        qualificationReason = `Qualified! Net Speed of ${netWpm} WPM with ${accuracy}% accuracy satisfies Patna High Court benchmark (>= ${reqSpeed} WPM, >= 90% accuracy).`;
      } else {
        qualificationReason = netWpm < reqSpeed
          ? `Not Qualified: Net speed of ${netWpm} WPM is below Patna High Court qualifying cutoff of ${reqSpeed} WPM (Gross: ${grossWpm} WPM, Errors: ${mistakesDetail.totalMistakes}).`
          : `Not Qualified: Accuracy of ${accuracy}% is below Patna High Court minimum threshold of 90%.`;
      }
      break;
    }

    case 'rrb-ntpc': {
      // Official Indian Railways RRB NTPC Formula:
      // Allowed mistakes = 5% of Total Words Typed (TWT)
      // Mistakes within 5% are ignored (free); excess mistakes beyond 5% attract 10x word deduction.
      scoringFormulaName = 'Indian Railways RRB NTPC (5% Free + 10x Excess Penalty)';
      allowedMistakes = Number((grossWords * 0.05).toFixed(1));
      penaltyMistakes = Number(Math.max(0, mistakesDetail.totalMistakes - allowedMistakes).toFixed(1));
      penaltyDeductionWords = Number((penaltyMistakes * 10).toFixed(1));
      const netWords = Math.max(0, grossWords - penaltyDeductionWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;

      const requiredSpeed = language === 'hindi' ? 25 : 30;
      isQualified = netWpm >= requiredSpeed && accuracy >= 85;

      if (isQualified) {
        qualificationReason = `Qualified! Net speed of ${netWpm} WPM meets the RRB requirement (>= ${requiredSpeed} WPM with penalty deductions applied).`;
      } else {
        qualificationReason = netWpm < requiredSpeed
          ? `Not Qualified: Net speed of ${netWpm} WPM is below the required ${requiredSpeed} WPM (Penalty: ${penaltyDeductionWords} words deducted for ${penaltyMistakes} excess mistakes).`
          : `Not Qualified: Accuracy of ${accuracy}% is below acceptable minimum for RRB NTPC.`;
      }
      break;
    }

    case 'ssc-chsl': {
      // SSC CHSL Evaluation:
      // Based on percentage of full & half mistakes and required key depressions (1,750 for English, 1,500 for Hindi)
      scoringFormulaName = 'SSC CHSL Tier-II Mistake Evaluation (Full & Half Mistakes)';
      const targetKD = language === 'hindi' ? 1500 : 1750;
      targetSpeed = language === 'hindi' ? 30 : 35;
      const maxAllowedErrorPercent = examConfig?.allowedErrorPercent || 7;

      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;

      const meetsKD = keyDepressions >= (targetKD * (elapsedSeconds / totalDurationSeconds) * 0.95);
      const meetsError = mistakePercentage <= maxAllowedErrorPercent;
      isQualified = meetsKD && meetsError;

      if (isQualified) {
        qualificationReason = `Qualified! Total KDPH: ${kdph} (${keyDepressions} depressions), Mistake %: ${mistakePercentage}% (Within ${maxAllowedErrorPercent}% cutoff).`;
      } else {
        qualificationReason = !meetsKD
          ? `Not Qualified: Key depressions (${keyDepressions}) below target (${targetKD} needed for full test).`
          : `Not Qualified: Mistake percentage (${mistakePercentage}%) exceeds permitted ${maxAllowedErrorPercent}% limit.`;
      }
      break;
    }

    case 'ssc-cgl-dest': {
      // SSC CGL Data Entry Skill Test (DEST):
      // Target: 2,000 Key Depressions (approx 8,000 KDPH / ~27 WPM). Maximum 5% error.
      scoringFormulaName = 'SSC CGL DEST Evaluation (2,000 Key Depressions / 8,000 KDPH)';
      speedUnit = 'KDPH';
      targetSpeed = 8000;
      const maxAllowedErrorPercent = examConfig?.allowedErrorPercent || 5;

      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;

      const meetsKD = kdph >= 7600;
      const meetsError = mistakePercentage <= maxAllowedErrorPercent;
      isQualified = meetsKD && meetsError;

      if (isQualified) {
        qualificationReason = `Qualified! Speed: ${kdph} KDPH with ${mistakePercentage}% errors (within ${maxAllowedErrorPercent}% tolerance).`;
      } else {
        qualificationReason = !meetsKD
          ? `Not Qualified: Pace of ${kdph} KDPH is below DEST benchmark (approx 8,000 KDPH).`
          : `Not Qualified: Mistake percentage (${mistakePercentage}%) exceeds ${maxAllowedErrorPercent}% tolerance limit.`;
      }
      break;
    }

    case 'ssc-selection-post': {
      // SSC Selection Post Skill Test: mirrors SSC CHSL Tier-II Full & Half mistake + KDPH criteria
      scoringFormulaName = 'SSC Selection Post Skill Test (Full & Half Mistakes + KDPH)';
      const targetKD = language === 'hindi' ? 1500 : 1750;
      const targetKdphValue = language === 'hindi' ? 9000 : 10500;
      targetSpeed = language === 'hindi' ? 30 : 35;
      const maxAllowedErrorPercent = examConfig?.allowedErrorPercent || 7;

      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;

      const meetsKD = keyDepressions >= (targetKD * (elapsedSeconds / totalDurationSeconds) * 0.95);
      const meetsError = mistakePercentage <= maxAllowedErrorPercent;
      isQualified = meetsKD && meetsError;

      if (isQualified) {
        qualificationReason = `Qualified! Achieved ${kdph} KDPH (Target: ${targetKdphValue} KDPH) with ${mistakePercentage}% mistakes (within ${maxAllowedErrorPercent}% UR cutoff).`;
      } else {
        qualificationReason = !meetsKD
          ? `Not Qualified: Key depressions (${keyDepressions}, ${kdph} KDPH) below SSC Selection Post target (${targetKD} depressions / ${targetKdphValue} KDPH).`
          : `Not Qualified: Mistake rate (${mistakePercentage}%) exceeds permitted ${maxAllowedErrorPercent}% cutoff.`;
      }
      break;
    }

    case 'ssc-steno': {
      // SSC Stenographer Grade C & D: Official Full & Half mistake ceiling (<=5% Grade C / <=7% Grade D)
      scoringFormulaName = 'SSC Stenographer Evaluation (Full & Half Mistakes <=5% Cutoff)';
      const reqSpeed = language === 'hindi' ? 25 : 30;
      targetSpeed = reqSpeed;
      const maxAllowedErrorPercent = examConfig?.allowedErrorPercent || 5;

      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed && mistakePercentage <= maxAllowedErrorPercent;

      if (isQualified) {
        qualificationReason = `Qualified! Transcription accuracy meets SSC Steno cutoff (${mistakePercentage}% mistakes <= ${maxAllowedErrorPercent}%) at ${netWpm} Net WPM.`;
      } else {
        qualificationReason = mistakePercentage > maxAllowedErrorPercent
          ? `Not Qualified: Mistake percentage (${mistakePercentage}%) exceeds SSC Steno Grade C ceiling of ${maxAllowedErrorPercent}%.`
          : `Not Qualified: Net speed of ${netWpm} WPM is below site transcription practice target of ${reqSpeed} WPM.`;
      }
      break;
    }

    case 'cpct': {
      // MP CPCT official evaluation (MAP_IT Rule Book v1.5 + Typing Test
      // Assessment formula): whole-word positional counting, NWPM = correct
      // words / time taken, qualifying English 30 / Hindi 20 NWPM (= 50%
      // scaled), language-wise scaled brackets, NO accuracy/error cutoff.
      scoringFormulaName =
        'MP CPCT Official NWPM (Correct Words / Time Taken; Eng 30 / Hin 20 NWPM = 50% Scaled)';
      const reqSpeed = CPCT_QUALIFYING_NWPM[language];
      targetSpeed = reqSpeed;

      const counts = countCpctWords(normTyped, normTarget, isFinalSubmission);
      correctWordCount = counts.correctWords;
      incorrectWordCount = counts.incorrectWords;
      grossWordCount = counts.grossWords;
      mistakesDetail = {
        fullMistakes: counts.incorrectWords,
        halfMistakes: 0,
        totalMistakes: counts.incorrectWords,
        omittedWords: 0,
        substitutedWords: counts.incorrectWords,
        spellingErrors: 0,
        capitalizationErrors: 0,
        punctuationErrors: 0
      };

      const exactNetWpm = canScoreSpeed ? counts.correctWords / safeElapsedMinutes : 0;
      const exactGrossWpm = canScoreSpeed ? counts.grossWords / safeElapsedMinutes : 0;
      // Truncate (never round up) to 1 decimal so 29.99 NWPM can never
      // display as a qualifying 30.0 NWPM.
      netWpm = Math.floor(exactNetWpm * 10) / 10;
      grossWpm = Math.floor(exactGrossWpm * 10) / 10;
      accuracy =
        counts.grossWords > 0
          ? Number(((counts.correctWords / counts.grossWords) * 100).toFixed(1))
          : 100;
      errorPercentage =
        counts.grossWords > 0
          ? Number(((counts.incorrectWords / counts.grossWords) * 100).toFixed(2))
          : 0;
      mistakePercentage = errorPercentage;
      scaledScorePercent = getCpctScaledScorePercent(exactNetWpm, language);
      isQualified = exactNetWpm >= reqSpeed;

      const timeTakenMin = Number(safeElapsedMinutes.toFixed(1));
      if (isQualified) {
        qualificationReason = `Qualified! ${netWpm} NWPM (${counts.correctWords} correct / ${counts.grossWords} gross words in ${timeTakenMin} min time taken) = ${scaledScorePercent}% scaled score. ${language === 'hindi' ? 'Hindi' : 'English'} qualifying speed is ${reqSpeed} NWPM; CPCT has no separate accuracy or error % cutoff.`;
      } else {
        qualificationReason = `Not Qualified: ${netWpm} NWPM (${counts.correctWords} correct / ${counts.grossWords} gross words in ${timeTakenMin} min time taken) is below the ${language === 'hindi' ? 'Hindi' : 'English'} qualifying speed of ${reqSpeed} NWPM (50% scaled score). Accuracy (${accuracy}%) is reference only in CPCT.`;
      }
      break;
    }

    case 'high-court': {
      // High Court / Judicial Stenographer & Typist (Site Standard Judicial Model)
      scoringFormulaName = 'Judicial / High Court Site Standard (1 Error = 1 Word, Backspace Locked)';
      const reqSpeed = language === 'hindi' ? 30 : 35;
      targetSpeed = reqSpeed;

      penaltyMistakes = mistakesDetail.totalMistakes;
      penaltyDeductionWords = effectiveMistakeWords;
      const netWords = Math.max(0, grossWords - penaltyDeductionWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed && accuracy >= 90;

      if (isQualified) {
        qualificationReason = `Qualified! Net Speed: ${netWpm} WPM with ${accuracy}% accuracy meets Judicial standard.`;
      } else {
        qualificationReason = netWpm < reqSpeed
          ? `Not Qualified: High Court demands ${reqSpeed} WPM. Achieved: ${netWpm} WPM (after error deduction).`
          : `Not Qualified: Accuracy ${accuracy}% below strict 90% court requirement.`;
      }
      break;
    }

    case 'supreme-court-jca': {
      // Supreme Court Junior Court Assistant: English 35 WPM, strictly <= 3% mistakes
      scoringFormulaName = 'Supreme Court of India JCA (35 WPM, Max 3% Error Limit)';
      targetSpeed = 35;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= 35 && mistakePercentage <= 3.0;

      if (isQualified) {
        qualificationReason = `Qualified! Speed: ${netWpm} WPM with ${mistakePercentage}% errors (under Supreme Court 3.0% threshold).`;
      } else {
        qualificationReason = netWpm < 35
          ? `Not Qualified: Net speed ${netWpm} WPM is under required 35 WPM.`
          : `Not Qualified: Error rate of ${mistakePercentage}% exceeds strict 3.0% Supreme Court cutoff.`;
      }
      break;
    }

    case 'bssc-bihar': {
      // Bihar BSSC Inter Level: Hindi 30 WPM / English 35 WPM with max 2% error
      scoringFormulaName = 'Bihar BSSC Typist (Hindi 30 WPM / English 35 WPM, 2% Cutoff)';
      const reqSpeed = language === 'hindi' ? 30 : 35;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed && mistakePercentage <= 2.0;

      if (isQualified) {
        qualificationReason = `Qualified! Net speed: ${netWpm} WPM with ${mistakePercentage}% errors (within 2% limit).`;
      } else {
        qualificationReason = netWpm < reqSpeed
          ? `Not Qualified: Net speed of ${netWpm} WPM is below BSSC target of ${reqSpeed} WPM.`
          : `Not Qualified: Error rate ${mistakePercentage}% exceeds BSSC 2% cutoff.`;
      }
      break;
    }

    case 'dsssb': {
      // DSSSB Junior Assistant / LDC: English 35 WPM (10,500 KDPH) / Hindi 30 WPM (9,000 KDPH), max 5% error
      scoringFormulaName = 'DSSSB Junior Assistant / LDC (35 Eng / 30 Hin WPM, 5% Error Limit)';
      const reqSpeed = language === 'hindi' ? 30 : 35;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed && mistakePercentage <= 5.0;

      if (isQualified) {
        qualificationReason = `Qualified! Speed: ${netWpm} WPM (${kdph} KDPH) with ${mistakePercentage}% errors satisfies DSSSB cutoff.`;
      } else {
        qualificationReason = netWpm < reqSpeed
          ? `Not Qualified: Net speed of ${netWpm} WPM is below DSSSB requirement of ${reqSpeed} WPM.`
          : `Not Qualified: Mistake percentage of ${mistakePercentage}% exceeds 5% ceiling.`;
      }
      break;
    }

    case 'delhi-police-hcm': {
      // Delhi Police Head Constable (Ministerial): Official 25-Mark Speed Bracket System
      scoringFormulaName = 'Delhi Police HCM (25-Mark Merit Speed Brackets)';
      const reqSpeed = language === 'hindi' ? 25 : 30;
      targetSpeed = reqSpeed;
      maxMeritMarks = 25;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;

      if (language === 'hindi') {
        if (netWpm >= 45) meritMarks = 25;
        else if (netWpm >= 40) meritMarks = 18;
        else if (netWpm >= 35) meritMarks = 15;
        else if (netWpm >= 30) meritMarks = 12;
        else if (netWpm >= 25) meritMarks = 10;
        else meritMarks = 0;
      } else {
        if (netWpm >= 50) meritMarks = 25;
        else if (netWpm >= 45) meritMarks = 18;
        else if (netWpm >= 40) meritMarks = 15;
        else if (netWpm >= 35) meritMarks = 12;
        else if (netWpm >= 30) meritMarks = 10;
        else meritMarks = 0;
      }

      isQualified = netWpm >= reqSpeed && accuracy >= 90;

      if (isQualified) {
        qualificationReason = `Qualified! Net speed of ${netWpm} WPM earns ${meritMarks} / 25 merit marks under Delhi Police HCM speed brackets.`;
      } else {
        qualificationReason = `Not Qualified: Net speed of ${netWpm} WPM or accuracy ${accuracy}% did not satisfy minimum cutoff (>= ${reqSpeed} WPM, >= 90% accuracy; projected ${meritMarks}/25 marks).`;
      }
      break;
    }

    case 'upsssc': {
      // UPSSSC Junior Assistant: 30 WPM Eng / 25 WPM Hin in 5 minutes
      scoringFormulaName = 'UPSSSC Typing Standard (30 WPM English / 25 WPM Hindi)';
      const reqSpeed = language === 'hindi' ? 25 : 30;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed && accuracy >= 85;

      if (isQualified) {
        qualificationReason = `Qualified! Speed of ${netWpm} WPM meets UPSSSC qualifying cutoff (>= ${reqSpeed} WPM).`;
      } else {
        qualificationReason = `Not Qualified: Achieved ${netWpm} WPM (Target: ${reqSpeed} WPM with >= 85% accuracy).`;
      }
      break;
    }

    case 'state-gov': {
      // State Secretariat & Ministerial (Site Standard Benchmark)
      scoringFormulaName = 'State Secretariat Site Standard (30 Eng / 25 Hin WPM, <=8% Error)';
      const reqSpeed = language === 'hindi' ? 25 : 30;
      targetSpeed = reqSpeed;
      const maxAllowedErrorPercent = examConfig?.allowedErrorPercent || 8;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed && mistakePercentage <= maxAllowedErrorPercent;

      if (isQualified) {
        qualificationReason = `Qualified! Net speed of ${netWpm} WPM with ${mistakePercentage}% mistakes meets State Secretariat site benchmark.`;
      } else {
        qualificationReason = netWpm < reqSpeed
          ? `Not Qualified: Net speed of ${netWpm} WPM is below target of ${reqSpeed} WPM.`
          : `Not Qualified: Mistake rate (${mistakePercentage}%) exceeds ${maxAllowedErrorPercent}% benchmark.`;
      }
      break;
    }

    case 'autonomous-inst': {
      // AIIMS & Autonomous Institutes JAA (Site Standard NTA Pattern)
      scoringFormulaName = 'AIIMS & Autonomous JAA Site Standard (35 Eng / 30 Hin WPM, KDPH)';
      const reqSpeed = language === 'hindi' ? 30 : 35;
      const targetKdphValue = language === 'hindi' ? 9000 : 10500;
      targetSpeed = reqSpeed;
      const maxAllowedErrorPercent = examConfig?.allowedErrorPercent || 7;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed && mistakePercentage <= maxAllowedErrorPercent;

      if (isQualified) {
        qualificationReason = `Qualified! Net speed of ${netWpm} WPM (${kdph} / ${targetKdphValue} KDPH) with ${mistakePercentage}% errors meets NTA JAA benchmark.`;
      } else {
        qualificationReason = netWpm < reqSpeed
          ? `Not Qualified: Net speed of ${netWpm} WPM (${kdph} KDPH) is below target of ${reqSpeed} WPM (${targetKdphValue} KDPH).`
          : `Not Qualified: Mistake rate (${mistakePercentage}%) exceeds permitted ${maxAllowedErrorPercent}% ceiling.`;
      }
      break;
    }

    case 'nepal-lok-sewa': {
      // Nepal Lok Sewa Aayog: Correct WPM = (Total Typed - Wrong Words) / Minutes
      scoringFormulaName = 'Nepal Lok Sewa Correct WPM (Full Marks 25 Devanagari / 30 English)';
      const reqSpeed = language === 'hindi' ? 25 : 30;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed;
      qualificationReason = isQualified
        ? `Full-marks speed! Correct speed of ${netWpm} WPM meets the Lok Sewa full-marks target (>= ${reqSpeed} correct WPM).`
        : `Correct speed ${netWpm} WPM. Lok Sewa marks rise with correct WPM; full marks at ${reqSpeed} correct WPM in 5 minutes.`;
      break;
    }

    case 'pakistan-fpsc':
    case 'pakistan-ppsc': {
      // Pakistan FPSC/PPSC: speeds are advertisement-specific. Baseline
      // targets: FPSC LDC/UDC 30 WPM (Stenotypist typing 40 WPM),
      // PPSC Junior Clerk 25 WPM. Net WPM site-standard evaluation.
      const isFpsc = examId === 'pakistan-fpsc';
      scoringFormulaName = isFpsc
        ? 'Pakistan FPSC Net WPM (LDC/UDC 30 WPM; Stenotypist Typing 40 WPM)'
        : 'Pakistan PPSC Net WPM (Junior Clerk 25 WPM)';
      const reqSpeed = isFpsc ? 30 : 25;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed;
      qualificationReason = isQualified
        ? isFpsc
          ? `Net speed ${netWpm} WPM meets the FPSC LDC/UDC benchmark (>= ${reqSpeed} WPM). Stenotypist posts need about 40 WPM typing; verify your advertisement.`
          : `Net speed ${netWpm} WPM meets the PPSC Junior Clerk benchmark (>= ${reqSpeed} WPM). Verify your advertisement.`
        : `Net speed ${netWpm} WPM is below the ${isFpsc ? 'FPSC LDC/UDC' : 'PPSC Junior Clerk'} benchmark of ${reqSpeed} WPM. Verify your advertisement for the exact requirement.`;
      break;
    }

    case 'bangladesh-bpsc': {
      // Bangladesh BPSC / government computer personnel: speeds are
      // circular-specific. Baseline target: Computer Operator /
      // Stenotypist English 30 WPM (Bangla 25 WPM; Office Assistant
      // about 20 WPM in both). Net WPM site-standard evaluation.
      scoringFormulaName = 'Bangladesh BPSC Net WPM (Computer Operator English 30 WPM)';
      const reqSpeed = 30;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed;
      qualificationReason = isQualified
        ? `Net speed ${netWpm} WPM meets the Bangladesh Computer Operator English benchmark (>= ${reqSpeed} WPM). Bangla typing (about 25 WPM) and shorthand, if any, are separate; verify your circular.`
        : `Net speed ${netWpm} WPM is below the Bangladesh Computer Operator English benchmark of ${reqSpeed} WPM. Office Assistant posts commonly need about 20 WPM; verify your circular for the exact requirement.`;
      break;
    }

    case 'usa-federal-clerk': {
      // US OPM standard: 40 WPM on a 5-minute sample with three or
      // fewer errors (Clerk-Typist GS-2 to GS-4, Office Automation
      // Clerk/Assistant any grade).
      scoringFormulaName = 'USA Federal Clerk OPM Standard (40 WPM, 5 Minutes, Max 3 Errors)';
      const reqSpeed = 40;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      const errorWords = mistakesDetail.totalMistakes;
      const maxErrorWords = examConfig?.maxErrorWords ?? 3;
      isQualified = netWpm >= reqSpeed && errorWords <= maxErrorWords;
      qualificationReason = isQualified
        ? `Qualified! Net speed ${netWpm} WPM with ${errorWords} mistake word(s) meets the OPM federal standard (>= ${reqSpeed} WPM, three or fewer errors). Verify proof rules in your USAJobs announcement.`
        : netWpm < reqSpeed
          ? `Net speed ${netWpm} WPM is below the OPM federal standard of ${reqSpeed} WPM on a 5-minute sample.`
          : `Speed is enough, but ${errorWords} mistake word(s) exceed the OPM limit of three or fewer errors in the 5-minute sample. Slow down and protect accuracy.`;
      break;
    }

    case 'usa-california': {
      // CalHR: minimum 40 WPM from a 5-minute proctored certificate
      // test, honoured four years. This simulator is practice only.
      scoringFormulaName = 'USA California CalHR Practice (40 WPM, 5 Minutes, Proctored Certificate Required)';
      const reqSpeed = 40;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed;
      qualificationReason = isQualified
        ? `Practice target met! Net speed ${netWpm} WPM reaches the California 40 WPM benchmark. Official proof still needs a 5-minute proctored certificate; this practice score is not a certificate.`
        : `Net speed ${netWpm} WPM is below the California benchmark of ${reqSpeed} WPM. Keep training on full 5-minute passages before booking a proctored certificate test.`;
      break;
    }

    case 'sri-lanka-stenographer': {
      // Ministry of Justice Labour Tribunal Stenographer notice (2023):
      // English computer typewriting approx. 600 words in 20 minutes at
      // 30 WPM, 100 marks, 40 percent pass mark. Sinhala/Tamil approx.
      // 400 words at 20 WPM; shorthand is a separate practical subject.
      scoringFormulaName = 'Sri Lanka Stenographer Typewriting (30 WPM, 20 Minutes, Approx. 600 Words)';
      const reqSpeed = 30;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM reaches the Sri Lanka English typewriting benchmark (>= ${reqSpeed} WPM over 20 minutes). Shorthand and Sinhala/Tamil mediums are separate; verify your gazette notice.`
        : `Net speed ${netWpm} WPM is below the Sri Lanka English typewriting benchmark of ${reqSpeed} WPM over 20 minutes. Build endurance on full-length passages and verify your gazette notice.`;
      break;
    }

    case 'canada-federal-secretary': {
      // Government of Canada Secretary classification: minimum 40 WPM,
      // maximum 5 percent error rate. Duration/format per job poster;
      // 5-minute practice format is site standard.
      scoringFormulaName = 'Canada Federal Secretary (40 WPM, Max 5 Percent Error, 5-Minute Practice)';
      const reqSpeed = 40;
      targetSpeed = reqSpeed;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      const errorRate = grossWords > 0 ? (effectiveMistakeWords / grossWords) * 100 : 0;
      isQualified = netWpm >= reqSpeed && errorRate <= 5;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM reaches the Canada secretary benchmark (>= ${reqSpeed} WPM, error rate ${errorRate.toFixed(1)} percent within 5 percent). Verify your GC Jobs poster; bilingual posts may require French.`
        : `Net speed ${netWpm} WPM with error rate ${errorRate.toFixed(1)} percent is below the Canada secretary benchmark of ${reqSpeed} WPM at maximum 5 percent errors. Train full 5-minute passages and verify your GC Jobs poster.`;
      break;
    }

    case 'uk-nhs-medical-secretary':
    case 'uk-police-call-handler': {
      // UK has no single national typing exam for either role. NHS trusts
      // commonly advertise 50-60 WPM for medical secretaries; police
      // forces publish 26-35 WPM for call handlers. Benchmarks here are
      // site standards drawn from published advertisements/notices.
      const isNhs = examId === 'uk-nhs-medical-secretary';
      const reqSpeed = isNhs ? 50 : 35;
      const reqAccuracy = isNhs ? 95 : 90;
      scoringFormulaName = isNhs
        ? 'UK NHS Medical Secretary (50 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)'
        : 'UK Police Call Handler (35 WPM Benchmark, 90 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsUk = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsUk / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the ${isNhs ? 'NHS medical secretary' : 'police call handler'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact ${isNhs ? 'NHS Jobs advertisement' : 'force vacancy notice'}; there is no single national test.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact ${isNhs ? 'NHS Jobs advertisement' : 'force vacancy notice'}.`;
      break;
    }

    case 'australia-aps-admin':
    case 'australia-court-transcription': {
      // Australia has no single national typing exam for either role.
      // Most APS roles do not test typing; admin roles that do commonly
      // expect 40-60 WPM in the APSJobs job pack. Court transcription
      // employers publish 50-80 WPM (SA Audio Reporter 70-80 WPM at
      // 98 percent accuracy). Benchmarks here are site standards drawn
      // from published position descriptions.
      const isAps = examId === 'australia-aps-admin';
      const reqSpeed = isAps ? 40 : 70;
      const reqAccuracy = isAps ? 95 : 98;
      scoringFormulaName = isAps
        ? 'Australia APS Admin (40 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)'
        : 'Australia Court Transcription (70 WPM Benchmark, 98 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsAu = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsAu / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the ${isAps ? 'APS administration' : 'court transcription'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact ${isAps ? 'APSJobs job information pack' : 'position description'}; there is no single national test.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact ${isAps ? 'APSJobs job information pack' : 'position description'}.`;
      break;
    }

    case 'philippines-govt-clerk':
    case 'philippines-bpo': {
      // Philippines has no single national typing exam for either
      // track. The CSC Career Service Examination has no typing
      // module; agencies/LGUs that test clerk and encoder hiring
      // commonly use 30-40 WPM. BPO hiring has no industry standard:
      // voice 30-35, chat/email 40-50, data entry 35-50 WPM.
      // Benchmarks here are site standards.
      const isClerk = examId === 'philippines-govt-clerk';
      const reqSpeed = isClerk ? 35 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isClerk
        ? 'Philippines Govt Clerk (35 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)'
        : 'Philippines BPO (40 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsPh = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsPh / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the ${isClerk ? 'government clerk' : 'BPO'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact ${isClerk ? 'vacancy notice; the CSC exam itself has no typing module' : 'account requirement with your recruiter; there is no single industry standard'}.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact ${isClerk ? 'vacancy notice' : 'account requirement'}.`;
      break;
    }

    case 'uae-admin-document-controller': {
      // UAE has no single national typing exam. Administration and
      // data entry posts commonly ask 35-45 WPM English, typist and
      // typing centre posts commonly state 40-50 WPM, and bilingual
      // roles may also test Arabic at around 30 WPM. Arabic practice
      // is planned later; benchmark here is a site standard.
      const reqSpeed = 40;
      const reqAccuracy = 95;
      scoringFormulaName = 'UAE Admin / Document Controller (40 WPM English Benchmark, 95 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsUae = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsUae / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the UAE admin / document controller English practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact advertisement; there is no single national typing exam and bilingual roles may also test Arabic.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact advertisement.`;
      break;
    }

    case 'malaysia-spa-pembantu-tadbir': {
      // Malaysia SPA sets no typing speed to apply for Pembantu
      // Tadbir / Pembantu Setiausaha Pejabat. After appointment the
      // JPA service exam asks notes at 30 WPM and a typed transcript
      // at 20 WPM with at most 4 percent errors. Benchmark here is
      // a site standard above the transcript figure, both languages.
      const reqSpeed = 30;
      const reqAccuracy = 96;
      scoringFormulaName = 'Malaysia SPA Pembantu Tadbir (30 WPM Bahasa Melayu + English Benchmark, 96 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsMy = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsMy / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Malaysia SPA clerical practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). SPA sets no typing speed to apply; the JPA transcript asks 20 WPM with at most 4 percent errors, so this margin keeps you safe.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages in both languages and verify your syllabus.`;
      break;
    }

    case 'south-africa-dpsa-admin':
    case 'south-africa-ocj-court-typist': {
      // South Africa has no single national typing exam. DPSA
      // circulars set the requirement per advert: administration
      // commonly 35-45 WPM where printed, data capturing up to
      // about 55, some posts a supervised certificate. OCJ Typist
      // adverts repeatedly print Grade 12 plus 35 WPM. Benchmarks
      // here are site standards; Afrikaans/isiZulu planned later.
      const isOcj = examId === 'south-africa-ocj-court-typist';
      const reqSpeed = isOcj ? 35 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isOcj
        ? 'South Africa OCJ Court Typist (35 WPM Advert-Printed Benchmark, 95 Percent Accuracy, 5-Minute Practice)'
        : 'South Africa DPSA Admin Clerk / Data Capturer (40 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsZa = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsZa / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the South Africa ${isOcj ? 'OCJ court typist' : 'DPSA admin / data capturer'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact circular; ${isOcj ? 'OCJ adverts repeatedly print 35 WPM with Grade 12' : 'there is no single national typing exam and some posts ask a supervised certificate, which an online score is not'}.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact circular.`;
      break;
    }

    case 'singapore-public-service-admin':
    case 'singapore-banking-customer-ops': {
      // Singapore has no centralised typing exam. Public service
      // admin recruitment runs through Careers@Gov with agency-set
      // requirements (MS Office, records, written English); admin
      // employers commonly expect 40-50 WPM. Banking operations
      // and customer support commonly prefer 50-60 WPM. Benchmarks
      // here are site standards; Mandarin/Malay/Tamil planned later.
      const isBanking = examId === 'singapore-banking-customer-ops';
      const reqSpeed = isBanking ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isBanking
        ? 'Singapore Banking / Customer Operations (50 WPM Employer-Preferred Benchmark, 95 Percent Accuracy, 5-Minute Practice)'
        : 'Singapore Public Service Admin Support (40 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsSg = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsSg / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Singapore ${isBanking ? 'banking / customer operations' : 'public service admin support'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact posting; ${isBanking ? 'banking and customer support commonly prefer 50-60 WPM with employer screening' : 'there is no centralised typing exam and agencies set requirements on Careers@Gov'}.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact posting.`;
      break;
    }

    case 'ireland-public-service-clerical':
    case 'ireland-hse-medical-legal-secretary': {
      // Ireland has no national typing standard. Public Appointments
      // Service Clerical Officer competitions through publicjobs.ie
      // generally use online aptitude tests and interview; typing is
      // not a standard stage. Clerical employers commonly expect
      // 35-50 WPM where typing is checked. HSE medical and legal
      // secretary employers commonly expect audio typing 50-60+ WPM,
      // set by the employer. Benchmarks here are site standards;
      // copy practice live, audio and Irish (Gaeilge) planned later.
      const isSecretary = examId === 'ireland-hse-medical-legal-secretary';
      const reqSpeed = isSecretary ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isSecretary
        ? 'Ireland HSE Medical / Legal Secretary (50 WPM Employer-Expected Benchmark, 95 Percent Accuracy, 5-Minute Copy Practice)'
        : 'Ireland Public Service Clerical Officer (40 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsIe = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsIe / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Ireland ${isSecretary ? 'medical / legal secretary' : 'public service clerical'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact booklet or job specification; ${isSecretary ? 'audio typing expectations are set by the employer and there is no national exam' : 'there is no national typing standard and clerical competitions generally use aptitude tests and interview'}.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact booklet or job specification.`;
      break;
    }

    case 'new-zealand-public-service-admin':
    case 'new-zealand-health-medical-secretary': {
      // New Zealand has no national typing test. Ministries, Crown
      // entities, councils and Health New Zealand recruit
      // separately; position descriptions on NZ Government Jobs
      // state any skills test. Admin employers commonly look for
      // 40-55 WPM where typing is checked. Health advert-printed
      // examples: 50 WPM or more essential (Nelson Hospital) and
      // at least 60 WPM at 95 percent accuracy (Palmerston North
      // Hospital). Benchmarks here are site standards; copy
      // practice live, audio and te reo Maori planned later.
      const isMedical = examId === 'new-zealand-health-medical-secretary';
      const reqSpeed = isMedical ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isMedical
        ? 'New Zealand Health Medical Secretary (50 WPM Advert-Printed Benchmark, 95 Percent Accuracy, 5-Minute Copy Practice)'
        : 'New Zealand Public Service Admin (40 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsNz = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsNz / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the New Zealand ${isMedical ? 'health medical secretary' : 'public service admin'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact position description; ${isMedical ? 'advert-printed examples run 50-60 WPM and there is no national exam' : 'there is no national typing test and each agency sets its own requirement'}.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact position description.`;
      break;
    }

    case 'saudi-admin-data-entry':
    case 'saudi-bilingual-secretary-document-controller': {
      // Saudi Arabia: no published national typing speed
      // standard was verified. Jadarat is the unified national
      // employment platform and each job advertisement states
      // its own requirement. Admin and data entry employers
      // commonly expect 35-40 WPM; bilingual secretary and
      // document controller roles commonly expect 40-50 WPM
      // English with 95 percent accuracy alongside Arabic.
      // Benchmarks here are site standards; English copy
      // practice live, Arabic planned later, never claimed.
      const isSecretary = examId === 'saudi-bilingual-secretary-document-controller';
      const reqSpeed = isSecretary ? 45 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isSecretary
        ? 'Saudi Bilingual Secretary / Document Controller (45 WPM Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)'
        : 'Saudi Arabia Admin / Data Entry (40 WPM Benchmark, 95 Percent Accuracy, 5-Minute Practice)';
      targetSpeed = reqSpeed;
      const netWordsSaudi = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsSaudi / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Saudi ${isSecretary ? 'bilingual secretary / document controller' : 'admin / data entry'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact job advertisement; no published national typing standard was verified and Arabic practice is planned later.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute passages and verify your exact job advertisement.`;
      break;
    }

    case 'germany-ihk-tastschreiben':
    case 'germany-justiz-schreibkraft': {
      // Germany: no single national typing exam. The classic
      // measure is the 10-Minuten-Abschrift in Anschläge
      // (keystrokes) per minute with a strict error quotient;
      // IHK München floor is 1,200 Anschläge in 10 minutes at
      // most 0.36 percent errors on PC. Office employers
      // commonly expect 200-250 Anschläge/min, Justiz and
      // Kanzlei Schreibkraft roles 250-350. Benchmarks here
      // are site standards; German copy practice live.
      const isJustiz = examId === 'germany-justiz-schreibkraft';
      const reqSpeed = isJustiz ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isJustiz
        ? 'Germany Justiz / Schreibkraft (50 WPM Benchmark, about 250 Anschläge/min, 95 Percent Accuracy, 5-Minute German Copy Practice)'
        : 'Germany IHK Tastschreiben / Büromanagement (40 WPM Benchmark, about 200 Anschläge/min, 95 Percent Accuracy, 5-Minute German Copy Practice)';
      targetSpeed = reqSpeed;
      const netWordsGermany = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsGermany / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Germany ${isJustiz ? 'Justiz / Schreibkraft' : 'IHK Tastschreiben / Büromanagement'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact Prüfungsordnung or Ausschreibung; Germany has no single national typing exam.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute German passages and verify your exact Prüfungsordnung or Ausschreibung.`;
      break;
    }

    case 'france-adjoint-administratif':
    case 'france-greffier-secretariat': {
      // France: no published typing speed for the adjoint
      // administratif concours (territorial bureautique test is
      // 15 minutes, coefficient 1, office software aptitude).
      // Secretarial employers commonly expect 45-60 WPM.
      // Benchmarks here are site standards; French copy
      // practice live, AZERTY recommended.
      const isGreffier = examId === 'france-greffier-secretariat';
      const reqSpeed = isGreffier ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isGreffier
        ? 'France Greffier / Secrétariat (50 WPM Benchmark, 95 Percent Accuracy, 5-Minute French Copy Practice)'
        : 'France Adjoint Administratif Bureautique (40 WPM Benchmark, 95 Percent Accuracy, 5-Minute French Copy Practice, No Published Official WPM)';
      targetSpeed = reqSpeed;
      const netWordsFrance = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsFrance / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the France ${isGreffier ? 'Greffier / Secrétariat' : 'Adjoint Administratif'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact avis de concours; France publishes no official typing speed for this concours.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute French passages and verify your exact avis de concours.`;
      break;
    }

    case 'japan-nihongo-wapro-kentei':
    case 'japan-bunsho-nyuryoku-speed': {
      // Japan counts characters, not words. Official Grade 2
      // standards: Wapro Kentei 500 characters in 10 minutes
      // with 3 deducted per mistake; Bunsho Nyuryoku Speed
      // 600 net characters in 10 minutes with 1 deducted per
      // error. Practice passages are spaced phrase by phrase;
      // spaces are excluded from the character count.
      const isBunsho = examId === 'japan-bunsho-nyuryoku-speed';
      const reqCharsPerMinute = isBunsho ? 60 : 50;
      const deductionPerMistake = isBunsho ? 1 : 3;
      scoringFormulaName = isBunsho
        ? 'Japan Bunsho Nyuryoku Speed Grade 2 (600 Net Japanese Characters in 10 Minutes, 1 Deducted per Error)'
        : 'Japan Nihongo Wapro Kentei Grade 2 (500 Japanese Characters in 10 Minutes, 3 Deducted per Mistake)';
      targetSpeed = reqCharsPerMinute / 5;
      const typedJapaneseChars = normTyped.replace(/\s/g, '').length;
      const netJapaneseChars = Math.max(
        0,
        typedJapaneseChars - deductionPerMistake * mistakesDetail.totalMistakes
      );
      const charsPerMinute = canScoreSpeed ? netJapaneseChars / safeElapsedMinutes : 0;
      netWpm = Math.round(charsPerMinute / 5);
      isQualified = charsPerMinute >= reqCharsPerMinute;
      qualificationReason = isQualified
        ? `Grade 2 pace met! Net ${Math.round(charsPerMinute)} Japanese characters a minute reaches the Japan ${isBunsho ? 'Bunsho Nyuryoku Speed' : 'Nihongo Wapro Kentei'} Grade 2 standard (${reqCharsPerMinute * 10} characters in 10 minutes). Verify the current syllabus with the Japan Testing Association.`
        : `Net ${Math.round(charsPerMinute)} Japanese characters a minute is below the Grade 2 standard of ${reqCharsPerMinute} characters a minute (${reqCharsPerMinute * 10} in 10 minutes). Train full 10-minute Japanese passages and verify the current syllabus.`;
      break;
    }

    case 'italy-concorso-amministrativo':
    case 'italy-assemblea-segreteria': {
      // Italy counts battute (keystrokes), not words:
      // 1 parola is about 5 battute. There is no single
      // national typing threshold; every bando sets its
      // own rules. Assemblea evidence: Assemblea
      // Regionale Siciliana 2023 copied about 1,340
      // battute in 5 minutes (about 270 battute a
      // minute finish pace), not a national standard.
      const isSegreteria = examId === 'italy-assemblea-segreteria';
      const reqSpeed = isSegreteria ? 55 : 40;
      const reqBattute = isSegreteria ? 275 : 200;
      const reqAccuracy = 95;
      scoringFormulaName = isSegreteria
        ? 'Italy Assemblea Segreteria (275 Battute a Minute Benchmark, 55 WPM Equivalent, 95 Percent Accuracy, 5-Minute Italian Copy Practice)'
        : 'Italy Concorso Amministrativo (200 Battute a Minute Benchmark, 40 WPM Equivalent, 95 Percent Accuracy, 5-Minute Italian Copy Practice, No National Threshold)';
      targetSpeed = reqSpeed;
      const netWordsItaly = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsItaly / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM (about ${netWpm * 5} battute a minute) at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Italy ${isSegreteria ? 'Assemblea Segreteria' : 'Concorso Amministrativo'} practice benchmark (>= ${reqBattute} battute a minute, >= ${reqAccuracy} percent accuracy). Verify your exact bando; Italy has no single national typing threshold.`
        : `Net speed ${netWpm} WPM (about ${netWpm * 5} battute a minute) at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqBattute} battute a minute at ${reqAccuracy} percent accuracy. Train full 5-minute Italian passages and verify your exact bando.`;
      break;
    }

    case 'brazil-concurso-administrativo':
    case 'brazil-escrivao-policia-civil': {
      // Brazil counts toques líquidos (net keystrokes),
      // not words, and has no single national minimum:
      // each concurso edital sets duration, formula and
      // error cost. Published examples run 100-140
      // toques líquidos a minute, deducting 2-3 toques
      // per error, plus the FGV mark-out-of-ten format.
      const isEscrivao = examId === 'brazil-escrivao-policia-civil';
      const reqSpeed = isEscrivao ? 28 : 24;
      const reqToques = isEscrivao ? 140 : 120;
      const reqAccuracy = isEscrivao ? 97 : 95;
      scoringFormulaName = isEscrivao
        ? 'Brazil Escrivão Polícia Civil (140 Toques Líquidos a Minute Benchmark, 28 WPM Equivalent, 97 Percent Accuracy, 5-Minute Portuguese Copy Practice, Edital-Set Standard)'
        : 'Brazil Concurso Administrativo (120 Toques Líquidos a Minute Benchmark, 24 WPM Equivalent, 95 Percent Accuracy, 10-Minute Portuguese Copy Practice, No National Minimum)';
      targetSpeed = reqSpeed;
      const netWordsBrazil = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsBrazil / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM (about ${netWpm * 5} toques líquidos a minute) at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Brazil ${isEscrivao ? 'Escrivão Polícia Civil' : 'Concurso Administrativo'} practice benchmark (>= ${reqToques} toques líquidos a minute, >= ${reqAccuracy} percent accuracy). Verify your exact edital; Brazil has no single national minimum and published editais deduct 2-3 toques per error.`
        : `Net speed ${netWpm} WPM (about ${netWpm * 5} toques líquidos a minute) at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqToques} toques líquidos a minute at ${reqAccuracy} percent accuracy. Train full ${isEscrivao ? '5' : '10'}-minute Portuguese passages on an ABNT2 keyboard and verify your exact edital.`;
      break;
    }


    case 'thailand-clerical-officer':
    case 'thailand-meeting-report-officer': {
      // Thailand: no single national typing cutoff; each
      // agency announcement sets its own figure. Published
      // examples: clerical Thai 25 / English 25 net words
      // a minute, meeting-report Thai 35 / English 25.
      // Old OCSC formula: 4 Thai keystrokes = 1 word,
      // minus 10 words per wrong word, so accuracy beats
      // raw speed. Practice passages are spaced word by
      // word; spaces are excluded from the keystroke count.
      const isMeeting = examId === 'thailand-meeting-report-officer';
      const reqSpeed = isMeeting ? 35 : 25;
      scoringFormulaName = isMeeting
        ? 'Thailand Meeting Report Officer (Thai 35 Net Words a Minute Announcement Example, OCSC Formula 4 Keystrokes a Word Minus 10 Words per Wrong Word, 5-Minute Thai Spaced-Word Practice)'
        : 'Thailand Clerical Officer (Thai 25 Net Words a Minute Announcement Example, OCSC Formula 4 Keystrokes a Word Minus 10 Words per Wrong Word, 5-Minute Thai Spaced-Word Practice)';
      targetSpeed = reqSpeed;
      const thaiKeystrokes = normTyped.replace(/\s/g, '').length;
      const netThaiWords = Math.max(
        0,
        thaiKeystrokes / 4 - 10 * mistakesDetail.totalMistakes
      );
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netThaiWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= reqSpeed;
      qualificationReason = isQualified
        ? `Announcement-example pace met! OCSC-style net speed ${netWpm} Thai words a minute reaches the Thailand ${isMeeting ? 'meeting-report officer' : 'clerical officer'} published example (${reqSpeed} net words a minute). Verify your exact announcement; Thailand has no single national cutoff.`
        : `OCSC-style net speed ${netWpm} Thai words a minute is below the published example of ${reqSpeed} net words a minute. Remember one wrong word deducts ten words, so protect accuracy, train full 5-minute Thai passages on a Kedmanee keyboard and verify your exact announcement.`;
      break;
    }

    case 'vietnam-van-thu-hanh-chinh':
    case 'vietnam-thu-ky-y-khoa': {
      // Vietnam: no verified national typing cutoff.
      // The công chức exam has no standard typing
      // stage; employer evidence runs 50-60 từ a
      // minute for thư ký roles. Practice benchmarks
      // are site standards, disclosed as such.
      const isThuKy = examId === 'vietnam-thu-ky-y-khoa';
      const reqSpeed = isThuKy ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isThuKy
        ? 'Vietnam Thư Ký / Thư Ký Y Khoa (50 WPM Vietnamese Practice Benchmark, 95 Percent Accuracy, 5-Minute Telex Copy Practice, Employer-Set Standard)'
        : 'Vietnam Văn Thư / Hành Chính Văn Phòng (40 WPM Vietnamese Practice Benchmark, 95 Percent Accuracy, 5-Minute Telex Copy Practice, No Verified National Cutoff)';
      targetSpeed = reqSpeed;
      // Vietnamese từ are short syllables, so count
      // actual typed words, not chars/5, to match the
      // từ a minute employer figures.
      const typedWordsVietnam = normTyped.trim() ? normTyped.trim().split(/\s+/).length : 0;
      const netWordsVietnam = Math.max(0, typedWordsVietnam - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsVietnam / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Vietnam ${isThuKy ? 'Thư Ký / Thư Ký Y Khoa' : 'Văn Thư / Hành Chính Văn Phòng'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact recruitment notice; Vietnam has no verified national typing cutoff.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute Vietnamese passages with Telex input, protect tone marks, and verify your exact recruitment notice.`;
      break;
    }

    case 'kenya-psc-office-administrator':
    case 'kenya-secretary-copy-typist': {
      // Kenya typing runs through the KNEC Business
      // Education certificate ladder: Typewriting I 30,
      // II 40, III 50 w.p.m. Assistant Office
      // Administrator adverts ask Typewriting III 50
      // with Shorthand II 80; Secretary adverts ask
      // Typewriting II 40. Practice benchmarks match
      // those speeds; practice is not a KNEC certificate.
      const isPscAdmin = examId === 'kenya-psc-office-administrator';
      const reqSpeed = isPscAdmin ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isPscAdmin
        ? 'Kenya PSC Office Administrator (KNEC Typewriting III 50 WPM Practice Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)'
        : 'Kenya Secretary / Copy Typist (KNEC Typewriting II 40 WPM Practice Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)';
      targetSpeed = reqSpeed;
      const netWordsKenya = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsKenya / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Kenya ${isPscAdmin ? 'PSC Office Administrator KNEC Typewriting III' : 'Secretary KNEC Typewriting II'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). This practice is not a KNEC certificate; verify your exact advert.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute English passages, protect names, dates and file references, and verify your exact advert.`;
      break;
    }

    case 'nigeria-confidential-secretary':
    case 'nigeria-typist-secretariat-assistant': {
      // Nigeria typing runs through the Scheme of
      // Service certificate ladder: Confidential
      // Secretary IV shorthand/typewriting 80/35,
      // III 100/50, II 120/60 w.p.m.; Typist entry
      // 25, Grade II 35, Grade I 50. Practice
      // benchmarks match the typing speeds;
      // shorthand is separate and practice is not
      // a certificate.
      const isConfidential = examId === 'nigeria-confidential-secretary';
      const reqSpeed = isConfidential ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isConfidential
        ? 'Nigeria Confidential Secretary (Scheme of Service Grade III Typewriting 50 WPM Practice Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)'
        : 'Nigeria Typist / Secretariat Assistant (Scheme of Service Typist Ladder 40 WPM Practice Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)';
      targetSpeed = reqSpeed;
      const netWordsNigeria = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsNigeria / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Nigeria ${isConfidential ? 'Confidential Secretary Grade III typewriting' : 'Typist / Secretariat Assistant'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). This practice is not a certificate and shorthand is separate; verify your exact advert.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute English passages, protect names, dates and file references, and verify your exact advert.`;
      break;
    }

    case 'ghana-civil-service-secretary':
    case 'ghana-typist-records-assistant': {
      // Ghana has no single national typing exam
      // day. Government Secretarial School trains
      // the Secretarial Class; public service
      // secretary adverts have printed 50 w.p.m.
      // with typing assessment. Typist/records is
      // advert-set with no verified grade figure
      // claimed; shorthand separate, practice is
      // not a certificate.
      const isSecretary = examId === 'ghana-civil-service-secretary';
      const reqSpeed = isSecretary ? 50 : 40;
      const reqAccuracy = 95;
      scoringFormulaName = isSecretary
        ? 'Ghana Civil Service Secretary (Advert-Printed 50 WPM Practice Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)'
        : 'Ghana Typist / Records Assistant (Advert-Set 40 WPM Practice Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)';
      targetSpeed = reqSpeed;
      const netWordsGhana = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsGhana / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Ghana ${isSecretary ? 'Civil Service Secretary' : 'Typist / Records Assistant'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). This practice is not a certificate and shorthand is separate; verify your exact advert.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute English passages, protect names, dates and file references, and verify your exact advert.`;
      break;
    }

    case 'egypt-admin-data-entry':
    case 'egypt-bilingual-secretary-executive-assistant': {
      // Egypt has no verified single national
      // typing standard. Hiring is agency and
      // advert set; adverts ask good speed with
      // high accuracy plus Arabic and English.
      // Arabic typing planned later, practice is
      // not a certificate.
      const isSecretaryEg = examId === 'egypt-bilingual-secretary-executive-assistant';
      const reqSpeedEg = isSecretaryEg ? 45 : 40;
      const reqAccuracyEg = 95;
      scoringFormulaName = isSecretaryEg
        ? 'Egypt Bilingual Secretary / Executive Assistant (Employer-Set 45 WPM Practice Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)'
        : 'Egypt Admin / Data Entry (Advert-Set 40 WPM Practice Benchmark, 95 Percent Accuracy, 5-Minute English Copy Practice)';
      targetSpeed = reqSpeedEg;
      const netWordsEgypt = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsEgypt / safeElapsedMinutes)) : 0;
      const accuracyPercentEg = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeedEg && accuracyPercentEg >= reqAccuracyEg;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercentEg.toFixed(1)} percent accuracy reaches the Egypt ${isSecretaryEg ? 'Bilingual Secretary / Executive Assistant' : 'Admin / Data Entry'} practice benchmark (>= ${reqSpeedEg} WPM, >= ${reqAccuracyEg} percent accuracy). Arabic typing is planned later and this practice is not a certificate; verify your exact advert.`
        : `Net speed ${netWpm} WPM at ${accuracyPercentEg.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeedEg} WPM at ${reqAccuracyEg} percent accuracy. Train full 5-minute English passages, protect names, dates and numbers, and verify your exact advert.`;
      break;
    }

    // Global exams batch 1 (29 Dec 2026): 12 verified
    // typing-related profiles across big countries.
    // Benchmarks are notice/advert based, disclosed on
    // each exam page; shorthand/audio/native parts are
    // separate where the real post requires them.
    case 'usa-911-dispatcher':
    case 'uk-legal-secretary':
    case 'canada-911-call-taker':
    case 'canada-medical-transcriptionist':
    case 'australia-triple-zero-call-taker':
    case 'pakistan-court-stenographer':
    case 'pakistan-data-entry-operator':
    case 'bangladesh-data-entry-operator':
    case 'bangladesh-stenographer-computer-operator':
    case 'nepal-computer-operator':
    case 'nepal-rastra-bank-typist':
    case 'philippines-court-stenographer':
    {
      const reqMapBatch1: Record<string, number> = { 'usa-911-dispatcher': 40, 'uk-legal-secretary': 60, 'canada-911-call-taker': 40, 'canada-medical-transcriptionist': 60, 'australia-triple-zero-call-taker': 40, 'pakistan-court-stenographer': 40, 'pakistan-data-entry-operator': 40, 'bangladesh-data-entry-operator': 20, 'bangladesh-stenographer-computer-operator': 30, 'nepal-computer-operator': 40, 'nepal-rastra-bank-typist': 40, 'philippines-court-stenographer': 40 };
      const reqSpeedB1 = reqMapBatch1[examId] ?? 40;
      const reqAccuracyB1 = 95;
      scoringFormulaName = `Global Batch 1 Practice Benchmark (${reqSpeedB1} WPM English, 95 Percent Accuracy, 5-Minute Copy Practice, Verify Exact Notice)`;
      targetSpeed = reqSpeedB1;
      const netWordsB1 = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsB1 / safeElapsedMinutes)) : 0;
      const accuracyPercentB1 = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeedB1 && accuracyPercentB1 >= reqAccuracyB1;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercentB1.toFixed(1)} percent accuracy reaches the practice benchmark (>= ${reqSpeedB1} WPM, >= 95 percent accuracy). Verify your exact notice; shorthand, dictation, audio or native-language parts are separate where required.`
        : `Net speed ${netWpm} WPM at ${accuracyPercentB1.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeedB1} WPM at 95 percent accuracy. Train full 5-minute passages and verify your exact notice.`;
      break;
    }

    // Global exams batch 2 (29 Dec 2026): 32 verified
    // typing-related profiles in remaining countries.
    // Benchmarks are notice/advert based, disclosed on
    // each exam page; shorthand/audio/native parts are
    // separate where the real post requires them.
    case 'sri-lanka-court-stenographer':
    case 'sri-lanka-management-assistant':
    case 'malaysia-data-entry-clerk':
    case 'uae-arabic-legal-typist':
    case 'uae-medical-transcriptionist':
    case 'singapore-transcript-editor':
    case 'ireland-garda-control-room':
    case 'ireland-dictaphone-typist':
    case 'new-zealand-court-reporter':
    case 'new-zealand-fenz-dispatcher':
    case 'south-africa-data-capturer':
    case 'south-africa-litigation-secretary':
    case 'egypt-bpo-customer-support':
    case 'germany-kriminalpolizei-schreibdienst':
    case 'germany-medizinischer-schreibdienst':
    case 'france-secretaire-medical':
    case 'france-stenotypiste-transcription':
    case 'italy-stenodattilografo':
    case 'spain-administrativo-servicios-generales':
    case 'brazil-oficial-promotoria-mpsp':
    case 'japan-chat-operator':
    case 'korea-data-entry-clerk':
    case 'indonesia-data-entry-specialist':
    case 'indonesia-billing-customer-service':
    case 'vietnam-data-entry-operator':
    case 'vietnam-health-records-data-entry':
    case 'kenya-hansard-reporter':
    case 'kenya-judiciary-qa-transcriber':
    case 'nigeria-data-entry-officer':
    case 'nigeria-waec-typewriting':
    case 'ghana-court-recorder':
    case 'ghana-us-embassy-admin-assistant':
    case 'epfo-ssa':
    case 'esic-udc':
    case 'fci-typist':
    case 'kvs-jsa':
    case 'nvs-junior-assistant':
    case 'drdo-ceptam-admin':
    case 'rssb-ldc':
    case 'up-police-computer-operator':
    case 'mp-esb-group4':
    case 'haryana-setc-clerk':
    case 'uksssc-junior-assistant':
    case 'wbpsc-clerkship':
    case 'turkey-zabit-katibi':
    case 'hong-kong-clerical-officer':
    case 'mauritius-word-processing-operator':
    case 'trinidad-clerk-typist':
    case 'jamaica-secretary':
    case 'fiji-steno-typist':
    case 'zambia-typist':
    case 'uganda-stenographer-secretary':
    case 'tanzania-personal-secretary':
    case 'guyana-typist-clerk':
    case 'seychelles-reporter':
    case 'capf-hc-ministerial':
    case 'cbse-junior-assistant':
    case 'army-agniveer-clerk':
    case 'punjab-psssb-clerk':
    case 'jkssb-junior-assistant':
    case 'cgssb-assistant-grade-3':
    {
      const reqMapBatch2: Record<string, [number, number]> = { 'sri-lanka-court-stenographer': [25, 95], 'sri-lanka-management-assistant': [30, 95], 'malaysia-data-entry-clerk': [50, 95], 'uae-arabic-legal-typist': [60, 95], 'uae-medical-transcriptionist': [60, 98], 'singapore-transcript-editor': [50, 99], 'ireland-garda-control-room': [40, 95], 'ireland-dictaphone-typist': [50, 95], 'new-zealand-court-reporter': [70, 98], 'new-zealand-fenz-dispatcher': [45, 95], 'south-africa-data-capturer': [45, 97], 'south-africa-litigation-secretary': [60, 95], 'egypt-bpo-customer-support': [35, 95], 'germany-kriminalpolizei-schreibdienst': [40, 95], 'germany-medizinischer-schreibdienst': [30, 98], 'france-secretaire-medical': [40, 98], 'france-stenotypiste-transcription': [42, 98], 'italy-stenodattilografo': [50, 95], 'spain-administrativo-servicios-generales': [54, 95], 'brazil-oficial-promotoria-mpsp': [33, 95], 'japan-chat-operator': [20, 95], 'korea-data-entry-clerk': [20, 95], 'indonesia-data-entry-specialist': [50, 90], 'indonesia-billing-customer-service': [40, 95], 'vietnam-data-entry-operator': [28, 95], 'vietnam-health-records-data-entry': [50, 98], 'kenya-hansard-reporter': [30, 98], 'kenya-judiciary-qa-transcriber': [30, 98], 'nigeria-data-entry-officer': [40, 98], 'nigeria-waec-typewriting': [40, 95], 'ghana-court-recorder': [50, 98], 'ghana-us-embassy-admin-assistant': [40, 95], 'epfo-ssa': [35, 95], 'esic-udc': [35, 95], 'fci-typist': [40, 95], 'kvs-jsa': [35, 95], 'nvs-junior-assistant': [35, 95], 'drdo-ceptam-admin': [35, 95], 'rssb-ldc': [18, 95], 'up-police-computer-operator': [30, 95], 'mp-esb-group4': [30, 95], 'haryana-setc-clerk': [30, 95], 'uksssc-junior-assistant': [14, 95], 'wbpsc-clerkship': [20, 95], 'turkey-zabit-katibi': [30, 95], 'hong-kong-clerical-officer': [30, 95], 'mauritius-word-processing-operator': [25, 95], 'trinidad-clerk-typist': [45, 95], 'jamaica-secretary': [40, 95], 'fiji-steno-typist': [40, 95], 'zambia-typist': [45, 95], 'uganda-stenographer-secretary': [40, 95], 'tanzania-personal-secretary': [60, 95], 'guyana-typist-clerk': [35, 95], 'seychelles-reporter': [45, 95], 'capf-hc-ministerial': [35, 95], 'cbse-junior-assistant': [35, 95], 'army-agniveer-clerk': [30, 95], 'punjab-psssb-clerk': [30, 92], 'jkssb-junior-assistant': [35, 90], 'cgssb-assistant-grade-3': [17, 75] };
      const [reqSpeedB2, reqAccuracyB2] = reqMapBatch2[examId] ?? [40, 95];
      scoringFormulaName = `Global Batch 2 Practice Benchmark (${reqSpeedB2} WPM, ${reqAccuracyB2} Percent Accuracy Target, 5-Minute Copy Practice, Verify Exact Notice)`;
      targetSpeed = reqSpeedB2;
      const netWordsB2 = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsB2 / safeElapsedMinutes)) : 0;
      const accuracyPercentB2 = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeedB2 && accuracyPercentB2 >= reqAccuracyB2;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercentB2.toFixed(1)} percent accuracy reaches the practice benchmark (>= ${reqSpeedB2} WPM, >= ${reqAccuracyB2} percent accuracy). Verify your exact notice; shorthand, dictation, audio or native-language parts are separate where required.`
        : `Net speed ${netWpm} WPM at ${accuracyPercentB2.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeedB2} WPM at ${reqAccuracyB2} percent accuracy. Train full 5-minute passages and verify your exact notice.`;
      break;
    }

    case 'spain-cortes-generales':
    case 'spain-auxiliar-administrativo': {
      // Spain counts pulsaciones (keystrokes), not words.
      // Cortes Generales BOE-A-2025-13262: 10-minute
      // transcription, minimum 250 net pulsaciones a
      // minute, each error penalises 5, errors max 3
      // percent of gross. Auxiliar local/autonómico has
      // no single national figure; bases commonly report
      // 200-280 net pulsaciones a minute.
      const isCortes = examId === 'spain-cortes-generales';
      const reqSpeed = isCortes ? 50 : 45;
      const reqPulsaciones = isCortes ? 250 : 225;
      const reqAccuracy = isCortes ? 97 : 95;
      scoringFormulaName = isCortes
        ? 'Spain Cortes Generales Administrativo (250 Net Pulsaciones a Minute, BOE 2025, Error Penalises 5, Max 3 Percent Errors, 10-Minute Spanish Transcription)'
        : 'Spain Auxiliar Administrativo (225 Pulsaciones a Minute Benchmark, 45 WPM Equivalent, 95 Percent Accuracy, 5-Minute Spanish Copy Practice, No National Figure)';
      targetSpeed = reqSpeed;
      const netWordsSpain = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsSpain / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM (about ${netWpm * 5} net pulsaciones a minute) at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Spain ${isCortes ? 'Cortes Generales BOE standard' : 'Auxiliar Administrativo practice benchmark'} (>= ${reqPulsaciones} pulsaciones a minute, >= ${reqAccuracy} percent accuracy). ${isCortes ? 'Remember each error penalises 5 pulsaciones and errors must stay within 3 percent of gross; verify your convocatoria in the BOE.' : 'Verify your exact bases; Spain has no single national figure.'}`
        : `Net speed ${netWpm} WPM (about ${netWpm * 5} net pulsaciones a minute) at ${accuracyPercent.toFixed(1)} percent accuracy is below the ${isCortes ? 'BOE standard' : 'practice benchmark'} of ${reqPulsaciones} pulsaciones a minute at ${reqAccuracy} percent accuracy. Train full ${isCortes ? '10' : '5'}-minute Spanish passages and verify your ${isCortes ? 'convocatoria in the BOE' : 'exact bases'}.`;
      break;
    }

    case 'indonesia-cpns-admin':
    case 'indonesia-court-transcriber': {
      // Indonesia: CPNS has no single national typing exam;
      // typing appears only in an instansi SKB practical.
      // Court evidence is advert-printed: mkri.id April 2024
      // ad hoc transcribers at least 350 characters a minute
      // (about 70 WPM), not a national court standard.
      const isCourt = examId === 'indonesia-court-transcriber';
      const reqSpeed = isCourt ? 70 : 35;
      const reqAccuracy = 95;
      scoringFormulaName = isCourt
        ? 'Indonesia Court Transcriber (350 Characters a Minute Evidence, About 70 WPM Benchmark, 95 Percent Accuracy, 5-Minute Bahasa Indonesia Copy Practice)'
        : 'Indonesia CPNS Agency Admin (35 WPM Benchmark, 95 Percent Accuracy, 5-Minute Bahasa Indonesia Copy Practice, No National Typing Exam)';
      targetSpeed = reqSpeed;
      const netWordsIndonesia = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWordsIndonesia / safeElapsedMinutes)) : 0;
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified = netWpm >= reqSpeed && accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Indonesia ${isCourt ? 'Court Transcriber' : 'CPNS Agency Admin'} practice benchmark (>= ${reqSpeed} WPM, >= ${reqAccuracy} percent accuracy). Verify your exact official announcement; Indonesia has no single national typing exam.`
        : `Net speed ${netWpm} WPM at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqSpeed} WPM at ${reqAccuracy} percent accuracy. Train full 5-minute Bahasa Indonesia passages and verify your exact official announcement.`;
      break;
    }

    case 'korea-word-processor':
    case 'korea-itq-hangul': {
      // Korea counts keystrokes per minute (타수), not words.
      // Neither the KCCI Word Processor qualification nor KPC
      // ITQ publishes a keystroke cutoff, so these are honest
      // practice benchmarks: 350타/min safe pace for the
      // 30-minute Word Processor practical, 400타/min office
      // pace for ITQ. Keystrokes are estimated as Hangul
      // syllables typed times 2.48 (average Dubeolsik
      // keystrokes per syllable), spaces excluded, with
      // incorrect syllables deducted first.
      const isItq = examId === 'korea-itq-hangul';
      const reqKeystrokesPerMinute = isItq ? 400 : 350;
      const reqAccuracy = 95;
      scoringFormulaName = isItq
        ? 'Korea ITQ Hangul (400 Keystrokes a Minute Practice Benchmark, No Published Official Cutoff)'
        : 'Korea Word Processor 워드프로세서 (350 Keystrokes a Minute Practice Benchmark, No Published Official Cutoff)';
      targetSpeed = reqKeystrokesPerMinute / 10;
      const typedSyllables = normTyped.replace(/\s/g, '').length;
      const netSyllables = Math.max(0, typedSyllables - incorrectChars);
      const keystrokesPerMinute = canScoreSpeed
        ? (netSyllables * 2.48) / safeElapsedMinutes
        : 0;
      netWpm = Math.round(keystrokesPerMinute / 10);
      const accuracyPercent = Math.max(0, 100 - mistakePercentage);
      isQualified =
        keystrokesPerMinute >= reqKeystrokesPerMinute &&
        accuracyPercent >= reqAccuracy;
      qualificationReason = isQualified
        ? `Practice benchmark met! Estimated ${Math.round(keystrokesPerMinute)} keystrokes a minute (타수) at ${accuracyPercent.toFixed(1)} percent accuracy reaches the Korea ${isItq ? 'ITQ Hangul' : 'Word Processor'} practice benchmark (${reqKeystrokesPerMinute}타/min). Neither exam publishes an official keystroke cutoff; verify the current syllabus.`
        : `Estimated ${Math.round(keystrokesPerMinute)} keystrokes a minute (타수) at ${accuracyPercent.toFixed(1)} percent accuracy is below the practice benchmark of ${reqKeystrokesPerMinute}타/min at ${reqAccuracy} percent accuracy. Train full 5-minute Korean passages on the Dubeolsik layout.`;
      break;
    }

    default: {
      // Practice Mode / General Standard Scoring (separate from official exam penalties)
      scoringFormulaName =
        effectiveScoringMode === 'practice' && examConfig
          ? `Practice Mode (${examConfig.name} Passage — Site Standard Net WPM)`
          : 'Site Standard Net WPM Evaluation (Practice Mode)';
      const practiceTarget = language === 'hindi' ? Math.min(targetSpeed, 25) : Math.max(targetSpeed, 30);
      targetSpeed = examConfig ? targetSpeed : practiceTarget;
      const netWords = Math.max(0, grossWords - effectiveMistakeWords);
      netWpm = canScoreSpeed ? Math.max(0, Math.round(netWords / safeElapsedMinutes)) : 0;
      isQualified = netWpm >= targetSpeed && accuracy >= 90;
      qualificationReason = isQualified
        ? `Practice Goal Met! Net speed: ${netWpm} WPM with ${accuracy}% accuracy (Site Standard Practice Formula).`
        : `Practice Mode: Aim for >= ${targetSpeed} WPM and >= 90% accuracy. Switch to Official Exam Mode for exam-specific rules.`;
      break;
    }
  }

  // Hard guard: kabhi bhi target se kam Net WPM par QUALIFIED nahi.
  // (KD-based cases me bhi net speed target se neeche ho to pass nahi;
  // KDPH-unit exam SSC CGL DEST isse alag hai, wahan kdph target hai.)
  if (isQualified && speedUnit === 'WPM' && netWpm < targetSpeed) {
    isQualified = false;
    qualificationReason = `Not Qualified: Net speed ${netWpm} WPM is below the target of ${targetSpeed} WPM.`;
  }

  // Calculate performance Grade. CPCT has no A+/A/B/C grade: its score card
  // shows NWPM with a language-wise scaled score percentage instead.
  let grade: string = 'Unqualified';
  if (isCpctExamMode) {
    grade = scaledScorePercent != null ? `${scaledScorePercent}% Scaled` : 'Not Qualified';
  } else if (isQualified) {
    if (netWpm >= targetSpeed + 15 && accuracy >= 98) {
      grade = 'A+';
    } else if (netWpm >= targetSpeed + 5 && accuracy >= 95) {
      grade = 'A';
    } else if (accuracy >= 90) {
      grade = 'B';
    } else {
      grade = 'C';
    }
  }

  const provisionalReason = isProvisional
    ? `Provisional result: you typed for ${Math.round(elapsedSeconds)}s, but speed is scored over a minimum of ${minimumScoringSeconds} seconds so a very short attempt cannot inflate WPM (raw pace before this rule: about ${elapsedSeconds > 0 ? (Math.round(((totalChars / 5) / (elapsedSeconds / 60)) * 10) / 10) : 0} gross WPM). Type for at least ${minimumScoringSeconds} seconds for a full result.`
    : undefined;

  return {
    grossWpm,
    netWpm,
    accuracy,
    totalChars,
    correctChars,
    incorrectChars,
    errors: incorrectChars,
    backspaceCount,
    keyDepressions,
    elapsedSeconds,
    remainingSeconds,
    isQualified,
    kdph,
    usesKdph,
    kdphTarget,
    mistakesDetail,
    fullMistakes: mistakesDetail.fullMistakes,
    halfMistakes: mistakesDetail.halfMistakes,
    totalMistakes: mistakesDetail.totalMistakes,
    allowedMistakes,
    penaltyMistakes,
    penaltyDeductionWords,
    errorPercentage,
    mistakePercentage,
    allowedErrorPercent,
    scaledScorePercent,
    correctWords: correctWordCount,
    incorrectWords: incorrectWordCount,
    grossWordCount,
    backspaceAllowed,
    ruleVerification,
    meritMarks,
    maxMeritMarks,
    targetSpeed,
    speedUnit,
    qualificationReason,
    scoringFormulaName,
    scoringMode: effectiveScoringMode,
    grade,
    isProvisional,
    provisionalReason,
    scoringElapsedSeconds: speedDenominatorSeconds,
    minimumScoringSeconds
  };
}
