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
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'सार्वजनिक प्रशासन', syllabusTopic: 'Public Service', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'सार्वजनिक सेवा भनेको नागरिकको दैनिक जीवनसँग प्रत्यक्ष जोडिएको जिम्मेवारी हो। सरकारी कार्यालयमा काम गर्ने कर्मचारीले सेवाग्राहीको कुरा ध्यान दिएर सुन्नुपर्छ र नियम अनुसार छिटो तथा निष्पक्ष सेवा दिनुपर्छ। नागरिकले एउटा सानो प्रमाणपत्रका लागि धेरै पटक कार्यालय धाउनु परेमा राज्यप्रतिको विश्वास कमजोर हुन्छ। त्यसैले प्रत्येक कर्मचारीले आफ्नो कामको अभिलेख सफा राख्नुपर्छ, निर्णयको कारण स्पष्ट लेख्नुपर्छ र तोकिएको समयभित्र फाइल अगाडि बढाउनुपर्छ। आज धेरै सेवा अनलाइन प्रणालीबाट उपलब्ध छन्। निवेदन दर्ता, राजस्व भुक्तानी र प्रमाणपत्र वितरणमा कम्प्युटरको प्रयोग बढेको छ। यसले समय बचत गर्छ तर तथ्याङ्क प्रविष्टिमा सानो गल्ती भएमा नागरिकलाई ठूलो समस्या पर्न सक्छ। नामको हिज्जे, जन्म मिति र ठेगाना जस्ता विवरण ध्यानपूर्वक जाँच्नु आवश्यक छ। लोक सेवा आयोगबाट छनोट हुने कर्मचारीबाट इमानदारी, अनुशासन र सेवाभाव अपेक्षा गरिन्छ। नियमित अभ्यास, सही टाइपिङ र कार्यालय कार्यविधिको ज्ञानले नयाँ कर्मचारीलाई आत्मविश्वासका साथ काम गर्न सहयोग गर्छ। राम्रो सार्वजनिक सेवा नै सुशासनको आधार हो र प्रत्येक नागरिकले सम्मानजनक व्यवहार पाउने अधिकार राख्छ।'
  },
  {
    id: 'nepal-nep-02', passageNumber: 115, title: 'Nepali: कम्प्युटर अपरेटरको दैनिक काम',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'कम्प्युटर सीप', syllabusTopic: 'Computer Operator', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'कम्प्युटर अपरेटरको मुख्य काम कार्यालयका पत्र, प्रतिवेदन र तथ्याङ्कलाई सही रूपमा कम्प्युटरमा तयार गर्नु हो। बिहान कार्यालय पुगेपछि उनले पहिले महत्त्वपूर्ण इमेल र निर्देशन हेर्छन्। त्यसपछि तयार गर्नुपर्ने पत्रहरूको सूची बनाउँछन् र प्राथमिकता अनुसार काम सुरु गर्छन्। नेपाली टाइपिङमा मात्रा, हलन्त र संयुक्त अक्षरमा विशेष ध्यान दिनुपर्छ। एउटा शब्द गलत भएमा पत्रको अर्थ नै बदलिन सक्छ। त्यसैले टाइप गरिसकेपछि पूरै दस्तावेज एक पटक पढेर जाँच्नु राम्रो बानी हो। फाइलको नाम स्पष्ट राख्ने, मिति अनुसार फोल्डर बनाउने र नियमित ब्याकअप लिने कामले पछि खोज्न सजिलो हुन्छ। कार्यालयको गोप्य सूचना कसैलाई दिनु हुँदैन र पासवर्ड सुरक्षित राख्नुपर्छ। प्रिन्टर, स्क्यानर र इन्टरनेटमा समस्या आएमा सामान्य समाधान आफैं प्रयास गर्न सकिन्छ। लोक सेवा परीक्षामा पाँच मिनेटको टाइपिङ परीक्षण हुन्छ। त्यसका लागि गति मात्र होइन, शुद्धता पनि उत्तिकै महत्त्वपूर्ण छ। हरेक दिन छोटो अभ्यास गर्ने बानीले औंलाको गति बढ्छ र गल्ती घट्छ। धैर्य, अभ्यास र ध्यान नै सफल कम्प्युटर अपरेटरका मुख्य गुण हुन्।'
  },
  {
    id: 'nepal-nep-03', passageNumber: 116, title: 'Nepali: कृषि र ग्रामीण जीवन',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'कृषि', syllabusTopic: 'Agriculture & Rural Life', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'नेपालको धेरै जनसङ्ख्या अझै पनि कृषिमा निर्भर छ। हिमाल, पहाड र तराईको हावापानी फरक भएकाले यहाँ विविध बाली उत्पादन हुन्छ। तराईमा धान र गहुँ, पहाडमा मकै र कोदो तथा हिमाली क्षेत्रमा आलु र जौ बढी फल्छ। किसानले मौसम हेरेर बिउ छर्नुपर्छ र मल तथा सिँचाइको उचित व्यवस्था गर्नुपर्छ। समयमा वर्षा नभएमा उत्पादन घट्छ र किसानको आम्दानीमा असर पर्छ। त्यसैले सिँचाइ कुलो, बिउ भण्डारण र कृषि ऋणको सुविधा गाउँसम्म पुग्नु आवश्यक छ। स्थानीय तहका कृषि प्राविधिकले किसानलाई नयाँ प्रविधि, रोग नियन्त्रण र माटो परीक्षणबारे जानकारी दिन्छन्। उत्पादन भएको अन्न बजारसम्म पुर्‍याउन राम्रो सडक र यातायात चाहिन्छ। सहकारी संस्थामार्फत किसानले सामूहिक रूपमा मल किन्न र उत्पादन बेच्न सक्छन्। यसले बिचौलियाको प्रभाव घटाउँछ। युवाहरू विदेश जाने क्रम बढेकाले गाउँमा श्रमिकको अभाव देखिएको छ। आधुनिक मेसिनको प्रयोगले यो समस्या केही हदसम्म समाधान गर्न सक्छ। कृषि बलियो भएमा गाउँको जीवनस्तर सुधार हुन्छ र देश खाद्यान्नमा आत्मनिर्भर बन्न सक्छ।'
  },
  {
    id: 'nepal-nep-04', passageNumber: 117, title: 'Nepali: वातावरण संरक्षण र पर्यटन',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'वातावरण', syllabusTopic: 'Environment & Tourism', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'नेपाल प्राकृतिक सौन्दर्यले भरिपूर्ण देश हो। अग्ला हिमाल, हरिया पहाड, नदी र वनले यहाँको वातावरणलाई विशेष बनाएका छन्। हरेक वर्ष धेरै पर्यटक हिमाल हेर्न, पदयात्रा गर्न र सांस्कृतिक सम्पदा अवलोकन गर्न नेपाल आउँछन्। पर्यटनबाट होटल, यातायात र स्थानीय उत्पादनको व्यापार बढ्छ। तर पर्यटकको सङ्ख्या बढ्दै जाँदा फोहोर व्यवस्थापन र वन संरक्षणमा चुनौती पनि बढ्छ। प्लास्टिकका बोतल र झोला जथाभावी फाल्दा नदी र वन प्रदूषित हुन्छन्। त्यसैले प्रत्येक नागरिकले फोहोर तोकिएको ठाउँमा मात्र फाल्नुपर्छ र सकेसम्म पुनः प्रयोग गर्नुपर्छ। रुख रोप्ने र भएका वन जोगाउने कामले माटो बग्न रोक्छ र पानीको स्रोत सुरक्षित रहन्छ। स्थानीय समुदायले संरक्षणमा भाग लिएमा मात्र दीर्घकालीन सफलता मिल्छ। विद्यालयमा वातावरण शिक्षा दिँदा बालबालिकामा सानैदेखि जिम्मेवारीको भावना विकास हुन्छ। सफा गाउँ र सफा सहरले पर्यटकलाई राम्रो सन्देश दिन्छ। प्रकृति हाम्रो साझा सम्पत्ति हो। यसको संरक्षण गर्नु आजको पुस्ताको कर्तव्य हो ताकि आउने पुस्ताले पनि स्वच्छ हावा, पानी र हरियालीको आनन्द लिन सकोस्।'
  },
  {
    id: 'nepal-eng-01', passageNumber: 118, title: 'Office Correspondence for Lok Sewa',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist', 'state-gov'], category: 'Syllabus',
    domain: 'Office Work', syllabusTopic: 'Letters & Records', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Every government office depends on clear and accurate correspondence. A letter must carry the name of the office, the date, a reference number, and a short subject line so that any reader can understand its purpose at once. The body of the letter should state the facts in order, mention earlier decisions where needed, and end with a clear request or instruction. When a file moves from one section to another, each officer records a brief note and signs below it. These notes create a complete history of the decision and protect both the citizen and the employee. A computer operator who types these letters must check names, dates, and amounts with special care, because one small error can create confusion for months. Proper filing is equally important. Documents should be arranged by subject and date, and important records should be scanned and stored safely. In the Lok Sewa skill test, candidates type an English passage for five minutes. Steady practice with office vocabulary, correct punctuation, and calm rhythm helps a candidate reach the full-marks speed without losing accuracy on the examination day.'
  },
  {
    id: 'nepal-eng-02', passageNumber: 119, title: 'Digital Services and Public Trust',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'nepal-lok-sewa',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist', 'state-gov'], category: 'Syllabus',
    domain: 'E-Governance', syllabusTopic: 'Online Public Services', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Digital services are changing the relationship between citizens and the state. A person can now apply for a certificate, pay revenue, and check the status of an application from home or from a nearby service centre. This saves travel, time, and money, especially for families living in remote villages. However, technology alone cannot create public trust. The data entered into the system must be correct, the rules must be applied equally to everyone, and officials must answer questions politely when a citizen faces a problem. A wrong spelling in a name or a wrong digit in a citizenship number can delay a passport, a scholarship, or a pension. That is why trained computer operators remain essential in every district office and municipality. They verify documents, enter records carefully, protect passwords, and keep regular backups of important files. Candidates preparing for Lok Sewa examinations should therefore practise both Nepali and English typing every day. Speed brings marks in the skill test, but accuracy and honesty bring respect throughout a career in public service.'
  }
];

