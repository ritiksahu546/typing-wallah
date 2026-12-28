import { Passage } from '../types';

/**
 * TypingWallah India Depth Batch (28 Dec 2026, earning phase):
 * +30 original passages for the traffic exams — CPCT 8 (4 English +
 * 4 Hindi), SSC 12 (CHSL 4E+4H, CGL DEST 4E), RRB NTPC 10 (5E+5H).
 * Strictly original practice text written for this site — NOT
 * previous-year papers and NOT copied from any competitor or book.
 * All free/guest. wordCount/charCount are recomputed in passages.ts.
 * Additive only: no engine, scoring or CPCT Exact Mode change, so the
 * 8-10 Jan 2027 CPCT window stays stable.
 */
export const INDIA_DEPTH_PASSAGES_BATCH: Passage[] = [
  // ---------------- CPCT English ----------------
  {
    id: 'depth-cpct-eng-01', passageNumber: 288, title: 'Working with Files and Folders',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'cpct',
    targetExams: ['cpct', 'state-gov', 'upsssc'], category: 'Syllabus',
    domain: 'Computer Fundamentals', syllabusTopic: 'Files & Folders', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Every computer user should know how to organise files and folders in a neat and logical manner. A folder is like a drawer in an office almirah, and files kept inside it are like the documents placed in that drawer. When a candidate saves a document with a clear name and keeps it in the correct folder, the same document can be found within seconds even after many months. Giving names such as final, new final, or document one creates confusion and wastes valuable time during urgent office work. A better habit is to include the subject and date in every file name. The recycle bin should be checked before emptying it, because a deleted file can still be recovered from there. Regular backup of important records on a pen drive or cloud storage protects the office from sudden loss due to virus attacks or hard disk failure. These simple habits are tested in the CPCT examination and are equally useful in daily government office work.'
  },
  {
    id: 'depth-cpct-eng-02', passageNumber: 289, title: 'Agriculture in Madhya Pradesh',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'cpct',
    targetExams: ['cpct', 'state-gov'], category: 'Syllabus',
    domain: 'Madhya Pradesh', syllabusTopic: 'Agriculture & Economy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Madhya Pradesh is one of the leading agricultural states of India and is often called the heartland of the country. Soybean, wheat, gram, maize, and paddy are among its major crops, while the Malwa plateau is famous for its rich black soil. The Narmada, Chambal, Betwa, and Son rivers support irrigation across large farming regions. In recent years, the state government has promoted drip irrigation, soil health cards, and crop insurance so that farmers can reduce risk and increase income. Mandis have been linked with online trading platforms, allowing cultivators to compare prices beyond their local market. District agriculture offices maintain digital records of beneficiaries, seed distribution, and subsidy payments. A computer operator in such an office must enter farmer details, land records, and bank information with complete accuracy, because even a small error can delay payment to a deserving family. Careful typing, therefore, directly supports the welfare of farmers in every village of the state. Such careful work in agriculture offices quietly strengthens the rural economy of the whole state.'
  },
  {
    id: 'depth-cpct-eng-03', passageNumber: 290, title: 'Preparing for the CPCT Skill Test',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'cpct',
    targetExams: ['cpct', 'ssc-chsl', 'rrb-ntpc'], category: 'Daily',
    domain: 'Typing Fundamentals', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The CPCT skill test checks whether a candidate can type in English and Hindi with the speed required for government office work. English typing is measured against a qualifying speed of thirty net words per minute, while Hindi typing on the Mangal font requires twenty net words per minute. Net speed means that mistakes are deducted before the final score is calculated, so careless fast typing does not help. The wise method is to practise for a fixed time every day, first on simple passages and later on passages containing numbers, capital letters, and punctuation marks. Candidates should sit straight, keep both feet on the floor, and avoid looking at the keyboard while typing. Reviewing the mistakes after every practice session shows which letters need more attention. In the final week before the examination, full-length mock tests taken at the same time of day build confidence and remove fear of the countdown clock. Calm accuracy, not hurry, carries a candidate across the qualifying line.'
  },
  {
    id: 'depth-cpct-eng-04', passageNumber: 291, title: 'Spreadsheets in Office Work',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'cpct',
    targetExams: ['cpct', 'ssc-cgl-dest', 'state-gov'], category: 'Syllabus',
    domain: 'Office Software', syllabusTopic: 'Spreadsheet Basics', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'A spreadsheet is one of the most useful tools in a modern office. It arranges information in rows and columns, where each small box is called a cell. Clerks use spreadsheets to prepare salary statements, attendance registers, stock records, and lists of beneficiaries. Simple formulas can add a column of numbers, find an average, or count entries that satisfy a condition. When the figures in a cell change, every result that depends on that cell is updated automatically, which saves hours of manual calculation. Sorting helps arrange names in alphabetical order, while filters display only those records that are needed at a particular moment. Charts convert dry numbers into pictures that senior officers can understand at a glance. However, a spreadsheet is only as reliable as the data typed into it. A single wrong entry in a marks sheet or payment list can create serious trouble, so careful typing and double checking remain the foundation of all computerised office work.'
  },
  // ---------------- CPCT Hindi ----------------
  {
    id: 'depth-cpct-hin-01', passageNumber: 292, title: 'मध्य प्रदेश की नदियाँ और बांध',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'cpct',
    targetExams: ['cpct', 'state-gov'], category: 'Syllabus',
    domain: 'मध्य प्रदेश', syllabusTopic: 'Geography of MP', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'मध्य प्रदेश को नदियों का प्रदेश भी कहा जाता है, क्योंकि यहाँ से कई बड़ी नदियाँ निकलती हैं। नर्मदा नदी अमरकंटक से निकलकर पश्चिम की ओर बहती है और अरब सागर में मिल जाती है। चंबल, बेतवा, सोन, क्षिप्रा और ताप्ती प्रदेश की अन्य प्रमुख नदियाँ हैं। इन नदियों पर बने बांधों से सिंचाई, पेयजल और बिजली उत्पादन का कार्य होता है। बरगी बांध, तवा बांध और इंदिरा सागर परियोजना प्रदेश के विकास में महत्वपूर्ण भूमिका निभाते हैं। नदियों के किनारे बसे नगरों का जीवन और कृषि इन्हीं जल स्रोतों पर निर्भर करता है। जल संरक्षण के लिए वर्षा जल संचयन और तालाबों का पुनर्जीवन आवश्यक है। सरकारी कार्यालयों में इन परियोजनाओं के अभिलेख कंप्यूटर पर रखे जाते हैं, इसलिए शुद्ध हिंदी टंकण का अभ्यास प्रत्येक अभ्यर्थी के लिए उपयोगी है।'
  },
  {
    id: 'depth-cpct-hin-02', passageNumber: 293, title: 'कार्यालय में कंप्यूटर का उपयोग',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'cpct',
    targetExams: ['cpct', 'upsssc', 'state-gov'], category: 'Syllabus',
    domain: 'कार्यालय कार्य', syllabusTopic: 'Office Computer Use', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'आज के सरकारी कार्यालय में कंप्यूटर के बिना कार्य करना लगभग असंभव हो गया है। पत्र लिखना, सूची बनाना, वेतन तैयार करना और अभिलेख सुरक्षित रखना, ये सभी कार्य कंप्यूटर से शीघ्र और शुद्धता के साथ होते हैं। पहले एक पत्र तैयार करने में घंटों लगते थे, अब वही कार्य कुछ मिनटों में पूर्ण हो जाता है। ई-मेल के माध्यम से सूचना तुरंत दूर स्थित कार्यालय तक पहुँच जाती है। ऑनलाइन आवेदन प्रणाली से नागरिकों को लंबी कतारों में खड़ा नहीं होना पड़ता। फिर भी कंप्यूटर केवल एक साधन है, उसकी उपयोगिता चलाने वाले व्यक्ति की कुशलता पर निर्भर करती है। जो कर्मचारी हिंदी और अंग्रेजी दोनों भाषाओं में तेज और शुद्ध टंकण कर सकता है, वह कार्यालय के लिए अत्यंत उपयोगी सिद्ध होता है। इसलिए सीपीसीटी प्रमाण पत्र सरकारी नौकरी के अभ्यर्थियों के लिए महत्वपूर्ण माना जाता है।'
  },
  {
    id: 'depth-cpct-hin-03', passageNumber: 294, title: 'स्वास्थ्य और स्वच्छता',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'cpct',
    targetExams: ['cpct', 'state-gov', 'ssc-chsl'], category: 'Daily',
    domain: 'स्वास्थ्य', syllabusTopic: 'Health & Hygiene', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'स्वास्थ्य ही मनुष्य की सबसे बड़ी संपत्ति है। स्वच्छता का पालन करने से अनेक बीमारियों से बचाव संभव है। भोजन से पहले और शौच के बाद साबुन से हाथ धोना एक सरल परंतु प्रभावी आदत है। पीने का पानी स्वच्छ होना चाहिए तथा घर के आसपास गंदगी और जलभराव नहीं होना चाहिए, क्योंकि मच्छर वहीं पनपते हैं। संतुलित आहार, नियमित व्यायाम और पर्याप्त नींद शरीर को स्वस्थ रखते हैं। बच्चों का समय पर टीकाकरण कराना प्रत्येक माता पिता का कर्तव्य है। सरकारी अस्पतालों और स्वास्थ्य केंद्रों में रोगियों का पंजीकरण अब कंप्यूटर से होता है, जिससे उपचार का अभिलेख सुरक्षित रहता है। स्वस्थ नागरिक ही देश की प्रगति में पूर्ण योगदान दे सकता है, इसलिए स्वच्छता को जीवन का अभिन्न अंग बनाना चाहिए।'
  },
  {
    id: 'depth-cpct-hin-04', passageNumber: 295, title: 'इंटरनेट बैंकिंग की सावधानियाँ',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'cpct',
    targetExams: ['cpct', 'state-gov', 'delhi-police-hcm'], category: 'Syllabus',
    domain: 'इंटरनेट सुरक्षा', syllabusTopic: 'Cyber Awareness', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'इंटरनेट बैंकिंग ने धन लेन देन को अत्यंत सरल बना दिया है, परंतु इसके साथ सावधानी भी आवश्यक है। बैंक कभी भी फोन या संदेश द्वारा गुप्त संख्या अथवा एक बार उपयोग होने वाला कोड नहीं मांगता। यदि कोई व्यक्ति स्वयं को बैंक अधिकारी बताकर ऐसी जानकारी मांगे, तो वह निश्चित रूप से धोखाधड़ी का प्रयास है। अपना पासवर्ड किसी के साथ साझा न करें और समय समय पर उसे बदलते रहें। सार्वजनिक कंप्यूटर पर बैंकिंग कार्य करने से बचें तथा कार्य पूर्ण होने पर खाते से बाहर निकलना न भूलें। खाते में होने वाले प्रत्येक लेन देन का संदेश ध्यान से पढ़ें और संदिग्ध गतिविधि दिखने पर तुरंत बैंक को सूचित करें। डिजिटल युग में जागरूकता ही सबसे बड़ी सुरक्षा है।'
  }
,
  // ---------------- SSC CHSL English ----------------
  {
    id: 'depth-ssc-chsl-eng-01', passageNumber: 296, title: 'The Indian Constitution at a Glance',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'ssc-cgl-dest', 'rrb-ntpc'], category: 'Syllabus',
    domain: 'Polity', syllabusTopic: 'Indian Constitution', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The Constitution of India is the supreme law of the country and the longest written constitution of any sovereign nation. It was adopted on the twenty sixth of November in the year nineteen forty nine and came into force on the twenty sixth of January nineteen fifty. The preamble declares India to be a sovereign, socialist, secular, and democratic republic that secures justice, liberty, equality, and fraternity for all its citizens. Fundamental rights protect the freedom and dignity of every individual, while directive principles guide the state towards social and economic welfare. The constitution distributes powers between the union and the states through three lists, and an independent judiciary guards its basic structure. Amendments allow the document to grow with changing times, yet its core values remain protected. For aspirants of government examinations, a clear understanding of the constitution is essential, because questions on polity appear in almost every competitive test conducted in the country. It also reminds every citizen that rights and duties must always move together in a healthy democracy.'
  },
  {
    id: 'depth-ssc-chsl-eng-02', passageNumber: 297, title: 'Water Conservation for the Future',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'cpct', 'state-gov'], category: 'Daily',
    domain: 'Environment', syllabusTopic: 'Water & Environment', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Water is the most precious gift of nature, yet it is also the resource we waste most carelessly. Rivers are drying, groundwater levels are falling, and many cities face severe shortage during the summer months. Agriculture consumes the largest share of water, so methods like drip irrigation and sprinkler systems can save a great quantity without reducing the harvest. In homes, repairing leaking taps, using buckets instead of running showers, and reusing kitchen water for plants are small steps with large collective effect. Rainwater harvesting on rooftops recharges the ground and keeps wells alive for a longer period. Industries must treat their waste water before releasing it into rivers and ponds. Every citizen should remember that the water saved today is the security of tomorrow. A nation that protects its rivers, lakes, and ponds protects its own future, because no technology can create water where nature has been destroyed by neglect. Schools and offices that display simple water saving messages create awareness among thousands of visitors every month.'
  },
  {
    id: 'depth-ssc-chsl-eng-03', passageNumber: 298, title: 'The Role of the Reserve Bank',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'ssc-cgl-dest', 'state-gov'], category: 'Syllabus',
    domain: 'Economy', syllabusTopic: 'Banking & Finance', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The Reserve Bank of India is the central bank of the country and the guardian of its monetary system. It issues currency notes, regulates commercial banks, and controls the supply of money in the economy. By changing the repo rate, the rate at which it lends to banks, the Reserve Bank influences interest rates on loans and deposits across the nation. When inflation rises too fast, a higher repo rate makes borrowing costly and cools down demand. When growth slows, a lower rate encourages investment and spending. The central bank also manages foreign exchange reserves and works to keep the value of the rupee stable. It supervises payment systems such as digital transfers so that citizens can transact safely. For students of competitive examinations, the functions of the Reserve Bank form a favourite topic, because they connect everyday banking with the larger health of the Indian economy. A stable banking system finally protects the savings of ordinary families who trust it with their hard earned money.'
  },
  {
    id: 'depth-ssc-chsl-eng-04', passageNumber: 299, title: 'Discipline in Student Life',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'rrb-ntpc', 'cpct'], category: 'Daily',
    domain: 'General Prose', syllabusTopic: 'Values & Habits', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Discipline is the bridge between goals and achievement in the life of a student. Talent may open the first door, but only regular effort keeps a person moving forward. A student who follows a fixed timetable for study, revision, exercise, and rest wastes very little time in confusion. Small daily targets, completed honestly, build a mountain of preparation over months. The same principle applies to typing practice, where fifteen focused minutes every day produce better results than three careless hours once a week. Distractions are the greatest enemy of discipline, and the mobile phone tops that list for most aspirants. Keeping the phone away during study hours is a simple decision with powerful results. Failures and low mock scores should be treated as information, not as verdicts. The student who analyses mistakes, corrects them, and returns to the desk the next morning is the one who finally sees his name in the selection list. In the end, discipline converts ordinary effort into extraordinary and dependable results over time.'
  },
  // ---------------- SSC CHSL Hindi ----------------
  {
    id: 'depth-ssc-chsl-hin-01', passageNumber: 300, title: 'भारतीय संविधान की विशेषताएँ',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'rrb-ntpc', 'upsssc'], category: 'Syllabus',
    domain: 'राजव्यवस्था', syllabusTopic: 'Indian Constitution', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'भारतीय संविधान देश का सर्वोच्च कानून है और विश्व के सबसे विस्तृत लिखित संविधानों में से एक है। इसे छब्बीस नवंबर उन्नीस सौ उनचास को अपनाया गया तथा छब्बीस जनवरी उन्नीस सौ पचास से यह लागू हुआ। प्रस्तावना में भारत को संप्रभु, समाजवादी, धर्मनिरपेक्ष और लोकतांत्रिक गणराज्य घोषित किया गया है। मौलिक अधिकार प्रत्येक नागरिक की स्वतंत्रता और गरिमा की रक्षा करते हैं, जबकि नीति निर्देशक तत्व राज्य को सामाजिक और आर्थिक कल्याण की दिशा में मार्गदर्शन देते हैं। संविधान में संघ और राज्यों के बीच शक्तियों का विभाजन तीन सूचियों द्वारा किया गया है। स्वतंत्र न्यायपालिका संविधान की मूल संरचना की रक्षा करती है। प्रतियोगी परीक्षाओं के अभ्यर्थियों के लिए संविधान का अध्ययन अत्यंत आवश्यक है, क्योंकि राजव्यवस्था से प्रश्न लगभग हर परीक्षा में पूछे जाते हैं।'
  },
  {
    id: 'depth-ssc-chsl-hin-02', passageNumber: 301, title: 'पर्यावरण संरक्षण का महत्व',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'cpct', 'state-gov'], category: 'Daily',
    domain: 'पर्यावरण', syllabusTopic: 'Environment', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'पर्यावरण हमारे जीवन का आधार है। वायु, जल, मिट्टी और वनस्पति के बिना मनुष्य का अस्तित्व संभव नहीं है। औद्योगिकीकरण और बढ़ते वाहनों के कारण वायु प्रदूषण गंभीर समस्या बन गया है। प्लास्टिक का अत्यधिक उपयोग नदियों और मिट्टी को दूषित कर रहा है। वृक्षारोपण पर्यावरण संतुलन बनाए रखने का सबसे सरल और प्रभावी उपाय है। प्रत्येक नागरिक को चाहिए कि वह कचरा अलग अलग रखे, जल का अपव्यय रोके और सार्वजनिक परिवहन का उपयोग करे। सरकार ने स्वच्छता और हरित ऊर्जा के लिए अनेक योजनाएँ प्रारंभ की हैं, परंतु उनकी सफलता जन सहयोग पर निर्भर करती है। आने वाली पीढ़ियों के लिए स्वच्छ पर्यावरण छोड़ना हमारा नैतिक कर्तव्य है। प्रकृति की रक्षा ही वास्तव में मानवता की रक्षा है।'
  },
  {
    id: 'depth-ssc-chsl-hin-03', passageNumber: 302, title: 'डिजिटल भारत की ओर बढ़ते कदम',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'cpct', 'delhi-police-hcm'], category: 'Syllabus',
    domain: 'प्रौद्योगिकी', syllabusTopic: 'Digital India', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'डिजिटल प्रौद्योगिकी ने भारत के प्रशासन और जनजीवन में क्रांतिकारी परिवर्तन किया है। अब नागरिक घर बैठे बैंकिंग, रेल टिकट, सरकारी आवेदन और शुल्क भुगतान जैसे कार्य कर सकते हैं। ग्रामीण क्षेत्रों में भी मोबाइल इंटरनेट की पहुँच बढ़ने से शिक्षा और स्वास्थ्य सेवाएँ सरल हुई हैं। आधार आधारित पहचान प्रणाली से सरकारी लाभ सीधे पात्र व्यक्ति के खाते में पहुँचता है और बिचौलियों की भूमिका समाप्त होती जा रही है। फिर भी डिजिटल साक्षरता अभी भी एक चुनौती है, विशेषकर वृद्धजनों और दूरस्थ क्षेत्रों के निवासियों के लिए। साइबर ठगी से बचाव हेतु जागरूकता उतनी ही आवश्यक है जितनी तकनीक की सुविधा। सरकारी कार्यालयों में कार्यरत कर्मचारियों के लिए कंप्यूटर और हिंदी टंकण का ज्ञान अब अनिवार्य योग्यता बन चुका है।'
  },
  {
    id: 'depth-ssc-chsl-hin-04', passageNumber: 303, title: 'समय का सदुपयोग',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'rrb-ntpc', 'upsssc'], category: 'Daily',
    domain: 'सामान्य गद्य', syllabusTopic: 'Values & Habits', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'समय सबसे मूल्यवान धन है, क्योंकि बीता हुआ समय कभी वापस नहीं आता। जो विद्यार्थी समय का सदुपयोग करता है, वही परीक्षा में सफलता प्राप्त करता है। प्रतिदिन की निश्चित समय सारणी बनाकर अध्ययन करने से विषय धीरे धीरे सरल लगने लगता है। टंकण अभ्यास में भी यही नियम लागू होता है, प्रतिदिन का छोटा परंतु नियमित अभ्यास साप्ताहिक लंबे अभ्यास से अधिक फलदायी होता है। मोबाइल फोन और अनावश्यक मनोरंजन समय के सबसे बड़े शत्रु हैं। अध्ययन के समय इनसे दूरी बनाना सफलता की पहली शर्त है। असफलता से निराश होने के बजाय अपनी गलतियों का विश्लेषण करना चाहिए। धैर्य, परिश्रम और समय की कद्र करने वाला अभ्यर्थी अंततः अपने लक्ष्य को अवश्य प्राप्त करता है। यही आदत जीवन के प्रत्येक क्षेत्र में सफलता का मार्ग प्रशस्त करती है।'
  },
  // ---------------- SSC CGL DEST English ----------------
  {
    id: 'depth-ssc-dest-eng-01', passageNumber: 304, title: 'Data Entry and Key Depressions',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'ssc-cgl-dest',
    targetExams: ['ssc-cgl-dest', 'ssc-chsl', 'cpct'], category: 'Syllabus',
    domain: 'Typing Fundamentals', syllabusTopic: 'DEST Speed', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The data entry speed test conducted for central government posts measures performance in key depressions per hour rather than words per minute. A candidate is generally expected to complete about two thousand key depressions in fifteen minutes, which means that every keystroke, including the space bar, is counted. This method rewards steady and continuous typing instead of short bursts of speed followed by long pauses. Accuracy remains equally important, because errors beyond the permitted limit can lead to disqualification even when the speed target is achieved. The best preparation is to practise with passages of mixed length, containing capital letters, figures, and punctuation, exactly as they appear in real office documents. Candidates should avoid pressing the backspace repeatedly, since correction consumes time and breaks rhythm. A calm mind, correct finger placement, and daily timed practice together produce the dependable key depression rate that the examination demands. Regular practice with a visible timer also removes the fear of the examination clock on the final day.'
  },
  {
    id: 'depth-ssc-dest-eng-02', passageNumber: 305, title: 'Records Management in Ministries',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'ssc-cgl-dest',
    targetExams: ['ssc-cgl-dest', 'ssc-chsl', 'state-gov'], category: 'Syllabus',
    domain: 'Office Work', syllabusTopic: 'Records & Files', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Every ministry and department of the government creates thousands of records each year in the form of files, registers, orders, and correspondence. Proper records management ensures that an old decision can be traced quickly whenever a question arises in parliament, in a court, or during an audit. Files are numbered, indexed, and classified according to their importance and retention period. In the digital era, physical files are being scanned and uploaded to electronic platforms so that officers in different cities can examine the same document without physical movement. Data entry operators play a central role in this transformation, because the scanned record is useful only when its details are typed correctly into the system. A wrong file number or date can make an important record impossible to find. Therefore, speed in data entry must always walk together with verification, patience, and respect for the value of official information. Good records finally protect both the citizen and the honest officer who took the original decision.'
  },
  {
    id: 'depth-ssc-dest-eng-03', passageNumber: 306, title: 'Census and National Statistics',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'ssc-cgl-dest',
    targetExams: ['ssc-cgl-dest', 'ssc-chsl', 'rrb-ntpc'], category: 'Syllabus',
    domain: 'Economy', syllabusTopic: 'Statistics & Data', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Statistics are the backbone of planning in a large and diverse country like India. The census, conducted once in ten years, counts every person and records details of age, education, occupation, and housing. Governments use this information to decide where schools, hospitals, roads, and drinking water facilities are needed most. Between two censuses, sample surveys estimate employment, consumption, and prices so that policies can be corrected in time. The accuracy of national statistics depends on thousands of field workers and data entry operators who transfer handwritten schedules into computer systems. A single careless entry, repeated across many records, can distort the picture of an entire district. Modern methods use tablets and direct digital capture, yet human checking remains essential. For a data entry operator, understanding why numbers matter creates a sense of responsibility that pure speed practice alone can never provide. Reliable data therefore remains a silent partner in every successful development programme of the country. Students who respect data quality become valuable members of any statistical office.'
  },
  {
    id: 'depth-ssc-dest-eng-04', passageNumber: 307, title: 'Accuracy Habits for Operators',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'ssc-cgl-dest',
    targetExams: ['ssc-cgl-dest', 'cpct', 'ssc-chsl'], category: 'Daily',
    domain: 'Typing Fundamentals', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Professional data entry operators follow a few simple habits that protect them from costly mistakes. They read the source document once before beginning, note difficult names and figures, and then type in a steady flow without stopping after every word. Their eyes remain on the source or the screen, never on the keyboard. When a doubtful entry appears, they mark it for verification instead of guessing. At the end of the work, they run a quick check on totals, dates, and identification numbers, because these fields cause the greatest damage when wrong. The same habits help examination candidates. Typing with rhythm, resisting the urge to correct every small slip instantly, and keeping a cool head during the final minutes produce a far better result than nervous speed. Accuracy is not the opposite of speed; in every serious typing test, accuracy is the foundation on which real speed is built. These habits, practised daily, separate a dependable operator from a merely fast typist.'
  }
