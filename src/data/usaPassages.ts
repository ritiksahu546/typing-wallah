import { Passage } from '../types';

/**
 * USA passage batch (28 Dec 2026): 6 original English passages for
 * US Federal Clerk-Typist / Office Automation (OPM 40 WPM, 5-minute
 * sample, three or fewer errors) and California Office Assistant
 * (Typing) / Office Technician (Typing) (CalHR 40 WPM, 5-minute
 * proctored certificate) practice. Strictly original practice text —
 * NOT official test material and NOT copied from any competitor.
 * Practice here is not a proctored certificate. wordCount/charCount
 * are recomputed in passages.ts.
 */
export const USA_PASSAGES_BATCH: Passage[] = [
  {
    id: 'usa-eng-01', passageNumber: 132, title: 'The Federal Clerk Typist',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'usa-federal-clerk',
    targetExams: ['usa-federal-clerk', 'usa-california'], category: 'Syllabus',
    domain: 'Federal Office Work', syllabusTopic: 'Clerical Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The federal clerk typist keeps the written work of a government office moving every day. Letters, memoranda, reports, and forms pass across the desk in a steady stream, and each document must be typed accurately, formatted neatly, and delivered on time. The Office of Personnel Management sets the typing standard for clerk typist and office automation positions at forty words per minute, measured on a five minute sample with three or fewer errors. That standard is demanding because it joins speed with near perfect accuracy. A typist who rushes and leaves ten mistakes in a page has not met the requirement, however fast the fingers may move. In daily service the same discipline protects the public. A wrong digit in a case number, a misspelled name in a notice, or an incorrect date in an appointment letter can delay a benefit, confuse a veteran, or send a citizen to the wrong office. Careful clerks therefore read each draft before typing, check names and numbers twice, and proofread the finished page before it is signed. They keep files in order, protect private information, and answer questions politely. Candidates who practise five minute passages every day, count their errors honestly, and refuse to look at the keyboard usually reach the federal standard with calm and confidence.'
  },
  {
    id: 'usa-eng-02', passageNumber: 133, title: 'Five Minutes and Three Errors',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'usa-federal-clerk',
    targetExams: ['usa-federal-clerk', 'usa-california'], category: 'Syllabus',
    domain: 'Exam Preparation', syllabusTopic: 'Accuracy Standard', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Forty words per minute for five minutes, with no more than three errors, is the federal typing standard that every clerk typist candidate should understand before beginning practice. Five minutes at that speed means about two hundred standard words, or one thousand characters including spaces and punctuation. Three errors in one thousand characters allows fewer than one mistake in every three hundred characters, so accuracy must be trained as deliberately as speed. Many beginners make the opposite choice. They chase a high gross speed, ignore the red marks on the screen, and finish with a page that no supervisor could sign. A better method is to slow down until a full passage can be typed almost cleanly, then raise the pace in small steps while protecting the error count. Capital letters, commas, periods, and numbers deserve special drills because they cause a large share of mistakes. Candidates should record net speed and total errors after every attempt and study which keys failed. Short daily sessions with honest records build reliable skill faster than occasional long sessions without review. On the day of a performance test, a calm start, steady rhythm, and refusal to panic after a mistake will carry the candidate through the full five minutes. The standard rewards controlled, professional typing, and controlled typing is exactly what a federal office needs from its clerical staff every working day.'
  },
  {
    id: 'usa-eng-03', passageNumber: 134, title: 'Office Automation in Public Service',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'usa-federal-clerk',
    targetExams: ['usa-federal-clerk', 'usa-california'], category: 'Syllabus',
    domain: 'E-Governance', syllabusTopic: 'Office Automation', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Office automation has changed the daily work of clerks and assistants in every federal agency. Paper files still exist, but most letters are now prepared on computers, shared through secure systems, and stored in electronic folders that colleagues in other cities can open within seconds. An office automation clerk prepares correspondence, maintains spreadsheets, updates databases, schedules meetings, and helps citizens who submit forms online. The typing requirement remains forty words per minute because documents must still be produced quickly and correctly, whatever software the agency uses. Technology also brings new responsibilities. Passwords must be protected, private records must never be shared without authority, and backup copies must be kept so that a computer failure does not destroy important work. A careful assistant names files clearly, records dates consistently, and checks figures before a report is sent to a supervisor. When systems fail, calm problem solving and honest communication keep the office serving the public. Candidates preparing for these positions should practise ordinary office vocabulary, dates, addresses, and punctuation until they become automatic. They should also learn basic document formatting, because a fast typist who cannot produce a clean, professional page will struggle in service. Speed, accuracy, organisation, and courtesy together make the modern federal clerk a trusted member of the team.'
  },
  {
    id: 'usa-eng-04', passageNumber: 135, title: 'California Office Assistant Typing',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'usa-california',
    targetExams: ['usa-california', 'usa-federal-clerk'], category: 'Syllabus',
    domain: 'State Office Work', syllabusTopic: 'Office Assistant', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The California Office Assistant in a typing classification performs clerical work that supports a state department and the public it serves. Applications are received and checked, letters are typed from drafts, records are filed, and visitors are directed to the correct counter or telephone number. The classification requires the ability to type at a speed of not less than forty words per minute from ordinary manuscript, printed, or typewritten material. Candidates prove that ability with a typing certificate from a five minute test, proctored in person or virtually, issued within the last four years. Practice at home builds the skill, but an unproctored internet score is not the certificate that California departments accept, so candidates must plan a supervised test before they are hired. Daily work demands more than speed. Names, case numbers, and dates must be exact, private information must be guarded, and every document must be proofread before it leaves the office. A polite assistant who listens carefully and gives correct information saves citizens repeated trips and builds trust in state government. Candidates who practise five minute passages daily, protect accuracy, and learn common office vocabulary will approach the proctored test with confidence and carry a dependable professional skill into California state service.'
  },
  {
    id: 'usa-eng-05', passageNumber: 136, title: 'Preparing for the Proctored Certificate',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'usa-california',
    targetExams: ['usa-california', 'usa-federal-clerk'], category: 'Syllabus',
    domain: 'Exam Preparation', syllabusTopic: 'Typing Certificate', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A California typing certificate is a simple document with strict rules behind it. The test must last five minutes, it must be proctored either in person or virtually, the result must show at least forty words per minute for typing classifications, and departments honour certificates issued within the last four years. A one minute online score, however impressive, does not satisfy these requirements. Candidates should therefore treat home practice as training and the proctored test as the official measurement. Training works best when it copies the real conditions. Use a five minute timer, type ordinary office passages with capital letters and punctuation, and record both net speed and errors after every attempt. Aim for a safety margin above forty words per minute, because nerves, an unfamiliar keyboard, and a supervised room can reduce performance on the day. In the final week, practise at the same time of day as the appointment, sit with correct posture, and keep your eyes on the passage instead of the keys. If a mistake happens, continue calmly rather than stopping to worry. When the certificate is issued, keep the original safe and note its date, because it remains useful for four years. Careful preparation turns a strict requirement into a routine step toward a California state clerical career.'
  },
  {
    id: 'usa-eng-06', passageNumber: 137, title: 'Accuracy Is a Public Duty',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'usa-california',
    targetExams: ['usa-california', 'usa-federal-clerk'], category: 'Syllabus',
    domain: 'Public Service', syllabusTopic: 'Accuracy & Records', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Accuracy in clerical typing is not a private virtue; it is a public duty. Every notice, licence, benefit letter, and court or departmental record that a clerk types will be read by a citizen who may act on its words. An incorrect date can cause a missed hearing. A transposed digit can send payment to the wrong account. A misspelled name can make an official document useless to the person who needs it. This is why federal standards limit errors so strictly and why California insists on a supervised five minute certificate instead of an unverified online claim. Professional typists build habits that protect the record. They read the draft before they begin, type at a controlled rhythm, check numbers character by character, and proofread the finished page against the original. They keep confidential material secure and never guess at unclear handwriting when a supervisor can clarify it. Candidates can train these habits from the first day of practice. Count every error, review the keys that failed, and repeat difficult words until they are automatic. Speed will follow accuracy when practice is daily and honest. The clerk who types forty clean words per minute serves the public better than the clerk who types sixty careless ones, and both federal and California standards are written to reward exactly that dependable professional skill.'
  }
];
