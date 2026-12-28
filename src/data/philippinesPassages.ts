import { Passage } from '../types';

/**
 * Philippines passage batch (28 Dec 2026): 6 original English passages
 * for the ninth international country. The Philippine Civil Service
 * Examination itself has no typing module; individual agencies and
 * local government units test typing for clerk and encoder posts,
 * commonly in the 30 to 40 words per minute range, so practice here
 * uses a 35 WPM benchmark at 95 percent accuracy over 5 minutes.
 * BPO and call centre hiring has no single industry standard either:
 * voice accounts commonly accept 30 to 35 words per minute, chat and
 * email support commonly ask 40 to 50, and data entry posts state
 * 35 to 50. Practice here uses a 40 WPM benchmark at 95 percent
 * accuracy over 5 minutes; real employer screens are often shorter.
 * Both benchmarks are site standards, not national rules. Strictly
 * original practice text in Philippine English.
 */
export const PHILIPPINES_PASSAGES_BATCH: Passage[] = [
  {
    id: 'philippines-clerk-eng-01', passageNumber: 156, title: 'The Government Clerk and Encoder',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'philippines-govt-clerk',
    targetExams: ['philippines-govt-clerk'], category: 'Syllabus',
    domain: 'Public Administration', syllabusTopic: 'Clerk & Encoder Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A clerk in a Philippine government office keeps public service moving one document at a time. Applications are received at the front desk, names are encoded into the system, requirements are checked against a list, and records are filed so that the next officer can find them without delay. An encoder does similar work at higher volume, turning paper forms into accurate digital records for licences, permits, benefits, and clearances. A single wrong digit in an identification number, a misspelt surname, or a wrong birth date can send a citizen back to the queue for another day. That is why some agencies test typing during hiring, even though the Civil Service Examination itself has no typing module. Where agencies such as the police non uniformed personnel service, the land transportation office, the revenue bureau, or a local government unit do test typing for clerk and encoder posts, the usual range is thirty to forty words per minute. Practice here uses thirty five words per minute at ninety five percent accuracy over five minutes. Train on formal office English with names, dates, numbers, and agency terms until they no longer break the rhythm of the hands. Keep the eyes on the passage, return the fingers to the home row, and let accuracy lead while speed follows. Read the vacancy notice for your exact post, because each agency sets its own requirement, and build a small safety margin above the figure it states.'
  },
  {
    id: 'philippines-clerk-eng-02', passageNumber: 157, title: 'Records, Queues and Accuracy',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'philippines-govt-clerk',
    targetExams: ['philippines-govt-clerk'], category: 'Syllabus',
    domain: 'Public Administration', syllabusTopic: 'Records & Frontline Service', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Every government transaction leaves a trail of words. A resident submits a form, a clerk verifies the requirements, an encoder enters the details, a supervisor approves the action, and a certificate or clearance is printed for release. If those words are correct, the citizen leaves with the document on the same day. If a name, a date, or a reference number is typed wrongly, the record must be corrected, the queue grows longer, and the office must explain the delay. Clerks and encoders therefore protect both speed and accuracy in every record they produce. They confirm the correct form before typing, check dates against the source document, and proofread the finished entry before saving it. They also protect privacy, keep records in the correct order, and make sure a colleague can continue the work during leave or a shift change. Modern offices use online systems, shared databases, and digital queues, but technology does not remove the need for careful typing. A computer preserves a mistake exactly as it was entered and repeats it in every certificate that follows. Training should therefore join a steady rhythm with verification. Practise passages with Filipino names, place names, dates, and numbers until they no longer slow the hands. Aim above the figure in the vacancy notice, at forty clean words per minute, so that thirty five remains available under assessment pressure. Each accurate record is a small act of respect for the citizen waiting at the counter.'
  },
  {
    id: 'philippines-clerk-eng-03', passageNumber: 158, title: 'Five Minutes at Thirty Five Words',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'philippines-govt-clerk',
    targetExams: ['philippines-govt-clerk'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at thirty five words per minute means one hundred and seventy five clean words without a long pause. The first minute usually feels easy. By the third minute, capital letters, numbers, dates, and long agency names begin to test concentration. By the fifth minute, only trained rhythm keeps the hands accurate. This is why short sprints are not enough preparation for an agency typing assessment. Practise the full five minutes, count the errors honestly, and keep accuracy at ninety five percent or better. Sit upright, place the passage at eye level, and read slightly ahead so the next word is ready when the fingers finish the present one. Looking down at the keyboard breaks rhythm and hides the coming text. When a mistake occurs, do not panic, because panic creates a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Remember that agencies differ. One office may ask for thirty words per minute, another may expect forty for an encoder, and many posts may not test typing at all, because the Civil Service Examination has no typing module and eligibility alone does not prove keyboard skill. Always read the vacancy notice for the exact post and train above the figure it states. Build a safety margin in practice, learn the vocabulary of the agency you hope to join, and let clean accuracy become the habit that carries through encoding, filing, correspondence, and daily frontline service in any office, from a small municipal hall to a large national agency serving millions of citizens across the islands.'
  },
  {
    id: 'philippines-bpo-eng-01', passageNumber: 159, title: 'The BPO Agent at the Keyboard',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'philippines-bpo',
    targetExams: ['philippines-bpo'], category: 'Syllabus',
    domain: 'Customer Support', syllabusTopic: 'Agent Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A business process outsourcing agent in the Philippines serves customers who may be calling from another city or another country entirely. While listening to the customer, the agent opens the account, verifies identity, reads the history of earlier contacts, and types clear notes that the next agent can trust. On chat and email accounts there is no voice at all, so the typed word carries the whole conversation: the greeting, the explanation, the solution, and the closing must all be correct, polite, and quick. That is why typing speed is tested during hiring, even though there is no single industry standard. Voice accounts commonly accept thirty to thirty five words per minute, chat and email support commonly ask forty to fifty, and data entry posts state thirty five to fifty with high accuracy. Practice here uses forty words per minute at ninety five percent accuracy over five minutes, a level that covers most entry screens with room to spare. Train on customer service English with names, account numbers, dates, and common product terms until they no longer break the rhythm of the hands. Keep the eyes on the passage, return the fingers to the home row, and let accuracy lead while speed follows. Ask the recruiter what speed and test length the account expects, because each company and each account sets its own passing score, and build a safety margin above the figure you are given.'
  },
  {
    id: 'philippines-bpo-eng-02', passageNumber: 160, title: 'Chat, Email and Clear Notes',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'philippines-bpo',
    targetExams: ['philippines-bpo'], category: 'Syllabus',
    domain: 'Customer Support', syllabusTopic: 'Non-Voice Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Non voice support looks quiet from the outside, but the keyboard never really rests. An agent may handle several chats at once, answer emails from a shared queue, update order records, and write a short summary after every contact. A customer who waits too long for a reply may abandon the chat. A reply with a wrong amount, a wrong date, or a careless spelling can create a second complaint on top of the first. Supervisors therefore watch both speed and quality: how quickly the agent responds, how accurately the account is updated, and whether the notes allow the next agent to continue without asking the customer to repeat the story. Modern support platforms provide templates, shortcuts, and suggested replies, but technology does not remove the need for careful typing. A template sent with the wrong name or the wrong figure is still a mistake, and it reaches the customer exactly as typed. Training should therefore join a steady rhythm with verification. Practise passages with greetings, apologies, instructions, names, and numbers until they no longer slow the hands. Aim above the hiring figure, at forty five clean words per minute, so that forty remains available during a busy shift with several chats open at once. Read each finished reply once before sending, because the brain easily reads what it expects to see. Each clear and accurate message protects the customer, the account, and the agent who wrote it.'
  },
  {
    id: 'philippines-bpo-eng-03', passageNumber: 161, title: 'Five Minutes at Forty Words',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'philippines-bpo',
    targetExams: ['philippines-bpo'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at forty words per minute means two hundred clean words without a long pause. Employer screens are often shorter, sometimes one to three minutes, but training for the full five minutes builds stamina that a short sprint cannot. The first minute usually feels easy. By the third minute, capital letters, numbers, email addresses, and product names begin to test concentration. By the fifth minute, only trained rhythm keeps the hands accurate. Practise the full five minutes, count the errors honestly, and keep accuracy at ninety five percent or better, because a fast reply full of mistakes fails quality review even when it passes a speed screen. Sit upright, place the passage at eye level, and read slightly ahead so the next phrase is ready when the fingers finish the present one. Looking down at the keyboard breaks rhythm and hides the coming text, exactly as it would while a customer waits on chat. When a mistake occurs, do not panic, because panic creates a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Remember that accounts differ. A voice account may accept thirty words per minute, a chat account may ask fifty, and a data entry post may state fifty with near perfect accuracy. Always ask the recruiter for the exact figure and train above it. Build a safety margin in practice, learn the vocabulary of the industry you hope to join, and let clean accuracy become the habit that carries through chats, emails, tickets, and daily notes on every shift, whether the floor is busy or quiet, the customer is patient or upset, and the queue is short or stretching beyond the end of the day.'
  }
];