,
  // ---------------- RRB NTPC English ----------------
  {
    id: 'depth-rrb-eng-01', passageNumber: 308, title: 'Indian Railways: A Lifeline',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl', 'state-gov'], category: 'Syllabus',
    domain: 'Railways', syllabusTopic: 'Indian Railways', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Indian Railways is one of the largest railway networks in the world and a true lifeline of the nation. Every day, thousands of trains carry millions of passengers between villages, towns, and great metropolitan cities. For a farmer travelling to a mandi, a student reaching an examination centre, or a family visiting relatives during festivals, the train remains the most affordable and dependable means of transport. Beyond passengers, railways move coal, steel, food grains, and containers that keep industries and markets running. In recent years, electrification of routes, modern coaches, and improved signalling have made journeys faster and safer. Reservation systems on mobile phones have removed the need to stand in long queues at stations. Behind this vast system stands an army of employees, from station masters and loco pilots to clerks who maintain records with speed and accuracy. Serving in the railways is therefore both a livelihood and a responsibility towards the travelling public. Every safe and punctual journey quietly increases public trust in this great national institution.'
  },
  {
    id: 'depth-rrb-eng-02', passageNumber: 309, title: 'Safety in Train Operations',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl'], category: 'Syllabus',
    domain: 'Railways', syllabusTopic: 'Railway Safety', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Safety is the first duty in every railway operation, because a single moment of carelessness can endanger hundreds of lives. Signals, points, and level crossing gates exist to separate trains safely in time and space. The loco pilot must obey every signal without exception, and station staff must confirm the route before a train is allowed to enter a section. Regular inspection of tracks, bridges, and rolling stock detects cracks and wear before they become accidents. Modern technology now assists human vigilance through automatic warning systems, vigilance control devices, and satellite based train information. Yet technology cannot replace discipline. A clerk who records train timings incorrectly, or a worker who ignores a written instruction, creates risk for the whole system. That is why railway recruitment tests both knowledge and carefulness, and why typing examinations value accuracy as highly as speed. In railway service, doing the work correctly is always more important than doing it merely quickly. Safety culture finally grows when every employee treats every rule as a promise to passengers.'
  },
  {
    id: 'depth-rrb-eng-03', passageNumber: 310, title: 'The Solar System',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl', 'upsssc'], category: 'Syllabus',
    domain: 'General Science', syllabusTopic: 'Astronomy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Our solar system consists of the Sun and all the bodies that move around it under the force of gravity. Eight planets travel in elliptical orbits, from small Mercury close to the Sun to distant Neptune in the cold outer region. Earth is the only planet known to support life, because it has liquid water, a suitable atmosphere, and a moderate temperature. The Moon, our natural satellite, completes one revolution in about twenty seven days and causes the tides in the oceans. Asteroids are rocky bodies found mainly between Mars and Jupiter, while comets are icy visitors that develop glowing tails when they approach the Sun. Space missions from India and other nations continue to explore the Moon, Mars, and the Sun itself. Questions on the solar system appear frequently in railway and staff selection examinations, so a clear grasp of basic astronomy helps both in the written test and in typing practice based on science passages. Curiosity about the sky has always pushed human civilisation towards new knowledge and discovery.'
  },
  {
    id: 'depth-rrb-eng-04', passageNumber: 311, title: 'Freight and the National Economy',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-cgl-dest'], category: 'Syllabus',
    domain: 'Economy', syllabusTopic: 'Transport & Trade', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'The movement of goods is as important to the economy as the movement of people. Coal must reach power plants, iron ore must reach steel factories, and food grains must reach distant states before prices rise in local markets. Railways carry such bulk cargo at a lower cost per tonne than road transport and with far less pollution. Dedicated freight corridors, with heavier trains running on separate tracks, are increasing capacity on the busiest routes. Container terminals connect ports with inland cities, allowing exporters to send goods to ships without unloading at every stage. Every consignment generates documents, and those documents must be typed and recorded accurately so that wagons are not lost and customers receive correct bills. Commercial clerks in the railways therefore combine typing speed with knowledge of tariffs, routes, and goods classification. Their careful work keeps the supply chain of the nation moving smoothly every single day. Efficient freight movement finally lowers prices for consumers in every corner of the country.'
  },
  {
    id: 'depth-rrb-eng-05', passageNumber: 312, title: 'Preparing for Railway Examinations',
    language: 'english', difficulty: 'easy', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl', 'cpct'], category: 'Daily',
    domain: 'General Prose', syllabusTopic: 'Exam Preparation', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Railway examinations attract lakhs of aspirants because they offer secure employment and a chance to serve the nation. Success in such competition depends less on last minute effort and more on steady preparation over many months. Mathematics, reasoning, general awareness, and general science form the core of the written test, while certain posts also require a typing skill test. A wise candidate divides the syllabus into weekly targets and revises previous topics before they fade from memory. Mock tests taken under examination conditions reveal weak areas honestly and improve speed in solving questions. For typing, daily practice on varied passages builds the accuracy needed to qualify without fear. Health should not be neglected during preparation, since a tired mind learns slowly and forgets quickly. With a balanced routine, honest self assessment, and patience during difficult weeks, an ordinary aspirant can steadily rise to the level that railway selection demands. Such steady preparation finally turns a distant dream into a realistic and achievable target.'
  },
  // ---------------- RRB NTPC Hindi ----------------
  {
    id: 'depth-rrb-hin-01', passageNumber: 313, title: 'भारतीय रेल का महत्व',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl', 'state-gov'], category: 'Syllabus',
    domain: 'रेलवे', syllabusTopic: 'Indian Railways', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'भारतीय रेल देश की जीवन रेखा है। प्रतिदिन हजारों रेलगाड़ियाँ लाखों यात्रियों को गाँवों, कस्बों और महानगरों के बीच पहुँचाती हैं। किसान के लिए मंडी जाना हो, विद्यार्थी के लिए परीक्षा केंद्र पहुँचना हो अथवा त्योहार पर परिवार से मिलना हो, रेल यात्रा सबसे सस्ता और विश्वसनीय साधन है। यात्रियों के साथ साथ रेल कोयला, इस्पात, खाद्यान्न और कंटेनर भी ढोती है, जिससे उद्योग और बाजार चलते रहते हैं। पिछले वर्षों में मार्गों का विद्युतीकरण, आधुनिक डिब्बे और बेहतर सिग्नल प्रणाली से यात्रा तेज और सुरक्षित हुई है। मोबाइल से आरक्षण की सुविधा ने स्टेशन पर लंबी कतारों की आवश्यकता समाप्त कर दी है। इस विशाल व्यवस्था के पीछे स्टेशन मास्टर, लोको पायलट और लिपिकों सहित लाखों कर्मचारियों का परिश्रम है। रेल सेवा में कार्य करना आजीविका के साथ साथ यात्री जनता के प्रति उत्तरदायित्व भी है।'
  },
  {
    id: 'depth-rrb-hin-02', passageNumber: 314, title: 'रेल संचालन में सुरक्षा',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl'], category: 'Syllabus',
    domain: 'रेलवे', syllabusTopic: 'Railway Safety', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'रेल संचालन में सुरक्षा सबसे पहला कर्तव्य है, क्योंकि एक क्षण की लापरवाही सैकड़ों जीवन को संकट में डाल सकती है। सिग्नल, पॉइंट और समपार फाटक रेलगाड़ियों को समय और स्थान में सुरक्षित दूरी पर रखने के लिए बनाए गए हैं। लोको पायलट को प्रत्येक सिग्नल का पालन बिना अपवाद करना होता है और स्टेशन कर्मचारी मार्ग की पुष्टि के बाद ही गाड़ी को खंड में प्रवेश देते हैं। पटरियों, पुलों और डिब्बों का नियमित निरीक्षण दरार और घिसाव को दुर्घटना बनने से पहले पकड़ लेता है। आधुनिक तकनीक अब स्वचालित चेतावनी प्रणाली द्वारा मानवीय सतर्कता की सहायता करती है, परंतु तकनीक अनुशासन का स्थान नहीं ले सकती। जो लिपिक गाड़ी का समय गलत दर्ज करता है, वह पूरी व्यवस्था के लिए जोखिम उत्पन्न करता है। इसलिए रेल भर्ती में ज्ञान के साथ सावधानी की भी परीक्षा होती है और टंकण परीक्षा में शुद्धता को गति के समान महत्व दिया जाता है।'
  },
  {
    id: 'depth-rrb-hin-03', passageNumber: 315, title: 'सौर मंडल का परिचय',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl', 'upsssc'], category: 'Syllabus',
    domain: 'सामान्य विज्ञान', syllabusTopic: 'Astronomy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'हमारा सौर मंडल सूर्य और उसके चारों ओर गुरुत्वाकर्षण बल से घूमने वाले सभी पिंडों से मिलकर बना है। आठ ग्रह अंडाकार कक्षाओं में परिक्रमा करते हैं, सूर्य के निकट छोटे बुध से लेकर दूर स्थित ठंडे वरुण तक। पृथ्वी एकमात्र ज्ञात ग्रह है जहाँ जीवन है, क्योंकि यहाँ तरल जल, उपयुक्त वायुमंडल और सामान्य तापमान उपलब्ध है। चंद्रमा हमारा प्राकृतिक उपग्रह है, जो लगभग सत्ताईस दिनों में एक परिक्रमा पूर्ण करता है और समुद्र में ज्वार भाटा उत्पन्न करता है। क्षुद्रग्रह मुख्यतः मंगल और बृहस्पति के बीच पाए जाते हैं, जबकि धूमकेतु सूर्य के निकट आने पर चमकती पूंछ धारण कर लेते हैं। भारत सहित अनेक देशों के अंतरिक्ष अभियान चंद्रमा, मंगल और स्वयं सूर्य का अध्ययन कर रहे हैं। रेलवे और कर्मचारी चयन परीक्षाओं में सौर मंडल से प्रश्न प्रायः पूछे जाते हैं।'
  },
  {
    id: 'depth-rrb-hin-04', passageNumber: 316, title: 'माल ढुलाई और राष्ट्रीय अर्थव्यवस्था',
    language: 'hindi', difficulty: 'medium', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-cgl-dest'], category: 'Syllabus',
    domain: 'अर्थव्यवस्था', syllabusTopic: 'Transport & Trade', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'वस्तुओं का परिवहन अर्थव्यवस्था के लिए उतना ही महत्वपूर्ण है जितना यात्रियों का आवागमन। कोयला बिजली घरों तक, लौह अयस्क इस्पात कारखानों तक और खाद्यान्न दूरस्थ राज्यों तक समय पर पहुँचना चाहिए, अन्यथा स्थानीय बाजारों में मूल्य बढ़ जाते हैं। रेल भारी माल को सड़क परिवहन की तुलना में कम लागत और कम प्रदूषण के साथ ढोती है। समर्पित माल गलियारे व्यस्त मार्गों पर क्षमता बढ़ा रहे हैं। कंटेनर टर्मिनल बंदरगाहों को आंतरिक नगरों से जोड़ते हैं, जिससे निर्यातक बिना बार बार सामान उतारे जहाज तक माल भेज सकते हैं। प्रत्येक खेप के दस्तावेज तैयार होते हैं और उनका शुद्ध टंकण आवश्यक है, ताकि वैगन न खोएं और ग्राहक को सही बिल मिले। रेलवे के वाणिज्य लिपिक टंकण गति के साथ भाड़ा, मार्ग और वस्तु वर्गीकरण का ज्ञान भी रखते हैं।'
  },
  {
    id: 'depth-rrb-hin-05', passageNumber: 317, title: 'रेलवे परीक्षा की तैयारी',
    language: 'hindi', difficulty: 'easy', isPro: false, examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl', 'cpct'], category: 'Daily',
    domain: 'सामान्य गद्य', syllabusTopic: 'Exam Preparation', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'रेलवे परीक्षाओं में लाखों अभ्यर्थी भाग लेते हैं, क्योंकि इनमें सुरक्षित रोजगार और देश सेवा का अवसर मिलता है। ऐसी प्रतियोगिता में सफलता अंतिम समय के प्रयास से नहीं, बल्कि महीनों की नियमित तैयारी से मिलती है। गणित, तर्कशक्ति, सामान्य जागरूकता और सामान्य विज्ञान लिखित परीक्षा का मुख्य भाग हैं, जबकि कुछ पदों के लिए टंकण कौशल परीक्षा भी आवश्यक होती है। बुद्धिमान अभ्यर्थी पाठ्यक्रम को साप्ताहिक लक्ष्यों में बांटता है और पुराने विषयों का पुनरावलोकन समय पर करता है। परीक्षा जैसी परिस्थितियों में दिए गए अभ्यास परीक्षण कमजोर पक्षों को ईमानदारी से सामने लाते हैं। टंकण के लिए विविध गद्यांशों पर प्रतिदिन अभ्यास करने से आवश्यक शुद्धता प्राप्त होती है। तैयारी के दौरान स्वास्थ्य की उपेक्षा नहीं करनी चाहिए, क्योंकि थका हुआ मन धीरे सीखता है और शीघ्र भूलता है। संतुलित दिनचर्या और धैर्य से साधारण अभ्यर्थी भी चयन के स्तर तक पहुँच सकता है।'
  }
];
