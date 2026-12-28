import { Passage } from '../types';

/**
 * Singapore passage batch (28 Dec 2026): 6 original English passages
 * for the thirteenth international country. Honest pattern: Singapore
 * has no centralised Public Service Division typing examination.
 * Recruitment runs through Careers@Gov and each agency sets its own
 * requirements; admin adverts ask for MS Office proficiency, records
 * management, and good written English, and a typing speed figure is
 * usually not printed. Employer expectations for admin support are
 * commonly around 40 to 50 words per minute, while banking operations
 * and customer service support commonly prefer 50 to 60, because chat,
 * email, and transaction queues reward fast accurate keyboards.
 * Hansard and court stenotype speeds are specialist shorthand, not
 * keyboard typing, and are never claimed here. Practice uses a
 * 40 WPM benchmark at 95 percent accuracy for the public service
 * admin profile and 50 WPM at 95 percent for banking and customer
 * operations, both over 5 minutes, as site standards. Mandarin,
 * Malay, and Tamil practice are planned later; English, the working
 * language of the public service, is live now.
 * Strictly original practice text.
 */
export const SINGAPORE_PASSAGES_BATCH: Passage[] = [
  {
    id: 'singapore-admin-eng-01', passageNumber: 180, title: 'The Corporate Support Officer and Careers at Gov',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'singapore-public-service-admin',
    targetExams: ['singapore-public-service-admin'], category: 'Syllabus',
    domain: 'Public Administration', syllabusTopic: 'Admin Support Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A corporate support officer in a Singapore ministry or statutory board keeps diaries, records, correspondence, and meetings moving for officers who serve the public. Vacancies appear on the Careers at Gov portal, and each agency states its own requirements, because there is no centralised typing examination for admin support roles. One advert may ask for proficiency in Microsoft Office and meticulous record keeping, another may emphasise good written English and the ability to handle confidential files, and a third may simply expect a new officer to draft emails and minutes accurately from the first week. That is why the posting for the exact role, with its closing date and agency name, is always the authority. The daily work is steady and precise: scheduling meetings, preparing documents, tracking file circulation, answering enquiries, and maintaining registers that auditors may examine later. A wrong reference number, a misspelled name, or a meeting time entered in the wrong order can delay a decision for citizens and businesses. Practice here therefore uses a benchmark of forty words per minute at ninety five percent accuracy over five minutes, the lower edge of what Singapore admin employers commonly expect, so that daily drafting never becomes the bottleneck. Train on official vocabulary, dates, reference numbers, and Singapore place names until they no longer break the rhythm of the hands. Proofread every document before it leaves the desk, because in public service, accuracy is respect for the resident waiting for an answer.'
  },
  {
    id: 'singapore-admin-eng-02', passageNumber: 181, title: 'Records Management Without Losing the File',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'singapore-public-service-admin',
    targetExams: ['singapore-public-service-admin'], category: 'Syllabus',
    domain: 'Records Management', syllabusTopic: 'Registers & Verification', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Records management looks quiet from the doorway: a screen, a keyboard, and a registry of files waiting to be tracked. Inside the work, however, every entry matters. An admin support officer in a ministry, a statutory board, or a town council enters names, identity numbers, addresses, dates, and file references that other officers will trust without seeing the original paper. Agencies advertise for meticulous officers who are proficient in Microsoft Excel and Word, comfortable with digital systems, and able to maintain confidential records in good order. Speed without verification is a liability in such work. The professional habit is to capture in rhythm and verify in structure: read the source in sections, type without looking down, then check the critical fields before saving. Numbers deserve special respect, since a transposed digit creates a resident who does not exist or a payment that cannot be traced during audit. Practice for five full minutes at forty words per minute or better, keep accuracy at ninety five percent or higher, and include dates, postal codes, and long names in the training text. When a mistake occurs, do not panic, because panic produces a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Departments remember the officer whose registers can be trusted, and that reputation is built one clean record at a time, in every agency, every working day across Singapore.'
  },
  {
    id: 'singapore-admin-eng-03', passageNumber: 182, title: 'Five Minutes at Forty Words in Singapore',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'singapore-public-service-admin',
    targetExams: ['singapore-public-service-admin'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at forty words per minute means two hundred clean words without a long pause. The first minute usually feels easy. By the third minute, reference numbers, dates, agency names, and long official words begin to test concentration. By the fifth minute, only trained rhythm keeps the hands accurate. Remember the honest position before training begins: Singapore has no centralised typing examination for admin support roles, and Careers at Gov postings set requirements agency by agency. Most adverts ask for Microsoft Office proficiency, good written English, and meticulous records work rather than printing a typing speed. What practice can do is make the skill real before the interview or assessment day arrives, because employers commonly expect admin officers to type between forty and fifty words per minute. Train the full five minutes, keep accuracy at ninety five percent or better, and aim for forty five clean words per minute so that forty stays safe when nerves, an unfamiliar keyboard, or a watching supervisor enter the picture. Looking down at the keys breaks rhythm and hides the coming text, exactly as it would while a resident waits at the counter in Tampines, Jurong, Woodlands, or a service centre in the heartlands. Read slightly ahead of the fingers, return to the home row after every reach, and verify numbers before saving. Verify the exact requirements and closing date in your own posting, and let clean accuracy become the habit that carries through minutes, emails, and daily records.'
  },
  {
    id: 'singapore-banking-eng-01', passageNumber: 183, title: 'Banking Operations and the Transaction Queue',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'singapore-banking-customer-ops',
    targetExams: ['singapore-banking-customer-ops'], category: 'Syllabus',
    domain: 'Banking Operations', syllabusTopic: 'Customer Operations', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Banking operations in Singapore run on queues: account openings, card applications, payment instructions, trade documents, and customer messages that must be processed accurately before cut off times. Employers in banking and customer support commonly prefer typing speeds of fifty to sixty words per minute, because every minute saved on a case note or a chat reply becomes capacity for the next customer. There is no single industry typing examination, and each bank or service centre sets its own screening, so the job posting for the exact role is the authority. The work itself rewards calm precision under volume. An operations officer keys in names, account numbers, amounts, and value dates that other teams and auditors will trust, while a customer service officer types replies during a live chat without making the customer wait in silence. A transposed digit in an amount or a wrong account suffix can send money to the wrong place and trigger hours of repair work. Practice here therefore uses a benchmark of fifty words per minute at ninety five percent accuracy over five minutes, the lower edge of the banking and customer support range, so that speed is built on clean habits. Train on numbers, dates, currency amounts, and polite service phrases until they flow without looking down. Verify critical fields before submitting, proofread every customer message, and remember that in banking, fast typing is only valuable when the record is right the first time. Supervisors notice officers whose case notes are complete, whose amounts reconcile, and whose customer replies need no correction, because rework is the hidden cost in every operations centre.'
  },
  {
    id: 'singapore-banking-eng-02', passageNumber: 184, title: 'Live Chat Support Without Losing the Customer',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'singapore-banking-customer-ops',
    targetExams: ['singapore-banking-customer-ops'], category: 'Syllabus',
    domain: 'Customer Service', syllabusTopic: 'Chat & Email Support', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Live chat support asks for two skills at once: reading a customer problem with full attention and typing a clear reply before patience runs out. In a Singapore bank, insurer, airline, or technology service centre, an officer may handle two or three chats together, check account details on another screen, and still keep every reply polite, accurate, and free of copied errors. That is why customer service employers commonly prefer fifty to sixty words per minute, well above the general admin range. Templates help, but templates cannot answer every question, and personalising a reply with the correct name, amount, and date is where accuracy is tested. Training should therefore mix speed passages with numbers, product names, and service vocabulary, always at ninety five percent accuracy or better. Sit upright, keep the fingers on the home row, and read slightly ahead of the hands so the next sentence is ready when the current one ends. When an unclear detail appears in a real case, verify it in the system rather than inventing a plausible answer, because a confident wrong reply damages trust more than a short honest pause. Accuracy protects the customer, and speed protects the queue. Steady, exact typing at fifty words per minute is a professional signature in Singapore customer operations, from banking halls in the central business district to service centres serving the region. Quality teams sample chats every week, so the officer who types fast and verifies names, amounts, and dates before sending will always stand out from the officer who only types fast.'
  },
  {
    id: 'singapore-banking-eng-03', passageNumber: 185, title: 'Five Minutes at Fifty Words',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'singapore-banking-customer-ops',
    targetExams: ['singapore-banking-customer-ops'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at fifty words per minute means two hundred and fifty clean words, typed without a long pause and without losing accuracy on names, numbers, amounts, and dates. Banking operations and customer service employers in Singapore commonly prefer this range, fifty to sixty words per minute, because transaction queues and live chats reward officers who can think and type at the same time. There is no single industry typing examination, so each employer screening is different, and the posting for the exact role remains the authority on requirements. The benchmark here is a floor, not a ceiling, so training toward fifty five clean words per minute gives a margin when the passage is dense, the keyboard is unfamiliar, or the assessment room is tense. Practise the full five minutes and keep accuracy at ninety five percent or better. Looking down at the keyboard breaks rhythm and hides the coming text, exactly as it would while a customer waits in a live chat. When a mistake occurs, do not panic, because panic creates a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Include currency amounts, account references, and polite closing phrases in training, because those are the words the job will demand every hour. Verify everything in the official posting, prepare the application carefully, and let clean, steady typing become the habit that serves the customer, the queue, and the audit trail every day. When the five minutes end, check the accuracy figure before celebrating the speed, because employers promote the officer whose work survives quality review without repair.'
  }
];
