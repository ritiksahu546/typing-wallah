import { Passage } from '../types';

/**
 * Kenya passage batch (28 Dec 2026): 6 original English
 * passages for the twenty-seventh international country.
 * Honest pattern first: Kenya typing runs through the KNEC
 * Business Education Single and Group Certificates ladder,
 * Typewriting I 30 w.p.m., Typewriting II 40 w.p.m. and
 * Typewriting III 50 w.p.m., alongside Shorthand grades.
 * Public Service Commission and county adverts for Assistant
 * Office Administrator III repeatedly ask Typewriting III
 * (50 w.p.m.) or Computerised Document Processing III with
 * Shorthand II (80 w.p.m.), or a KNEC Diploma in Secretarial
 * Studies. Secretary adverts ask Typewriting II (40 w.p.m.)
 * and Copy Typist posts Typewriting I (30 w.p.m.). There is
 * no separate national typing exam day; the KNEC certificate
 * is the gate and the advert sets the level. Practice here
 * is not a KNEC certificate, and Kiswahili practice is
 * planned later. Original passages, no copied advert text.
 */
export const KENYA_PASSAGES_BATCH: Passage[] = [
  {
    id: 'kenya-psc-eng-01', passageNumber: 264, title: 'Assistant Office Administrator and the Registry',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'kenya-psc-office-administrator',
    targetExams: ['kenya-psc-office-administrator'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Registry & Correspondence', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The Assistant Office Administrator keeps the registry of a ministry, county department or state corporation moving in good order every single day. Letters arrive from members of the public, other government offices and service providers, and each one must be received, stamped, recorded in the register, given a reference number and directed to the officer who will act on it. Replies must then be typed accurately, checked against the file, signed and dispatched without delay, because a citizen waiting for a licence, a land document or a response to an application judges the whole public service by the speed and courtesy of that one office. Kenyan adverts for this grade repeatedly ask for Typewriting Three at fifty words a minute, or Computerised Document Processing Three, together with Shorthand Two and subjects such as Business English, Office Practice, Secretarial Duties, Commerce and Office Management, or a diploma in secretarial studies. That certificate ladder is the real gate, so a candidate should prepare for the examination room as seriously as for the interview. Daily practice should include names of people and places, file references, dates, amounts in shillings and long official sentences that must remain clear and courteous. Accuracy matters more than showing off, since one wrong digit in a reference number can send a file to the wrong desk and delay a decision for weeks. Sit upright, keep both feet flat, rest the fingers lightly on the home row and read a few words ahead of the hands. After each timed passage, count the errors honestly, note the words that caused trouble and practise them slowly before the next attempt. Steady discipline over many weeks builds the calm speed that fifty words a minute requires.'
  },
  {
    id: 'kenya-psc-eng-02', passageNumber: 265, title: 'County Office Correspondence and Public Service',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'kenya-psc-office-administrator',
    targetExams: ['kenya-psc-office-administrator'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'County Government & Letters', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'County governments in Kenya deliver services that touch daily life, from health facilities and water projects to roads, markets, early childhood centres and business permits. Behind every service stands an office where letters, minutes, reports and payment documents must be prepared correctly and on time. An office administrator serving a county executive committee member, a chief officer or a sub county administrator handles diaries, receives visitors, answers telephone calls, prepares briefs and keeps confidential files safe from unauthorised access. The work demands judgement as much as speed, because a draft circular, a tender notice or a staff memorandum carries the authority of the county once it is signed and released. Typing at fifty words a minute with very few errors allows the officer to clear the morning tray before meetings begin and still leave time to proofread carefully. Candidates should therefore practise passages that resemble real county correspondence, with headings, subject lines, numbered paragraphs, lists of names and careful references to dates and venues. They should also learn the standard layout of official letters, memoranda and minutes, since document processing examinations test presentation as well as raw speed. A well presented document with balanced margins, consistent spacing and correct punctuation creates confidence in the reader. When practising, resist the temptation to look down at the keyboard, and keep a steady rhythm even when a sentence grows long or a name is unfamiliar. If an error occurs, note it and continue, because stopping at every mistake destroys rhythm and lowers the final score. Review the passage afterwards, correct the weak words in a separate drill and repeat the exercise the following day. Professional speed grows from patient repetition, honest records and respect for accuracy.'
  },
  {
    id: 'kenya-psc-eng-03', passageNumber: 266, title: 'Minutes, Meetings and Fifty Words a Minute',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'kenya-psc-office-administrator',
    targetExams: ['kenya-psc-office-administrator'], category: 'Exam Preparation',
    domain: 'Office Administration', syllabusTopic: 'Minutes & Meetings', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Meetings decide budgets, approve projects, review audit queries and settle staff matters, yet the value of a meeting depends heavily on the minutes that follow it. The office administrator must capture who attended, what was discussed, which resolutions were passed, who accepted each action and the date by which the action must be completed. Shorthand may record the discussion in the room, but the typed minutes are the document that officers, auditors and future committees will rely upon months later. For that reason Kenyan public service adverts pair Typewriting Three at fifty words a minute with shorthand, business English, secretarial duties and office management, because the complete officer must listen, summarise, type and file without confusion. A candidate preparing for that standard should practise turning long spoken sentences into clear written paragraphs, keeping names, figures and deadlines exact. Numbers deserve special care: a budget figure, a vote number or a completion date typed wrongly can mislead an entire department. Practise the number row until the fingers find each digit without searching, and include dates, percentages and amounts in every weekly drill. Five minutes at fifty words a minute means about two hundred and fifty clean words, which is achievable only when the hands move evenly and the eyes stay ahead of the text. Warm up with a slow passage, then type the timed passage once without stopping, then review every error before trying again. Keep a simple record of speed and accuracy each day, and aim first for fewer errors, because speed built on mistakes will collapse under examination pressure. Calm preparation, correct posture and daily discipline turn a difficult certificate standard into a professional habit.'
  },
  {
    id: 'kenya-secretary-eng-04', passageNumber: 267, title: 'The Secretary and the Daily Diary',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'kenya-secretary-copy-typist',
    targetExams: ['kenya-secretary-copy-typist'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Secretary & Diary', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A secretary keeps the daily diary of a busy office and makes sure that appointments, visitors, telephone calls and documents arrive in the right order. The morning begins with checking the diary, confirming meetings, preparing files and reminding the officer about letters that must be signed before noon. Kenyan secretary adverts commonly ask for Typewriting Two at forty words a minute, because letters, notices and short reports must be produced quickly and presented neatly. A good secretary also receives visitors with courtesy, protects confidential information and knows where every file belongs. Practice should therefore include ordinary office language, names, dates, times and polite sentences that appear in real correspondence. Type at a steady pace, keep the eyes on the copy and proofread every paragraph before printing. Accuracy builds trust, and trust is the true qualification of a secretary who handles sensitive matters every day. Keep a daily record of speed and errors, and improve a little each week. When visitors arrive without an appointment, the secretary records their names, the organisation they represent and the purpose of the visit, then informs the officer before showing them in. Telephone messages are written clearly with the caller name, number, time and action required, because a vague message wastes the time of everyone concerned. At the end of the day, the diary for tomorrow is reviewed, files for early meetings are placed ready and unfinished letters are listed for first attention in the morning.'
  },
  {
    id: 'kenya-secretary-eng-05', passageNumber: 268, title: 'Copy Typist and Careful Checking',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'kenya-secretary-copy-typist',
    targetExams: ['kenya-secretary-copy-typist'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Copy Typing & Proofreading', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The copy typist turns handwritten drafts, printed reports and corrected manuscripts into clean documents that an office can sign and send. Entry posts may ask for Typewriting One at thirty words a minute, while a secretary is expected to reach forty, so the ladder rewards steady improvement. The skill is not only speed; the typist must follow the draft faithfully, keep headings and numbering consistent, spell names correctly and notice when a figure or date looks doubtful. A careful typist marks queries politely instead of guessing, because a wrong account number or admission number can cause real harm. Daily practice with five minute passages builds rhythm, while separate drills on numbers, capital letters and punctuation remove the small pauses that lower speed. Sit comfortably, keep the wrists relaxed and let the fingers return to the home row after every reach. After each attempt, read the typed copy against the original and list every difference. That honest checking habit separates a reliable typist from a merely fast one. Offices also value neat presentation: even margins, consistent line spacing, page numbers on long documents and headings that match the contents page. A typist who masters layout together with speed can move from copy work to secretary duties and then towards the higher certificate grades. Keep samples of corrected work, learn from every query raised by a supervisor and treat each document as a reflection of professional pride. That attitude, repeated daily, is what promotion panels and interview boards notice when they compare candidates with similar certificates.'
  },
  {
    id: 'kenya-secretary-eng-06', passageNumber: 269, title: 'From Thirty to Forty Words a Minute',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'kenya-secretary-copy-typist',
    targetExams: ['kenya-secretary-copy-typist'], category: 'Exam Preparation',
    domain: 'Office Administration', syllabusTopic: 'Speed Building', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Moving from thirty to forty words a minute is a realistic goal for a candidate who practises with discipline. Forty words a minute over five minutes means about two hundred clean words, so the passage must be typed evenly from the first line to the last. Begin each session with a slow warm up, then type one timed passage without stopping to correct every small error. Count the net speed after removing mistake words, and record the accuracy beside it. If accuracy falls below ninety five percent, slow down slightly and rebuild control, because employers value a correct letter more than a fast draft full of errors. Practise common office words until they flow without thought, and give extra time to capital letters, dates and amounts. Within a few weeks of daily practice, the hands will move with confidence and the forty word standard will feel like a professional habit rather than an examination hurdle. Remember that the certificate ladder continues beyond forty: Typewriting Three at fifty words a minute opens Assistant Office Administrator posts, so every gain made now shortens the next stage. Keep the practice varied with letters, minutes, notices and reports, and include Kiswahili names and place names so that unfamiliar words do not break the rhythm. Rest the eyes briefly between attempts, shake out the hands and begin again with calm posture. Progress measured honestly each week will carry a determined candidate from the first certificate to a confident professional standard.'
  }
];