/**
 * Nepal asli Nepali batch 2 (29 Dec 2026): 6 original Nepali Devanagari
 * passages for Computer Operator (3) and Nepal Rastra Bank Typist (3),
 * shared across all three Nepal exams. Before this, those two exams had
 * only English passages, so the Nepali tab fell back to Indian Hindi
 * passages — that fallback is now band. language stays 'hindi' as the
 * engine bucket for Devanagari; text is Nepali, titles say Nepali.
 */
export const NEPAL_NEPALI_PASSAGES_BATCH2: Passage[] = [
  {
    id: 'nepal-nep-05', passageNumber: 533, title: 'Nepali: तथ्याङ्क प्रविष्टिमा शुद्धता',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-computer-operator',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'तथ्याङ्क व्यवस्थापन', syllabusTopic: 'Data Entry Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'सरकारी कार्यालयमा तथ्याङ्क प्रविष्टि गर्दा गति भन्दा शुद्धता महत्त्वपूर्ण हुन्छ। नागरिकको नाम, ठेगाना, जन्म मिति र नागरिकता नम्बर जस्ता विवरण एउटा अङ्क वा अक्षर फरक पर्दा पनि ठूलो समस्या निम्तिन सक्छ। त्यसैले कम्प्युटर अपरेटरले मूल कागजात हेरेर मात्र विवरण टाइप गर्नुपर्छ र प्रविष्टि सकिएपछि पुनः जाँच गर्नुपर्छ। आज धेरै कार्यालयमा अनलाइन प्रणाली प्रयोग हुन्छ। प्रणालीमा भएको गल्ती सच्याउन लामो प्रक्रिया पूरा गर्नुपर्ने हुन सक्छ। त्यसैले सुरुमै ध्यान दिनु नै बुद्धिमानी हो। कामको चाप बढी भएका बेला पनि हतारमा गल्ती गर्नु हुँदैन। सूची अनुसार एक एक गरेर काम गर्दा गल्ती कम हुन्छ। हरेक दिनको काम सकिएपछि तयार भएको प्रतिवेदन सुरक्षित राख्ने र ब्याकअप लिने बानी बसाल्नुपर्छ। गोप्य सूचना अरूलाई दिनु हुँदैन र आफ्नो पासवर्ड कसैसँग बाँड्नु हुँदैन। लोक सेवा परीक्षामा नेपाली टाइपिङ पाँच मिनेटको हुन्छ। सही शब्दको सङ्ख्याले नै अङ्क निर्धारण गर्छ। त्यसैले अभ्यास गर्दा पनि गल्ती घटाउनेतर्फ विशेष ध्यान दिनुपर्छ। नियमित अभ्यास, धैर्य र एकाग्रताले मात्र राम्रो गति र शुद्धता दुवै प्राप्त गर्न सकिन्छ।'
  },
  {
    id: 'nepal-nep-06', passageNumber: 534, title: 'Nepali: स्थानीय तह र सेवा प्रवाह',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-computer-operator',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'स्थानीय शासन', syllabusTopic: 'Local Government Services', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'नेपालमा स्थानीय तह नागरिकसँग सबैभन्दा नजिकको सरकार हो। गाउँपालिका र नगरपालिकाबाट जन्म दर्ता, विवाह दर्ता, बसाइँसराइ र सिफारिस जस्ता सेवा पाइन्छ। पहिले यस्ता कामका लागि जिल्ला सदरमुकामसम्म जानुपर्थ्यो। अहिले धेरै सेवा आफ्नै वडा कार्यालयबाट पाइने भएकाले नागरिकको समय र खर्च दुवै बचत भएको छ। स्थानीय तहमा काम गर्ने कर्मचारीले नागरिकसँग नम्र व्यवहार गर्नुपर्छ र आवश्यक कागजातबारे स्पष्ट जानकारी दिनुपर्छ। सेवा लिन आउने वृद्धवृद्धा र अपाङ्गता भएका व्यक्तिलाई प्राथमिकता दिनु मानविय कर्तव्य हो। कार्यालयमा दर्ता भएका निवेदनको अभिलेख व्यवस्थित राख्नुपर्छ ताकि पछि खोज्दा तुरुन्त भेटियोस्। कम्प्युटर प्रणालीमा विवरण प्रविष्ट गर्दा हिज्जेमा ध्यान दिनुपर्छ किनभने प्रमाणपत्रमा नाम गलत भएमा नागरिकले धेरै झन्झट व्यहोर्नुपर्छ। स्थानीय तहको बजेट र योजना सार्वजनिक गर्नाले पारदर्शिता बढ्छ र नागरिकको विश्वास बलियो हुन्छ। राम्रो सेवा प्रवाह नै सुशासनको पहिलो सर्त हो। प्रत्येक कर्मचारीले आफ्नो जिम्मेवारी इमानदारीका साथ पूरा गरेमा मात्र स्थानीय सरकारप्रति जनताको भरोसा बढ्न सक्छ।'
  },
  {
    id: 'nepal-nep-07', passageNumber: 535, title: 'Nepali: शिक्षा र युवा रोजगारी',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'nepal-computer-operator',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'शिक्षा', syllabusTopic: 'Education & Youth Employment', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'शिक्षा मानिसको जीवन परिवर्तन गर्ने सबैभन्दा बलियो माध्यम हो। विद्यालयमा सिकेको ज्ञानले मात्र पुग्दैन, व्यवहारिक सीप पनि उत्तिकै आवश्यक हुन्छ। आजका युवाले कम्प्युटर, भाषा र प्राविधिक सीप सिकेमा रोजगारीका अवसर बढ्छन्। धेरै युवा विदेश जाने गरेका छन्। तर देशभित्रै अवसर सिर्जना गर्न सकेमा उनीहरूको श्रम र सीप देशकै विकासमा प्रयोग हुन्छ। सरकारले प्राविधिक शिक्षालय र सीपमूलक तालिममा लगानी बढाउनुपर्छ। निजी क्षेत्रले पनि युवालाई तालिम र रोजगारी दिन अघि सर्नुपर्छ। लोक सेवा आयोगको परीक्षामा हजारौं युवाले प्रतिस्पर्धा गर्छन्। सफल हुनका लागि नियमित अध्ययन, समय व्यवस्थापन र धैर्य चाहिन्छ। टाइपिङ जस्तो सीप परीक्षा पास गरेपछि पनि दैनिक काममा उपयोगी हुन्छ। त्यसैले विद्यार्थीले सानैदेखि कम्प्युटर चलाउने बानी बसाल्नुपर्छ। अभिभावक र शिक्षकले बालबालिकालाई पढाइसँगै सीप सिक्न प्रोत्साहन गर्नुपर्छ। शिक्षित र सीपयुक्त युवा नै देशको भविष्य हुन्। उनीहरूको मेहनत र इमानदारीले समाजमा सकारात्मक परिवर्तन ल्याउन सक्छ।'
  },
  {
    id: 'nepal-nep-08', passageNumber: 536, title: 'Nepali: नेपाल राष्ट्र बैंक र वित्तीय स्थायित्व',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-rastra-bank-typist',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'केन्द्रीय बैंक', syllabusTopic: 'Central Bank & Financial Stability', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'नेपाल राष्ट्र बैंक देशको केन्द्रीय बैंक हो। यसले मुद्रा जारी गर्ने, बैंक तथा वित्तीय संस्थाको नियमन गर्ने र वित्तीय स्थायित्व कायम राख्ने काम गर्छ। राष्ट्र बैंकले तयार गर्ने प्रतिवेदन र तथ्याङ्क सरकार तथा अनुसन्धानकर्ताका लागि महत्त्वपूर्ण हुन्छ। त्यसैले बैंकमा काम गर्ने कर्मचारीले हरेक विवरण शुद्ध र स्पष्ट रूपमा तयार गर्नुपर्छ। पत्राचार, प्रतिवेदन र अभिलेख टाइप गर्दा सानो गल्तीले पनि अर्थ फरक पर्न सक्छ। अङ्क लेख्दा विशेष ध्यान दिनुपर्छ किनभने एउटा शून्य छुटेमा रकम नै बदलिन्छ। गोपनीयता बैंकको सबैभन्दा ठूलो जिम्मेवारी हो। ग्राहक र संस्थासँग सम्बन्धित सूचना बाहिर लैजानु हुँदैन। राष्ट्र बैंकको टाइपिस्ट पदका लागि नेपाली र अङ्ग्रेजी दुवै भाषामा राम्रो गति चाहिन्छ। पाँच मिनेटको प्रयोगात्मक परीक्षामा सही शब्दको सङ्ख्याले अङ्क दिन्छ। त्यसैले दैनिक अभ्यासमा गति र शुद्धता दुवैमा ध्यान दिनुपर्छ। इमानदारी, अनुशासन र गोपनीयता कायम राख्ने कर्मचारी नै बैंकको विश्वास जित्न सफल हुन्छ। वित्तीय क्षेत्र बलियो भएमा देशको अर्थतन्त्र पनि बलियो हुन्छ।'
  },
  {
    id: 'nepal-nep-09', passageNumber: 537, title: 'Nepali: अभिलेख व्यवस्थापन र कार्यालय कार्यविधि',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'nepal-rastra-bank-typist',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'कार्यालय कार्यविधि', syllabusTopic: 'Records Management', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'हरेक कार्यालयमा अभिलेख व्यवस्थापन अत्यन्त महत्त्वपूर्ण काम हो। पत्र दर्ता, चलानी, फाइल खडा गर्ने र निर्णयको अभिलेख राख्ने काम नियम अनुसार गर्नुपर्छ। कुनै पत्र आएपछि त्यसमा दर्ता नम्बर र मिति लेखेर सम्बन्धित फाइलमा राख्नुपर्छ। यसो गर्दा पछि खोज्न सजिलो हुन्छ र काममा ढिलाइ हुँदैन। पुराना अभिलेख सुरक्षित ठाउँमा राख्नुपर्छ ताकि आगो, पानी वा किराबाट नोक्सान नहोस्। आज धेरै कार्यालयमा कागजी अभिलेखसँगै डिजिटल अभिलेख पनि राखिन्छ। स्क्यान गरेर राखिएको कागजात कम्प्युटरमा सुरक्षित रहन्छ र आवश्यक परेका बेला तुरुन्त हेर्न सकिन्छ। तर डिजिटल फाइलको नाम स्पष्ट राखिएन भने खोज्न गाह्रो हुन्छ। त्यसैले मिति र विषय अनुसार फोल्डर बनाउने बानी बसाल्नुपर्छ। कार्यालय प्रमुखले मागेका बेला सही अभिलेख तुरुन्त उपलब्ध गराउनु कर्मचारीको जिम्मेवारी हो। अभिलेख हराएमा नागरिकको काम रोकिन्छ र कार्यालयको विश्वसनीयतामा प्रश्न उठ्छ। व्यवस्थित अभिलेख नै पारदर्शी र जवाफदेही प्रशासनको आधार हो। त्यसैले हरेक कर्मचारीले अभिलेख व्यवस्थापनको सीप सिक्नु आवश्यक छ।'
  },
  {
    id: 'nepal-nep-10', passageNumber: 538, title: 'Nepali: स्वास्थ्य सेवा र जनचेतना',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'nepal-rastra-bank-typist',
    targetExams: ['nepal-lok-sewa', 'nepal-computer-operator', 'nepal-rastra-bank-typist'], category: 'Syllabus',
    domain: 'स्वास्थ्य', syllabusTopic: 'Public Health Awareness', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'स्वास्थ्य नै मानिसको सबैभन्दा ठूलो सम्पत्ति हो। बिरामी भएपछि उपचार गर्नुभन्दा रोग लाग्न नदिनु नै बुद्धिमानी हो। सफा पानी पिउने, हात धुने र सन्तुलित खाना खाने बानीले धेरै रोगबाट बच्न सकिन्छ। गाउँ गाउँमा स्वास्थ्य चौकी र अस्पतालको सुविधा पुग्नु आवश्यक छ। दुर्गम क्षेत्रका नागरिकले उपचारका लागि लामो यात्रा गर्नुपर्ने अवस्था अझै छ। सरकारले स्वास्थ्य संस्थामा औषधि र दक्ष जनशक्ति उपलब्ध गराउनुपर्छ। खोप कार्यक्रमले बालबालिकालाई धेरै खतरनाक रोगबाट जोगाएको छ। त्यसैले अभिभावकले समयमै खोप लगाउनुपर्छ। स्वास्थ्यसम्बन्धी जनचेतना फैलाउन विद्यालय, सञ्चार माध्यम र स्थानीय तहले मिलेर काम गर्नुपर्छ। कार्यालयमा काम गर्ने कर्मचारीले पनि आफ्नो स्वास्थ्यको ख्याल गर्नुपर्छ। लामो समय कम्प्युटर अगाडि बस्दा आँखा र ढाडमा समस्या आउन सक्छ। बेलाबेलामा उठेर हिँड्ने र आँखालाई आराम दिने बानी राम्रो हुन्छ। स्वस्थ नागरिक नै समृद्ध देशको आधार हुन्। त्यसैले स्वास्थ्य सेवामा गरिएको लगानी देशको भविष्यमा गरिएको लगानी हो।'
  }
];
