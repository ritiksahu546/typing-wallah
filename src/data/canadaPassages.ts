import { Passage } from '../types';

/**
 * Canada passage batch (28 Dec 2026): 3 original English passages for the
 * Canada Federal Secretary practice profile. Government of Canada Secretary
 * classification description (Public Services and Procurement Canada,
 * ont-sat-ths.tpsgc-pwgsc.gc.ca): minimum typing level for all secretaries
 * is 40 words per minute with a maximum 5 percent error rate. Duration and
 * assessment format are set by each GC Jobs poster / department, so the
 * 5-minute practice format here is a site standard, not an official rule.
 * French typing is planned later. Strictly original practice text.
 */
export const CANADA_PASSAGES_BATCH: Passage[] = [
  {
    id: 'canada-eng-01', passageNumber: 141, title: 'The Federal Secretary',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'canada-federal-secretary',
    targetExams: ['canada-federal-secretary', 'usa-federal-clerk'], category: 'Syllabus',
    domain: 'Public Administration', syllabusTopic: 'Secretary Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A secretary in a federal department keeps the working day of an office in order. Meetings must be scheduled, letters must be prepared, files must be found quickly, and visitors must be received with courtesy. Behind every decision there is usually a document, and behind every document there is a person who typed it accurately and on time. For this reason, the Government of Canada sets a clear minimum typing level for secretaries: forty words per minute with a maximum error rate of five percent. Speed alone is not enough. A fast page full of mistakes creates more work than it saves, because every error must be found, corrected, and checked again. A careful secretary reads the draft before typing, confirms names and dates, and proofreads the finished page before it leaves the desk. In practice, train on formal office English for five full minutes at a time. Keep the eyes on the passage, return the fingers to the home row, and let accuracy lead while speed follows. When a word is mistyped, note it after the test and drill it slowly. Over several weeks, clean forty words per minute will become a habit rather than a hope, and the same discipline will serve in correspondence, minutes, briefing notes, and daily records across the public service of Canada.'
  },
  {
    id: 'canada-eng-02', passageNumber: 142, title: 'Records, Correspondence and Service',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'canada-federal-secretary',
    targetExams: ['canada-federal-secretary', 'usa-federal-clerk'], category: 'Syllabus',
    domain: 'Public Administration', syllabusTopic: 'Records & Correspondence', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Public service in Canada depends on records that citizens and departments can trust. An application, a payment, a licence, and a decision letter all begin as words entered by an officer at a desk. If those words are correct, service moves quickly. If a name, a date, or a file number is typed wrongly, a citizen may wait weeks for a correction. Clerical and secretarial staff therefore protect both speed and accuracy in every document they produce. They check the subject line, confirm the reference number, and compare the finished text with the original before filing or sending it. They also protect personal information, store files in the correct order, and make sure an authorised colleague can find the record later. Modern offices use electronic mail, shared drives, and online systems, but technology does not remove the need for careful typing. A computer preserves a mistake exactly as it was entered. Training should therefore join a steady rhythm with verification. Practise formal passages with names, dates, numbers, and punctuation until they no longer break the flow of the hands. Aim above the minimum in practice, at forty five clean words per minute, so that forty remains available under assessment pressure. Each accurate page is a small act of service to the public.'
  },
  {
    id: 'canada-eng-03', passageNumber: 143, title: 'Five Minutes at Forty Words',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'canada-federal-secretary',
    targetExams: ['canada-federal-secretary', 'usa-federal-clerk'], category: 'Syllabus',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at forty words per minute means two hundred clean words without a long pause. The first minute usually feels easy. By the third minute, capital letters, numbers, and long administrative words begin to test concentration. By the fifth minute, only trained rhythm keeps the hands accurate. This is why short sprints are not enough preparation for a secretarial typing assessment. Practise the full five minutes, count the errors honestly, and keep the error rate at or below five percent. Sit upright, place the passage at eye level, and read slightly ahead so the next word is ready when the fingers finish the present one. Looking down at the keyboard breaks rhythm and hides the coming text. When a mistake occurs, do not panic, because panic creates a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Departments set their own assessment details in each job poster, and bilingual positions may also require French, so always read the poster for the exact requirement. Train in English here first, build a safety margin above forty words per minute, and let clean accuracy become the habit that carries through correspondence, minutes, and briefing material in any federal office in Canada, from Ottawa to the regional offices in every province and territory.'
  }
];
