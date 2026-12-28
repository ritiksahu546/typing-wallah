import { Passage } from '../types';

/**
 * UK passage batch (28 Dec 2026): 6 original English passages for the
 * seventh international country. There is no single national UK typing
 * exam. NHS trusts advertise medical secretary typing speeds in their own
 * person specifications on NHS Jobs (commonly 50 to 60 words per minute,
 * often audio typing; some trusts state 40). UK police forces set their
 * own call handler typing figures (published examples range from 26 to
 * 35 words per minute, sometimes with an accuracy condition). Practice
 * here uses 5-minute formats against a 50 WPM NHS benchmark and a 35 WPM
 * police benchmark; both are site standards, not national rules. Audio
 * typing practice is planned later. Strictly original practice text.
 */
export const UK_PASSAGES_BATCH: Passage[] = [
  {
    id: 'uk-nhs-eng-01', passageNumber: 144, title: 'The Medical Secretary',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'uk-nhs-medical-secretary',
    targetExams: ['uk-nhs-medical-secretary'], category: 'Syllabus',
    domain: 'Healthcare Administration', syllabusTopic: 'Secretary Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A medical secretary keeps a hospital department running quietly behind the scenes. Clinic letters must be typed and sent, appointments must be booked and changed, results must be filed against the correct patient record, and consultants must know where they are expected to be at every hour of the day. Much of the work arrives as dictation. The secretary listens carefully, types accurately, checks names, dates, hospital numbers, and drug doses, and only then releases the letter. A single wrong digit in a record can delay treatment or send information to the wrong place, so speed is never separated from accuracy. That is why NHS trusts state a typing speed in the person specification for the post, commonly fifty to sixty words per minute, and why many advertisements ask for audio typing experience. There is no single national test. Each trust sets its own requirement and its own assessment, so the advertisement for the exact post is always the authority. In practice, train on formal clinical English for five full minutes at a time. Keep the eyes on the passage, return the fingers to the home row, and let accuracy lead while speed follows. Learn the spelling of common medical terms until they no longer break the rhythm of the hands. When a word is mistyped, note it after the test and drill it slowly. Over several weeks, clean fifty words per minute will become a habit rather than a hope, and the same discipline will serve in clinic letters, referral letters, discharge summaries, and daily correspondence across the National Health Service, from a small outpatient clinic to a large teaching hospital serving a whole region.'
  },
  {
    id: 'uk-nhs-eng-02', passageNumber: 145, title: 'Clinic Letters and Patient Records',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'uk-nhs-medical-secretary',
    targetExams: ['uk-nhs-medical-secretary'], category: 'Syllabus',
    domain: 'Healthcare Administration', syllabusTopic: 'Records & Correspondence', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Every patient journey in the National Health Service leaves a trail of words. A referral is received, an appointment is offered, a clinic is held, a letter is dictated, and a copy is sent to the general practitioner. If those words are correct, care moves quickly. If a name, a date of birth, or a hospital number is typed wrongly, a patient may wait weeks while the record is corrected. Medical secretaries therefore protect both speed and accuracy in every document they produce. They confirm the patient identity before typing, check the clinic date against the appointment, and proofread the finished letter before it is signed and sent. They also protect confidentiality, store records in the correct order, and make sure an authorised colleague can find the information later. Modern departments use electronic patient records, digital dictation, and online booking systems, but technology does not remove the need for careful typing. A computer preserves a mistake exactly as it was entered, and it will repeat that mistake in every letter that follows. Training should therefore join a steady rhythm with verification. Practise formal passages with names, dates, numbers, and medical terms until they no longer break the flow of the hands. Aim above the advertised speed in practice, at fifty five clean words per minute, so that fifty remains available under assessment pressure. Read each finished paragraph once with fresh eyes, because the brain easily reads what it expects to see. Each accurate letter is a small act of care for a patient the secretary may never meet, and each correct record helps the next clinician make a safe decision.'
  },
  {
    id: 'uk-nhs-eng-03', passageNumber: 146, title: 'Five Minutes at Fifty Words',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'uk-nhs-medical-secretary',
    targetExams: ['uk-nhs-medical-secretary'], category: 'Syllabus',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at fifty words per minute means two hundred and fifty clean words without a long pause. The first minute usually feels easy. By the third minute, capital letters, numbers, dates, and long medical words begin to test concentration. By the fifth minute, only trained rhythm keeps the hands accurate. This is why short sprints are not enough preparation for a medical secretary typing assessment. Practise the full five minutes, count the errors honestly, and keep accuracy at ninety five percent or better. Sit upright, place the passage at eye level, and read slightly ahead so the next word is ready when the fingers finish the present one. Looking down at the keyboard breaks rhythm and hides the coming text. When a mistake occurs, do not panic, because panic creates a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Remember that trusts differ. One department may ask for fifty words per minute, another may ask for sixty, and a third may test audio typing rather than copy typing. Always read the person specification for the exact post and train above the figure it states. Build a safety margin in practice, learn the vocabulary of the specialty you hope to join, and let clean accuracy become the habit that carries through clinic letters, waiting list work, and daily correspondence in any hospital department, whether the clinic is large or small, busy or quiet, in a city centre or a rural town, on a busy Monday morning or a quiet Friday afternoon.'
  },
  {
    id: 'uk-police-eng-01', passageNumber: 147, title: 'The Call Handler',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'uk-police-call-handler',
    targetExams: ['uk-police-call-handler'], category: 'Syllabus',
    domain: 'Public Safety', syllabusTopic: 'Control Room Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A police call handler is often the first voice a member of the public hears in an emergency. While the caller speaks, the handler listens, asks the right questions, and types the incident log at the same time. The location, the time, the names, the vehicle registration, and the exact words of a threat must all reach the screen accurately, because officers travelling to the scene will act on what the log says. A wrong digit in an address can send help to the wrong street. That is why forces test typing during selection, and why published requirements commonly fall between twenty six and thirty five words per minute, sometimes with a stated accuracy condition. There is no single national figure. Each force sets its own standard and its own assessment, so the vacancy notice for the exact force is always the authority. In practice, train on clear incident style English for five full minutes at a time. Keep the eyes on the passage, return the fingers to the home row, and type names, numbers, and postcodes without breaking rhythm. Aim above the published figure, at forty clean words per minute, so that thirty five remains available when a real caller is distressed and the room is busy. Calm, accurate typing under pressure is the skill being tested, and it is built by steady daily practice.'
  },
  {
    id: 'uk-police-eng-02', passageNumber: 148, title: 'Incident Logs and Accuracy',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'uk-police-call-handler',
    targetExams: ['uk-police-call-handler'], category: 'Syllabus',
    domain: 'Public Safety', syllabusTopic: 'Incident Recording', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'An incident log is a legal and operational record. It shows when a call was received, what the caller reported, what advice was given, which officers were sent, and how the incident was closed. Months later, the same log may be read in court, in a complaint investigation, or in a review of a serious incident. Call handlers therefore write plainly and precisely. They separate fact from opinion, record times exactly, spell names carefully, and never guess a detail the caller did not give. Speed matters because the next call is already waiting, but accuracy matters more, because every later decision depends on the record. Modern control rooms use computer aided dispatch, digital mapping, and recorded lines, yet none of these systems can correct a mistyped address or a transposed registration number. Training should therefore join rhythm with verification. Practise passages containing names, street names, dates, times, and numbers until they no longer slow the hands. Keep accuracy at ninety percent or better while building speed, and review every error after the test instead of during it. A handler who types cleanly at thirty five words per minute gives officers information they can trust, protects the caller, and protects the force. That trust is earned one accurate log at a time, on every shift, on the quietest night and the busiest Saturday of the year.'
  },
  {
    id: 'uk-police-eng-03', passageNumber: 149, title: 'Calm Hands Under Pressure',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'uk-police-call-handler',
    targetExams: ['uk-police-call-handler'], category: 'Syllabus',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at thirty five words per minute means one hundred and seventy five clean words without a long pause. The first minute usually feels easy. By the third minute, capital letters, numbers, and unfamiliar names begin to test concentration. By the fifth minute, only trained rhythm keeps the hands accurate. This is why short sprints are not enough preparation for a call handler typing assessment. Practise the full five minutes, count the errors honestly, and remember that spelling and punctuation may count against you. Sit upright, place the passage at eye level, and read slightly ahead so the next word is ready when the fingers finish the present one. When a mistake occurs, do not panic, because panic creates a cluster of further mistakes, exactly as it would on a live call. Continue calmly, finish the passage, and review the weak words afterwards. Remember that forces differ. One force may publish twenty six words per minute, another thirty five, and a third may add an accuracy condition or test typing from audio. Always read the vacancy notice for the exact force and train above the figure it states. Build a safety margin in practice, at forty clean words per minute, and let calm accuracy become the habit that carries through every emergency call, every non emergency report, and every incident log you will ever write in the control room.'
  }
];
