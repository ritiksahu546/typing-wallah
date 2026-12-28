import { Passage } from '../types';

/**
 * South Africa passage batch (28 Dec 2026): 6 original English passages
 * for the twelfth international country. Honest pattern: South Africa
 * has no single national typing exam. DPSA vacancy circulars set the
 * requirement post by post. Office of the Chief Justice Typist adverts
 * repeatedly ask Grade 12 with typing at 35 words per minute for court
 * orders and documents, sometimes with dictaphone typing. Administration
 * clerk and data capturer adverts vary widely, commonly around 35 to 55
 * words per minute where a figure is printed, and some posts ask for a
 * supervised typing certificate, which an online practice score is not.
 * Practice here uses a 40 WPM benchmark at 95 percent accuracy for the
 * DPSA admin/data profile and 35 WPM at 95 percent for the OCJ court
 * typist profile, both over 5 minutes, as site standards. Afrikaans and
 * isiZulu practice are planned later; English is live now.
 * Strictly original practice text.
 */
export const SOUTH_AFRICA_PASSAGES_BATCH: Passage[] = [
  {
    id: 'south-africa-dpsa-eng-01', passageNumber: 174, title: 'The Administration Clerk and the Vacancy Circular',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'south-africa-dpsa-admin',
    targetExams: ['south-africa-dpsa-admin'], category: 'Syllabus',
    domain: 'Public Administration', syllabusTopic: 'Admin Clerk Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'An administration clerk in a South African government department keeps files, registers, and correspondence moving between offices that serve the public every day. Vacancies are advertised through the weekly public service circular, and each advert states its own requirements, because there is no single national typing examination that covers every post. One department may ask for a typing speed, another may test computer literacy at interview, and a third may simply expect accurate work on Microsoft Office from the first week. That is why the advert for the exact post, with its reference number and closing date, is always the authority. The daily work itself is steady and precise: capturing applications, updating registers, preparing memoranda, answering telephones, and helping members of the public who arrive with identity documents and questions. A wrong identity number, a misspelled surname, or a captured date in the wrong order can delay a payment, a permit, or a pension file for weeks. Practice here therefore uses a benchmark of forty words per minute at ninety five percent accuracy over five minutes, above the floor in many adverts, so that a safety margin exists under assessment pressure. Train on official vocabulary, reference numbers, dates, and South African place names until they no longer break the rhythm of the hands. Proofread every finished document before it leaves the desk. In public service, accuracy is not decoration; it is respect for the citizen waiting at the counter.'
  },
  {
    id: 'south-africa-dpsa-eng-02', passageNumber: 175, title: 'Data Capturing Without Losing the Record',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'south-africa-dpsa-admin',
    targetExams: ['south-africa-dpsa-admin'], category: 'Syllabus',
    domain: 'Data Capturing', syllabusTopic: 'Registers & Verification', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Data capturing looks simple from the doorway: a screen, a keyboard, and a stack of forms waiting to become records. Inside the work, however, every field matters. A data capturer in a provincial department, a municipality, or a national agency enters names, identity numbers, addresses, dates, and amounts that other officials will trust without seeing the original paper. Some adverts for this work print a demanding typing speed, because volume is the whole point of the post, while others test accuracy and computer literacy during selection. Either way, speed without verification is a liability. The professional habit is to capture in rhythm and verify in structure: read the form in sections, type without looking down, then check the critical fields against the source before saving. Numbers deserve special respect, since a transposed digit creates a person who does not exist or a payment that cannot be traced. Practice for five full minutes at forty words per minute or better, keep accuracy at ninety five percent or higher, and include dates, reference numbers, and long surnames in the training text. When a mistake occurs, do not panic, because panic produces a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Departments remember the capturer whose records can be trusted, and that reputation is built one clean register at a time, in every province, every working day.'
  },
  {
    id: 'south-africa-dpsa-eng-03', passageNumber: 176, title: 'Five Minutes at Forty Words in Pretoria',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'south-africa-dpsa-admin',
    targetExams: ['south-africa-dpsa-admin'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at forty words per minute means two hundred clean words without a long pause. The first minute usually feels easy. By the third minute, reference numbers, dates, department names, and long official words begin to test concentration. By the fifth minute, only trained rhythm keeps the hands accurate. Remember the honest position before training begins: South Africa has no single national typing examination, and the public service circular sets the requirement separately for every post. Some adverts ask for a supervised typing certificate, and an online practice score, however honestly earned, is not that certificate. What practice can do is make the skill real before the assessment day arrives. Train the full five minutes, keep accuracy at ninety five percent or better, and aim for forty five clean words per minute so that forty stays safe when nerves, an unfamiliar keyboard, or a watching official enter the picture. Looking down at the keys breaks rhythm and hides the coming text, exactly as it would while a citizen waits at the counter in Pretoria, Cape Town, Durban, or a small district office. Read slightly ahead of the fingers, return to the home row after every reach, and verify numbers before saving. Verify the exact speed, certificate, and closing date in your own advert, quote the reference number correctly, and let clean accuracy become the habit that carries through registers, memoranda, and daily records.'
  },
  {
    id: 'south-africa-ocj-eng-01', passageNumber: 177, title: 'The Court Typist and the Court Order',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'south-africa-ocj-court-typist',
    targetExams: ['south-africa-ocj-court-typist'], category: 'Syllabus',
    domain: 'Court Administration', syllabusTopic: 'Court Orders & Documents', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A typist in the Office of the Chief Justice works where words carry legal weight. Court orders, court documents, and reports must be typed exactly as directed, because a name, a case number, or a date typed incorrectly can confuse parties, advocates, and officials who act on the document afterwards. Adverts for these posts repeatedly ask for a Grade Twelve certificate and a typing speed of thirty five words per minute, together with computer literacy, knowledge of legal terminology, and an understanding of court procedures and rules. Some posts also mention dictaphone typing, where recorded speech becomes a clean typed record. The environment rewards calm accuracy under pressure: files arrive with endorsements, orders must be prepared for signature, and the public at the counter expects professional service guided by the Batho Pele principles. Practice here uses thirty five words per minute at ninety five percent accuracy over five minutes, matching the figure printed in recent adverts, while training a little faster builds a margin for difficult legal text. Learn the vocabulary of the court, keep case numbers exact, and proofread every order before it leaves the desk. In a court office, careful typing is part of how justice reaches people on paper.'
  },
  {
    id: 'south-africa-ocj-eng-02', passageNumber: 178, title: 'Dictaphone Typing and Legal Terminology',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'south-africa-ocj-court-typist',
    targetExams: ['south-africa-ocj-court-typist'], category: 'Syllabus',
    domain: 'Court Administration', syllabusTopic: 'Dictaphone & Legal Terms', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Dictaphone typing asks for two skills at once: listening with full attention and typing without losing the thread of the sentence. In a superior court office, a typist may transcribe recorded dictation, type orders from endorsements on the front of a court file, and prepare documents that advocates, judges, and litigants will rely on. Legal terminology cannot be guessed. Words that sound similar may mean very different things, and names of parties, divisions of the High Court, and case references must match the file exactly. That is why adverts combine the thirty five words per minute typing requirement with computer literacy, problem solving, communication skills, and the ability to work under pressure. Training should therefore mix speed passages with legal vocabulary, numbers, and dates, always at ninety five percent accuracy or better. Sit upright, keep the fingers on the home row, and read or listen slightly ahead of the hands so the next phrase is ready when the current one ends. When an unclear word appears in real dictation, mark it and verify rather than inventing a plausible substitute. Accuracy protects the record, and the record protects everyone who depends on the court. Steady, exact typing is a professional signature in the administration of justice across South Africa.'
  },
  {
    id: 'south-africa-ocj-eng-03', passageNumber: 179, title: 'Five Minutes at Thirty Five Words',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'south-africa-ocj-court-typist',
    targetExams: ['south-africa-ocj-court-typist'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at thirty five words per minute means one hundred and seventy five clean words, typed without a long pause and without losing accuracy on names, numbers, and legal terms. Recent Office of the Chief Justice adverts print exactly this speed for typist posts, alongside a Grade Twelve certificate, computer literacy, and knowledge of court procedures. The figure is a floor, not a ceiling, so training toward forty clean words per minute gives a margin when the passage is dense, the keyboard is unfamiliar, or the assessment room is tense. Practise the full five minutes and keep accuracy at ninety five percent or better. Looking down at the keyboard breaks rhythm and hides the coming text, exactly as it would while an order waits for signature. When a mistake occurs, do not panic, because panic creates a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Remember also what practice is not: an online score is preparation, not a supervised certificate, and the advert for the exact post remains the authority on requirements, reference numbers, and closing dates. Verify everything in the official circular, prepare the application form carefully, and let clean, steady typing become the habit that serves the court, the file, and the public every day.'
  }
];
