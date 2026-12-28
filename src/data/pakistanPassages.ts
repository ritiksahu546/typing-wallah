import { Passage } from '../types';

/**
 * Pakistan FPSC / PPSC passage batch (28 Dec 2026): 6 original English
 * passages written for FPSC LDC / Stenotypist and PPSC Junior Clerk
 * typing practice. Strictly original practice text — NOT previous-year
 * papers and NOT copied from any competitor. Urdu typing is planned
 * later; these passages practise the English section only.
 * wordCount/charCount are recomputed in passages.ts.
 */
export const PAKISTAN_PASSAGES_BATCH: Passage[] = [
  {
    id: 'pakistan-eng-01', passageNumber: 120, title: 'Federal Secretariat Correspondence',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'pakistan-fpsc',
    targetExams: ['pakistan-fpsc', 'pakistan-ppsc'], category: 'Syllabus',
    domain: 'Office Work', syllabusTopic: 'Official Letters', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Work in a federal secretariat moves through files, notes, and official letters. Every letter carries a file number, the date, and a clear subject so that the receiving section can trace the matter without delay. A good draft states the background briefly, records the decision of the competent authority, and ends with the action required from the addressee. The dealing assistant must check names of officers, designations, and dates with great care, because a single wrong digit in a notification can create confusion in many offices. When a file is put up for approval, the noting portion should summarise the case in simple words and quote the relevant rule or earlier decision. Copies of important letters are sent to all concerned sections and a copy is placed on the office file for record. Modern offices also maintain an electronic diary of receipts and issues, which helps in tracking pending cases. A lower division clerk who types these letters neatly, keeps the record in order, and follows the instructions of senior officers earns trust quickly. Speed in typing is valuable, but accuracy, secrecy, and regular attendance matter just as much in government service.'
  },
  {
    id: 'pakistan-eng-02', passageNumber: 121, title: 'The Stenotypist and the Dictation Room',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'pakistan-fpsc',
    targetExams: ['pakistan-fpsc'], category: 'Syllabus',
    domain: 'Stenography', syllabusTopic: 'Dictation & Transcription', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The stenotypist holds a position of trust in every government office. During a meeting, the officer dictates letters, minutes, and instructions, and the stenotypist records every word in shorthand at high speed. Later, the same material is transcribed on the computer, corrected for spelling and punctuation, and presented for signature. This work demands a sharp ear, a strong vocabulary, and complete command over the keyboard. A small mistake in a figure, a name, or a date can change the meaning of an official order. For this reason, recruitment tests for stenotypist posts combine shorthand speed with a separate typing test. Candidates are expected to type English accurately at forty words per minute while keeping errors very low. Daily practice is the only reliable method of improvement. A candidate should take dictation for five minutes, transcribe it immediately, and compare the result with the original passage. Weak words and common phrases should be noted in a small register and revised every week. Calm nerves also matter on the day of the test. Those who practise under timed conditions, sit with correct posture, and avoid looking at the keys usually perform with confidence and steady speed.'
  },
  {
    id: 'pakistan-eng-03', passageNumber: 122, title: 'Public Service and the Citizen',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'pakistan-fpsc',
    targetExams: ['pakistan-fpsc', 'pakistan-ppsc'], category: 'Syllabus',
    domain: 'Public Administration', syllabusTopic: 'Citizen Services', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A citizen who visits a government office expects respectful behaviour and clear guidance. The clerk at the reception counter is often the first person the visitor meets, and that first impression shapes public opinion about the whole department. Files should be received with a proper diary number, and the applicant should be told honestly how long the work will take. When a document is incomplete, the deficiency must be pointed out politely in one visit so that the citizen does not travel again and again. Computerised records have made this service faster. Applications can be tracked online, and decisions are communicated through messages and letters. Yet technology cannot replace honesty and patience. An officer who listens carefully, explains the rule in simple language, and decides cases on merit builds public trust. Young people who join government service through competitive examinations should remember that their salary comes from public money. Punctuality, neat record keeping, and correct typing of orders are small duties, but together they decide whether an office is known for efficiency or for delay. True public service means treating every file as the problem of a real family waiting for an answer.'
  },
  {
    id: 'pakistan-eng-04', passageNumber: 123, title: 'Junior Clerk in a Punjab District Office',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'pakistan-ppsc',
    targetExams: ['pakistan-ppsc', 'pakistan-fpsc'], category: 'Syllabus',
    domain: 'District Administration', syllabusTopic: 'Clerical Work', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The junior clerk is the backbone of a district office in Punjab. From the morning diary of applications to the evening dispatch of letters, almost every paper passes through careful clerical hands. A junior clerk prepares drafts, maintains registers, types notices, and keeps the record room in proper order. When a senior officer asks for an old file, it should be produced within minutes, not after a search of several hours. This is possible only when every file carries a clear number and every register is updated daily. The Punjab Public Service Commission tests typing speed because modern offices depend on computers for correspondence, data entry, and online reporting. A candidate who types English at a steady speed with few errors can prepare letters and statements without delay. Along with typing, the clerk must learn basic computer operations, file management, and the use of spreadsheets for lists and accounts. Courtesy towards visitors is equally important. Farmers, students, and pensioners come to the office with urgent needs. A helpful clerk explains the procedure, checks the documents, and guides them to the right seat. Such conduct brings a good name to the office and to the province.'
  },
  {
    id: 'pakistan-eng-05', passageNumber: 124, title: 'E-Governance and Digital Records',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'pakistan-ppsc',
    targetExams: ['pakistan-ppsc', 'pakistan-fpsc'], category: 'Syllabus',
    domain: 'E-Governance', syllabusTopic: 'Digital Services', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Digital governance is changing the way public offices work across Pakistan. Land records, birth certificates, driving licences, and many other services are now available through computerised centres and online portals. A citizen can submit an application from home, pay the fee through a bank or mobile service, and receive updates without standing in long queues. Behind this convenience stands the careful work of clerks and computer operators who enter data correctly and verify every document. One wrong spelling in a name or one wrong digit in an identity card number can block a passport, a pension, or an admission. For this reason, typing accuracy is treated as a serious skill in recruitment. Departments expect new clerks to type official English cleanly, format documents properly, and protect passwords and personal data. Regular backups, clear file names, and dated folders keep digital records safe from loss. Candidates preparing for commission tests should practise on a standard keyboard, learn common office vocabulary, and revise punctuation rules. Technology will keep changing, but the need for honest, accurate, and disciplined clerical work will remain at the centre of public administration for many years to come.'
  },
  {
    id: 'pakistan-eng-06', passageNumber: 125, title: 'Preparing for the Commission Typing Test',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'pakistan-ppsc',
    targetExams: ['pakistan-ppsc', 'pakistan-fpsc'], category: 'Syllabus',
    domain: 'Exam Preparation', syllabusTopic: 'Typing Strategy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Success in a commission typing test is rarely a matter of luck. It is the result of a planned routine followed for several weeks. A wise candidate first reads the advertisement carefully and notes the required speed, the duration of the test, and whether backspace is allowed. The next step is to measure the present speed honestly through a timed passage. Most beginners discover that errors, not slow fingers, are the real obstacle. Every wrong word reduces the net speed and creates tension during the test. Training should therefore begin with accuracy. Short daily sessions on the home row, followed by paragraphs of official English, build rhythm and confidence. Capital letters, numbers, and punctuation marks must be practised deliberately because office passages contain dates, file numbers, and proper names. Once accuracy becomes stable, the candidate can attempt full-length tests under examination conditions, without pausing and without looking at the keyboard. A margin above the required speed is essential, since nervousness on the test day usually reduces performance. Sleep, a calm mind, and reaching the centre early also help. Those who treat typing as a professional skill, rather than a last-week burden, generally qualify with comfort and carry the same skill into their service.'
  }
];
