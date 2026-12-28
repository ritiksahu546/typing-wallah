import { Passage } from '../types';

/**
 * Nepal Lok Sewa passage batch (28 Dec 2026): 6 original passages
 * (4 Nepali Devanagari + 2 English) written for Lok Sewa Aayog
 * Kharidar / Nayab Subba / Computer Operator typing practice.
 * Strictly original practice text — NOT previous-year papers and NOT
 * copied from any competitor. Nepali passages use language: 'hindi'
 * because the typing engine's Devanagari layouts (Remington GAIL /
 * InScript, Unicode output) serve both scripts; titles say Nepali.
 * wordCount/charCount are recomputed in passages.ts.
 */
export const NEPAL_PASSAGES_BATCH: Passage[] = [
  {
    id: 'nepal-nep-01', passageNumber: 114, title: 'Nepali: सार्वजनिक सेवा र नागरिकको विश्वास',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa'], category: 'Syllabus',
    domain: 'सार्वजनिक प्रशासन', syllabusTopic: 'Public Service', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'सार्वजनिक सेवा भनेको नागरिकको दैनिक जीवनसँग प्रत्यक्ष जोडिएको जिम्मेवारी हो। सरकारी कार्यालयमा काम गर्ने कर्मचारीले सेवाग्राहीको कुरा ध्यान दिएर सुन्नुपर्छ र नियम अनुसार छिटो तथा निष्पक्ष सेवा दिनुपर्छ। नागरिकले एउटा सानो प्रमाणपत्रका लागि धेरै पटक कार्यालय धाउनु परेमा राज्यप्रतिको विश्वास कमजोर हुन्छ। त्यसैले प्रत्येक कर्मचारीले आफ्नो कामको अभिलेख सफा राख्नुपर्छ, निर्णयको कारण स्पष्ट लेख्नुपर्छ र तोकिएको समयभित्र फाइल अगाडि बढाउनुपर्छ। आज धेरै सेवा अनलाइन प्रणालीबाट उपलब्ध छन्। निवेदन दर्ता, राजस्व भुक्तानी र प्रमाणपत्र वितरणमा कम्प्युटरको प्रयोग बढेको छ। यसले समय बचत गर्छ तर तथ्याङ्क प्रविष्टिमा सानो गल्ती भएमा नागरिकलाई ठूलो समस्या पर्न सक्छ। नामको हिज्जे, जन्म मिति र ठेगाना जस्ता विवरण ध्यानपूर्वक जाँच्नु आवश्यक छ। लोक सेवा आयोगबाट छनोट हुने कर्मचारीबाट इमानदारी, अनुशासन र सेवाभाव अपेक्षा गरिन्छ। नियमित अभ्यास, सही टाइपिङ र कार्यालय कार्यविधिको ज्ञानले नयाँ कर्मचारीलाई आत्मविश्वासका साथ काम गर्न सहयोग गर्छ। राम्रो सार्वजनिक सेवा नै सुशासनको आधार हो र प्रत्येक नागरिकले सम्मानजनक व्यवहार पाउने अधिकार राख्छ।'
  },
  {
    id: 'nepal-nep-02', passageNumber: 115, title: 'Nepali: कम्प्युटर अपरेटरको दैनिक काम',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa'], category: 'Syllabus',
    domain: 'कम्प्युटर सीप', syllabusTopic: 'Computer Operator', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'कम्प्युटर अपरेटरको मुख्य काम कार्यालयका पत्र, प्रतिवेदन र तथ्याङ्कलाई सही रूपमा कम्प्युटरमा तयार गर्नु हो। बिहान कार्यालय पुगेपछि उनले पहिले महत्त्वपूर्ण इमेल र निर्देशन हेर्छन्। त्यसपछि तयार गर्नुपर्ने पत्रहरूको सूची बनाउँछन् र प्राथमिकता अनुसार काम सुरु गर्छन्। नेपाली टाइपिङमा मात्रा, हलन्त र संयुक्त अक्षरमा विशेष ध्यान दिनुपर्छ। एउटा शब्द गलत भएमा पत्रको अर्थ नै बदलिन सक्छ। त्यसैले टाइप गरिसकेपछि पूरै दस्तावेज एक पटक पढेर जाँच्नु राम्रो बानी हो। फाइलको नाम स्पष्ट राख्ने, मिति अनुसार फोल्डर बनाउने र नियमित ब्याकअप लिने कामले पछि खोज्न सजिलो हुन्छ। कार्यालयको गोप्य सूचना कसैलाई दिनु हुँदैन र पासवर्ड सुरक्षित राख्नुपर्छ। प्रिन्टर, स्क्यानर र इन्टरनेटमा समस्या आएमा सामान्य समाधान आफैं प्रयास गर्न सकिन्छ। लोक सेवा परीक्षामा पाँच मिनेटको टाइपिङ परीक्षण हुन्छ। त्यसका लागि गति मात्र होइन, शुद्धता पनि उत्तिकै महत्त्वपूर्ण छ। हरेक दिन छोटो अभ्यास गर्ने बानीले औंलाको गति बढ्छ र गल्ती घट्छ। धैर्य, अभ्यास र ध्यान नै सफल कम्प्युटर अपरेटरका मुख्य गुण हुन्।'
  },
  {
    id: 'nepal-nep-03', passageNumber: 116, title: 'Nepali: कृषि र ग्रामीण जीवन',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa'], category: 'Syllabus',
    domain: 'कृषि', syllabusTopic: 'Agriculture & Rural Life', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'नेपालको धेरै जनसङ्ख्या अझै पनि कृषिमा निर्भर छ। हिमाल, पहाड र तराईको हावापानी फरक भएकाले यहाँ विविध बाली उत्पादन हुन्छ। तराईमा धान र गहुँ, पहाडमा मकै र कोदो तथा हिमाली क्षेत्रमा आलु र जौ बढी फल्छ। किसानले मौसम हेरेर बिउ छर्नुपर्छ र मल तथा सिँचाइको उचित व्यवस्था गर्नुपर्छ। समयमा वर्षा नभएमा उत्पादन घट्छ र किसानको आम्दानीमा असर पर्छ। त्यसैले सिँचाइ कुलो, बिउ भण्डारण र कृषि ऋणको सुविधा गाउँसम्म पुग्नु आवश्यक छ। स्थानीय तहका कृषि प्राविधिकले किसानलाई नयाँ प्रविधि, रोग नियन्त्रण र माटो परीक्षणबारे जानकारी दिन्छन्। उत्पादन भएको अन्न बजारसम्म पुर्‍याउन राम्रो सडक र यातायात चाहिन्छ। सहकारी संस्थामार्फत किसानले सामूहिक रूपमा मल किन्न र उत्पादन बेच्न सक्छन्। यसले बिचौलियाको प्रभाव घटाउँछ। युवाहरू विदेश जाने क्रम बढेकाले गाउँमा श्रमिकको अभाव देखिएको छ। आधुनिक मेसिनको प्रयोगले यो समस्या केही हदसम्म समाधान गर्न सक्छ। कृषि बलियो भएमा गाउँको जीवनस्तर सुधार हुन्छ र देश खाद्यान्नमा आत्मनिर्भर बन्न सक्छ।'
  },
  {
    id: 'nepal-nep-04', passageNumber: 117, title: 'Nepali: वातावरण संरक्षण र पर्यटन',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa'], category: 'Syllabus',
    domain: 'वातावरण', syllabusTopic: 'Environment & Tourism', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'नेपाल प्राकृतिक सौन्दर्यले भरिपूर्ण देश हो। अग्ला हिमाल, हरिया पहाड, नदी र वनले यहाँको वातावरणलाई विशेष बनाएका छन्। हरेक वर्ष धेरै पर्यटक हिमाल हेर्न, पदयात्रा गर्न र सांस्कृतिक सम्पदा अवलोकन गर्न नेपाल आउँछन्। पर्यटनबाट होटल, यातायात र स्थानीय उत्पादनको व्यापार बढ्छ। तर पर्यटकको सङ्ख्या बढ्दै जाँदा फोहोर व्यवस्थापन र वन संरक्षणमा चुनौती पनि बढ्छ। प्लास्टिकका बोतल र झोला जथाभावी फाल्दा नदी र वन प्रदूषित हुन्छन्। त्यसैले प्रत्येक नागरिकले फोहोर तोकिएको ठाउँमा मात्र फाल्नुपर्छ र सकेसम्म पुनः प्रयोग गर्नुपर्छ। रुख रोप्ने र भएका वन जोगाउने कामले माटो बग्न रोक्छ र पानीको स्रोत सुरक्षित रहन्छ। स्थानीय समुदायले संरक्षणमा भाग लिएमा मात्र दीर्घकालीन सफलता मिल्छ। विद्यालयमा वातावरण शिक्षा दिँदा बालबालिकामा सानैदेखि जिम्मेवारीको भावना विकास हुन्छ। सफा गाउँ र सफा सहरले पर्यटकलाई राम्रो सन्देश दिन्छ। प्रकृति हाम्रो साझा सम्पत्ति हो। यसको संरक्षण गर्नु आजको पुस्ताको कर्तव्य हो ताकि आउने पुस्ताले पनि स्वच्छ हावा, पानी र हरियालीको आनन्द लिन सकोस्।'
  },
  {
    id: 'nepal-eng-01', passageNumber: 118, title: 'Office Correspondence for Lok Sewa',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa', 'state-gov'], category: 'Syllabus',
    domain: 'Office Work', syllabusTopic: 'Letters & Records', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Every government office depends on clear and accurate correspondence. A letter must carry the name of the office, the date, a reference number, and a short subject line so that any reader can understand its purpose at once. The body of the letter should state the facts in order, mention earlier decisions where needed, and end with a clear request or instruction. When a file moves from one section to another, each officer records a brief note and signs below it. These notes create a complete history of the decision and protect both the citizen and the employee. A computer operator who types these letters must check names, dates, and amounts with special care, because one small error can create confusion for months. Proper filing is equally important. Documents should be arranged by subject and date, and important records should be scanned and stored safely. In the Lok Sewa skill test, candidates type an English passage for five minutes. Steady practice with office vocabulary, correct punctuation, and calm rhythm helps a candidate reach the full-marks speed without losing accuracy on the examination day.'
  },
  {
    id: 'nepal-eng-02', passageNumber: 119, title: 'Digital Services and Public Trust',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa', 'state-gov'], category: 'Syllabus',
    domain: 'E-Governance', syllabusTopic: 'Online Public Services', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Digital services are changing the relationship between citizens and the state. A person can now apply for a certificate, pay revenue, and check the status of an application from home or from a nearby service centre. This saves travel, time, and money, especially for families living in remote villages. However, technology alone cannot create public trust. The data entered into the system must be correct, the rules must be applied equally to everyone, and officials must answer questions politely when a citizen faces a problem. A wrong spelling in a name or a wrong digit in a citizenship number can delay a passport, a scholarship, or a pension. That is why trained computer operators remain essential in every district office and municipality. They verify documents, enter records carefully, protect passwords, and keep regular backups of important files. Candidates preparing for Lok Sewa examinations should therefore practise both Nepali and English typing every day. Speed brings marks in the skill test, but accuracy and honesty bring respect throughout a career in public service.'
  }
];
