import { Passage } from '../types';
import { splitPassageWords } from '../utils/passageLength';
import { getPassageContentLanguage } from '../utils/passageLanguage';
import { EXPANDED_PASSAGES_BATCH_1 } from './expandedPassages';
import { LONG_EXAM_PASSAGES_BATCH } from './longExamPassages';
import { CPCT_PASSAGES_BATCH, CPCT_LONG_PASSAGES } from './cpctPassages';
import { NEPAL_PASSAGES_BATCH, NEPAL_NEPALI_PASSAGES_BATCH2 } from './nepalPassages';
import { PAKISTAN_PASSAGES_BATCH } from './pakistanPassages';
import { BANGLADESH_PASSAGES_BATCH } from './bangladeshPassages';
import { USA_PASSAGES_BATCH } from './usaPassages';
import { SRI_LANKA_PASSAGES_BATCH } from './sriLankaPassages';
import { CANADA_PASSAGES_BATCH } from './canadaPassages';
import { UK_PASSAGES_BATCH } from './ukPassages';
import { AUSTRALIA_PASSAGES_BATCH } from './australiaPassages';
import { PHILIPPINES_PASSAGES_BATCH } from './philippinesPassages';
import { UAE_PASSAGES_BATCH } from './uaePassages';
import { MALAYSIA_PASSAGES_BATCH } from './malaysiaPassages';
import { SOUTH_AFRICA_PASSAGES_BATCH } from './southAfricaPassages';
import { SINGAPORE_PASSAGES_BATCH } from './singaporePassages';
import { IRELAND_PASSAGES_BATCH } from './irelandPassages';
import { NEW_ZEALAND_PASSAGES_BATCH } from './newZealandPassages';
import { SAUDI_ARABIA_PASSAGES_BATCH } from './saudiArabiaPassages';
import { GERMANY_PASSAGES_BATCH } from './germanyPassages';
import { FRANCE_PASSAGES_BATCH } from './francePassages';
import { JAPAN_PASSAGES_BATCH } from './japanPassages';
import { KOREA_PASSAGES_BATCH } from './koreaPassages';
import { INDONESIA_PASSAGES_BATCH } from './indonesiaPassages';
import { ITALY_PASSAGES_BATCH } from './italyPassages';
import { SPAIN_PASSAGES_BATCH } from './spainPassages';
import { BRAZIL_PASSAGES_BATCH } from './brazilPassages';
import { THAILAND_PASSAGES_BATCH } from './thailandPassages';
import { VIETNAM_PASSAGES_BATCH } from './vietnamPassages';
import { KENYA_PASSAGES_BATCH } from './kenyaPassages';
import { NIGERIA_PASSAGES_BATCH } from './nigeriaPassages';
import { GHANA_PASSAGES_BATCH } from './ghanaPassages';
import { EGYPT_PASSAGES_BATCH } from './egyptPassages';
import { INDIA_DEPTH_PASSAGES_BATCH } from './indiaDepthPassages';
import { INDIA_DEPTH2_PASSAGES_BATCH } from './indiaDepth2Passages';
import { INDIA_DEPTH3_PASSAGES_BATCH } from './indiaDepth3Passages';
import { GLOBAL_BATCH1_PASSAGES } from './globalBatch1Passages';
import { GLOBAL_BATCH2_PASSAGES } from './globalBatch2Passages';
import { MAJOR_EXAMS_PASSAGES } from './majorExamsPassages';

const RAW_PASSAGES_DATA: Passage[] = [
  // =========================================================================
  // --- English Passages: Free Section ---
  // =========================================================================

  {
    id: 'eng-free-01',
    passageNumber: 1,
    title: 'Welcome to Typing Wallah',
    language: 'english',
    difficulty: 'easy',
    isPro: false,
    category: 'Daily',
    domain: 'Typing Fundamentals',
    targetExams: ['patna-hc', 'cpct', 'ssc-chsl', 'ssc-cgl-dest', 'rrb-ntpc', 'delhi-police-hcm', 'high-court', 'upsssc', 'state-gov'],
    wordCount: 430,
    charCount: 2700,
    content:
      'Typing speed is not an innate talent, but a technical skill honed through consistent and structured practice. When beginners embark on touch typing, their primary focus must remain steadfastly on accuracy rather than rushing for raw velocity. Rushing leads to erratic finger movements and frequent backspacing, which permanently disrupts natural keyboard rhythm. By maintaining correct upright posture and resting all fingers squarely on the home row, muscle memory takes over naturally within a few weeks of daily practice. In government recruitment examinations across India, such as Patna High Court, SSC CHSL, MP CPCT, Railway NTPC, and High Court typist evaluations, disciplined finger movement and continuous eye focus on the master text separate qualifying candidates from those who fall short. Building dependable speed begins with mastering the eight home row anchor keys before reaching outward toward the upper and lower banks of the keyboard. Each finger carries a clearly defined zone of responsibility, ensuring minimal hand travel and preventing fatigue during fifteen-minute examination marathons. Whenever an unfamiliar or lengthy administrative word appears in the reference passage, skilled typists resist the urge to glance downward at the keycaps and instead maintain a calm, measured cadence. Errors almost always occur in clusters when a candidate panics after a single mistyped letter and attempts to recover lost seconds through hasty strokes. Professional stenographers and data entry operators treat every practice session as a real test hall simulation, sitting with relaxed shoulders, level wrists, and steady breathing from the very first character until the countdown clock reaches zero. Reviewing your mistake breakdown after each mock session reveals recurring trouble spots such as capitalization shifts, punctuation marks, double letters, and skipped short words. Dedicating even ten minutes daily to correcting those recurring patterns yields dramatic gains in net speed over a single month. Consistent practice with realistic exam-length passages also builds mental endurance, allowing candidates to sustain ninety-five percent accuracy beyond the eighth or tenth minute when concentration usually dips. Whether you are targeting twenty-seven words per minute for central data entry posts or forty words per minute for judicial assistant recruitments, patient daily drills transform touch typing into an effortless lifelong habit. Stay steady, trust your home row anchors, keep your eyes locked on the upcoming word in the passage, and let clean accuracy lift your net typing speed smoothly past every official recruitment cutoff. Over time, regular timed practice across short warm-up drills and full ten-minute or fifteen-minute mock passages turns examination day into just another calm, familiar, and confident typing session where accuracy comes first and qualifying speed follows naturally.'
  },
  {
    id: 'eng-free-02',
    passageNumber: 2,
    title: 'Micro, Small and Medium Enterprises',
    language: 'english',
    difficulty: 'medium',
    isPro: false,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'high-court', 'ssc-chsl', 'ssc-cgl-dest', 'state-gov'],
    category: 'Daily',
    domain: 'Economic Policy',
    wordCount: 430,
    charCount: 2700,
    content:
      'Small firms are the quiet engine of the Indian economy. They are known as micro, small and medium units. Most of them are tiny. A single owner, a few workers, one shed or one shop. Yet taken together they employ more people than any other part of the economy apart from farming. They make cloth, tools, toys, food, parts for cars, and a hundred other goods. They also fix things, run shops, and carry loads. In short, they touch every part of daily life in India. Over the past decade, governmental initiatives such as collateral-free credit facilitation, digital loan sanction portals, and technology upgrade subsidies have fostered unprecedented entrepreneurial momentum across tier-two and tier-three cities. In government directorates and district industries centers, clerical staff maintain systematic records of registered enterprises, subsidy disbursements, and statutory compliance certifications. Fast and accurate data entry on unified digital enterprise portals ensures that eligible entrepreneurs receive timely capital assistance without bureaucratic friction. Typing assistants who balance velocity with typographical vigilance play a vital role in institutional economic administration. As global supply chains diversify, Indian MSMEs are adopting international quality benchmarks, computer-aided design, and automated inventory systems. In public administration and commerce departments, accurate record-keeping of enterprise subsidies, GST compliance, and trade receivables enables timely release of financial assistance. Skilled typists and data associates ensure that official filings, tender documents, and industrial surveys are processed without typographical discrepancies, supporting the nationwide growth of sustainable micro-enterprises across all commercial sectors. Beyond urban industrial estates, rural artisans and cottage industries rely heavily on transparent public procurement portals that connect local workshops directly with national buyers and central ministries. When district officers upload vendor registrations, quality inspection reports, and delayed-payment arbitration orders, every invoice number and classification code must be transcribed with complete precision. Even a single transposed digit in a tax identification string or bank routing code can stall working capital for weeks and disrupt wage payments for dozens of factory workers. Consequently, public sector recruitment boards evaluate prospective clerks on extended passages drawn from economic policy, commerce, and governance reports. Candidates who practice typing full-length analytical essays develop both domain vocabulary familiarity and sustained concentration, enabling them to clear demanding forty-word-per-minute judicial and ministerial skill tests with confidence and dependable accuracy across every paragraph. Regular mock evaluation on real administrative texts also trains candidates to handle long compound terms, formal punctuation, and consistent capitalization smoothly without losing momentum during the final minutes of a competitive skill examination. Consistent timed practice ensures dependable speed and accuracy in every clerical and judicial typing examination.'
  },
  {
    id: 'eng-free-03',
    passageNumber: 3,
    title: 'Urbanisation and Smart Cities',
    language: 'english',
    difficulty: 'medium',
    isPro: false,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'cpct', 'high-court', 'state-gov'],
    category: 'Daily',
    domain: 'Urban Governance',
    wordCount: 315,
    charCount: 2050,
    content:
      'Urbanisation across Indian states represents a defining socio-economic transformation of the twenty-first century. As towns expand into burgeoning metropolises, municipal authorities are adopting smart city frameworks to manage water supply, solid waste treatment, and public transportation networks. In administrative secretariats, municipal clerks process civic grievances, building sanction clearances, and environmental compliance notices. Touch typing proficiency allows assistants to update geographic information systems and civic registries with high speed and zero typographical faults, ensuring transparent urban development. Modern integrated command and control centers monitor traffic signals, street lighting, flood sensors, and emergency dispatch units in real time across growing metropolitan corridors. Urban local bodies must simultaneously coordinate affordable housing projects, pedestrian-friendly streets, stormwater drainage upgrades, and public transit feeder routes so rapid population inflows do not overwhelm municipal services. Clerical teams working in town planning directorates prepare detailed agenda notes, land-use zoning notifications, property tax assessment rolls, and public tender notices under strict statutory deadlines. Accuracy in recording survey plot numbers, ward boundaries, and contractor payment milestones directly safeguards public funds and prevents protracted municipal litigation. Furthermore, citizen service portals allow residents to apply online for birth certificates, trade licenses, water connections, and construction permits without standing in long office queues. Behind every seamless digital citizen service stands a disciplined back-office team verifying uploaded documents and entering structured records accurately into state databases. As Indian cities invest in metro rail corridors, electric bus fleets, solar rooftops, and rainwater harvesting mandates, administrative documentation grows more technical and voluminous each year. Candidates preparing for clerical and computer operator examinations benefit greatly from practicing multi-paragraph governance passages that blend everyday vocabulary with formal civic terminology, punctuation, and hyphenated expressions commonly featured in official recruitment typing papers.'
  },
  {
    id: 'eng-pro-04',
    passageNumber: 4,
    title: 'Pollution and its Effects',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'ssc-chsl', 'ssc-cgl-dest', 'rrb-ntpc'],
    category: 'Current Affairs',
    domain: 'Environmental Science',
    wordCount: 300,
    charCount: 1950,
    content:
      'Environmental degradation and atmospheric pollution pose acute challenges to public health and economic productivity. Industrial emissions, vehicular exhaust, and agricultural crop residue burning contribute to elevated particulate matter concentrations across urban belts. Government regulatory boards enforce stringent effluent guidelines and ambient air monitoring protocols. Data entry operators at state pollution control centers compile real-time emission indices and statistical bulletins, requiring steady typing velocity and error-free execution to support ecological policy decisions. Clean air action plans across major non-attainment cities focus on road dust suppression, public transport electrification, construction site screening, and cleaner industrial fuels. Alongside air quality management, municipal wastewater treatment plants and river monitoring stations track dissolved oxygen, chemical runoff, and industrial discharge standards throughout every season. Environmental inspectors submit periodic field audit logs, laboratory sample worksheets, and show-cause notices that administrative assistants transcribe into centralized compliance registries. Whenever an industrial unit applies for renewal of consent to operate, clerical staff cross-check capacity figures, stack height readings, and hazardous waste disposal manifests before forwarding the file for technical approval. Public health departments also rely on accurate seasonal air quality bulletins to issue timely advisories for schools, senior citizens, and outdoor workers during winter inversion episodes. Transitioning toward renewable power generation, decentralized waste composting, and stricter vehicle emission norms requires coordinated action between central ministries, state boards, municipal corporations, and local communities. Practicing long-form passages on environmental governance equips typing aspirants with smooth finger transitions across complex scientific and regulatory vocabulary, strengthening both endurance and precision under timed examination conditions.'
  },
  {
    id: 'eng-pro-05',
    passageNumber: 5,
    title: 'The Green Revolution',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'ssc-chsl', 'state-gov'],
    category: 'Current Affairs',
    domain: 'Agricultural History',
    wordCount: 305,
    charCount: 1980,
    content:
      'The Green Revolution transformed India from a food-deficient nation into a self-reliant agricultural producer through the introduction of high-yielding crop varieties, expansive canal irrigation, and balanced chemical fertilizers. In agricultural directorates and district cooperative banks, clerical cadres manage fertilizer subsidy ledgers, minimum support price procurement records, and warehouse inventory manifests. Accurate transcription of crop statistics and farmer account details ensures seamless disbursement of institutional credit without administrative delays. Beginning in the late nineteen-sixties, agricultural scientists collaborated with extension officers and progressive farmers across northern and river-basin states to multiply drought-tolerant wheat and rice harvests rapidly. Modernized grain markets, rural link roads, cold-storage networks, and public distribution depots expanded alongside rising farm output so surplus harvests could reach deficit regions throughout the year. While the first wave secured national calorie self-sufficiency, contemporary agricultural policy emphasizes sustainable soil health, micro-irrigation efficiency, crop diversification, and climate-resilient pulses and oilseeds. District agriculture offices now maintain digital soil health cards, satellite crop-acreage surveys, direct benefit transfer registries, and crop insurance claim dossiers for millions of smallholders. Clerical assistants entering harvest yield estimates, moisture test readings, and procurement weight slips must maintain high accuracy because every figure influences grain storage planning and timely farmer settlements. Sustained practice with structured historical and economic passages helps aspirants build steady rhythm across long sentences, proper nouns, and administrative phrases tested in competitive clerical examinations across central and state departments.'
  },
  {
    id: 'eng-pro-06',
    passageNumber: 6,
    title: 'Artificial Intelligence and Employment',
    language: 'english',
    difficulty: 'hard',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'ssc-cgl-dest', 'cpct'],
    category: 'Current Affairs',
    domain: 'Technology & Labor',
    wordCount: 315,
    charCount: 2100,
    content:
      'The proliferation of artificial intelligence and machine learning algorithms is restructuring workforce demands across industrial sectors. While repetitive administrative tasks undergo automated processing, emerging domains require skilled oversight, analytical verification, and ethical compliance. In governmental bodies, administrative clerks handle digital transitions by indexing digitized files and maintaining database repositories with meticulous keyboard accuracy, validating machine-generated summaries against statutory regulations. Automated optical character recognition, multilingual translation engines, and smart document routing tools are accelerating routine citizen inquiries across public service portals. However, technology never replaces institutional accountability, because human officials remain legally responsible for verifying citizen eligibility, checking primary evidence, and recording reasoned administrative orders accurately. Universities, technical training institutes, and public capacity-building missions are therefore expanding short-term reskilling modules in data literacy, cybersecurity hygiene, digital workflow administration, and responsible governance. Within courts, treasuries, and recruitment boards, computer operators who pair rapid error-free typing with careful proofreading ensure that digitized archives remain trustworthy for decades. Economic historians observe that earlier waves of mechanization, electrification, and personal computing initially displaced narrow manual roles while creating far broader categories of skilled technical and clerical employment. Ensuring an inclusive transition depends on timely vocational training, equitable rural broadband access, and clear regulatory safeguards protecting worker dignity and personal data privacy. Typing passages examining contemporary technology and labor trends challenge candidates with nuanced multi-syllable words, preparing them thoroughly for high-accuracy central and state examination standards.'
  },
  {
    id: 'eng-pro-07',
    passageNumber: 7,
    title: 'Climate Change and Agriculture',
    language: 'english',
    difficulty: 'exam_level',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'ssc-cgl-dest', 'high-court'],
    category: 'Current Affairs',
    domain: 'Agrarian Climate Policy',
    wordCount: 330,
    charCount: 2110,
    content:
      'Erratic monsoon patterns, prolonged droughts, and unseasonal precipitation directly threaten agrarian stability and food security across the subcontinent. Agricultural research institutes and disaster relief directorates coordinate contingency crop advisories and drought compensation disbursements. Clerical officers in revenue departments verify landholding documentation and crop damage assessments on digital portals, where swift and error-free typing prevents disbursement discrepancies during crisis periods.'
  },
  {
    id: 'eng-pro-08',
    passageNumber: 8,
    title: 'Wildlife Conservation in India',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'high-court', 'state-gov'],
    category: 'Legal',
    domain: 'Wildlife Protection',
    wordCount: 310,
    charCount: 1960,
    content:
      'India harbors a remarkable diversity of flora and fauna protected under statutory frameworks such as the Wildlife Protection Act. National parks, biosphere reserves, and tiger conservation corridors are supervised by forest departments and anti-poaching squads. In forest divisional offices, clerical personnel process wildlife offense reports, eco-tourism permits, and compensations for human-wildlife conflict. Meticulous data entry safeguards judicial prosecutions and bolsters habitat preservation efforts.'
  },
  {
    id: 'eng-pro-09',
    passageNumber: 9,
    title: 'Water Conservation in India',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'cpct', 'upsssc'],
    category: 'Syllabus',
    domain: 'Water Resources',
    wordCount: 315,
    charCount: 2010,
    content:
      'Depleting groundwater aquifers and seasonal hydrological stress require nationwide rainwater harvesting and micro-irrigation campaigns. The Jal Jeevan Mission and watershed management schemes require systematic recording of pipeline installations, village water committee resolutions, and water quality testing reports. Accurate typists in public health engineering divisions guarantee that water supply projects are audited transparently and implemented on schedule.'
  },
  {
    id: 'eng-pro-10',
    passageNumber: 10,
    title: 'The Ganga River and its Rejuvenation',
    language: 'english',
    difficulty: 'exam_level',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'high-court', 'ssc-chsl'],
    category: 'Current Affairs',
    domain: 'River Basin Ecology',
    wordCount: 325,
    charCount: 2080,
    content:
      'The National Mission for Clean Ganga spearheads comprehensive basin-wide initiatives encompassing sewage treatment plant construction, riverfront development, and industrial zero-liquid discharge mandates. Administrative officers across riparian state jurisdictions compile technical inspection reports, contractor milestones, and river water biochemical oxygen demand indices. Typing speed coupled with typographic precision ensures uninterrupted administrative processing of environmental compliance files.'
  },
  {
    id: 'eng-pro-11',
    passageNumber: 11,
    title: 'Quantum Computing - The Technology That Will Rewrite the Rules',
    language: 'english',
    difficulty: 'hard',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'ssc-cgl-dest'],
    category: 'Current Affairs',
    domain: 'Frontier Computing',
    wordCount: 340,
    charCount: 2190,
    content:
      'Quantum computing harnesses the fundamental quantum mechanics principles of superposition and entanglement to execute complex calculations exponentially faster than classical supercomputers. National quantum missions invest heavily in cryptographic security, quantum key distribution, and materials synthesis. In scientific ministries, documentation assistants transcribe research proposals, hardware patent filings, and technical grant allocations with exact mathematical and technical nomenclature.'
  },
  {
    id: 'eng-pro-12',
    passageNumber: 12,
    title: 'The Panchayati Raj System',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'cpct', 'bssc-bihar'],
    category: 'Legal',
    domain: 'Decentralized Governance',
    wordCount: 310,
    charCount: 1980,
    content:
      'The Seventy-third Constitutional Amendment Act constitutionally entrenched the three-tier Panchayati Raj institutions, devolving fiscal and administrative powers to rural local bodies. Gram panchayats execute rural sanitation, village road maintenance, and social audit proceedings. Panchayat secretaries and computer assistants document development resolutions, beneficiary rosters, and muster rolls, where strict typing accuracy maintains public accountability and prevents financial irregularities.'
  },
  {
    id: 'eng-pro-13',
    passageNumber: 13,
    title: 'Gender Equality and Women Empowerment',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'high-court', 'ssc-chsl'],
    category: 'Legal',
    domain: 'Social Justice',
    wordCount: 315,
    charCount: 2020,
    content:
      'Fostering gender parity and expanding socio-economic opportunities for women is central to holistic national development. Statutory frameworks guarantee equal remuneration, maternity benefits, and protection against discrimination in workplaces and public spaces. In women and child development directorates, clerical officers record self-help group revolving fund sanctions, skill training cohorts, and grievance redressal dockets with absolute accuracy and diligence.'
  },
  {
    id: 'eng-pro-14',
    passageNumber: 14,
    title: 'The Industrial Revolution - How Steam Power Changed Everything',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'rrb-ntpc', 'ssc-chsl'],
    category: 'Syllabus',
    domain: 'Industrial History',
    wordCount: 310,
    charCount: 1990,
    content:
      'The advent of the steam engine and mechanized manufacturing during the Industrial Revolution catalyzed unprecedented transitions in global commerce, labor distribution, and urban expansion. Factories replaced artisanal cottage industries, establishing standardized labor laws, trade union movements, and corporate auditing. Historical records and economic archives require accurate transcription to preserve institutional memory and examine developmental trajectories.'
  },
  {
    id: 'eng-pro-15',
    passageNumber: 15,
    title: 'Sports and Nation Building',
    language: 'english',
    difficulty: 'easy',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'delhi-police-hcm', 'cpct'],
    category: 'Daily',
    domain: 'Sports & Youth Affairs',
    wordCount: 290,
    charCount: 1840,
    content:
      'Athletic participation cultivates physical resilience, teamwork, and national pride across communities. Initiatives like Khelo India identify grassroots athletic talent and provide specialized coaching infrastructure. In sports authority directorates, administrative staff manage talent rosters, scholarship disbursements, and stadium booking schedules with prompt and accurate computer typing, enabling budding athletes to receive timely support.'
  },
  {
    id: 'eng-pro-16',
    passageNumber: 16,
    title: "Make in India - Building the World's Next Manufacturing Hub",
    language: 'english',
    difficulty: 'hard',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'ssc-cgl-dest', 'state-gov'],
    category: 'Current Affairs',
    domain: 'Manufacturing Policy',
    wordCount: 330,
    charCount: 2150,
    content:
      'The Make in India flagship initiative seeks to transform India into an international manufacturing and design destination across key sectors such as electronics, pharmaceuticals, aerospace, and renewable energy. Production-linked incentives and single-window industrial approvals expedite investment inflows. Clerical assistants in commerce ministries verify customs tariff codes, industrial licenses, and import-export code filings with rigorous typographic accuracy.'
  },
  {
    id: 'eng-pro-17',
    passageNumber: 17,
    title: 'Education and the Right to Learn',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'bssc-bihar', 'upsssc'],
    category: 'Daily',
    domain: 'Educational Policy',
    wordCount: 300,
    charCount: 1910,
    content:
      'The Right to Education Act guarantees free and compulsory elementary education to every child across the nation. Digital educational initiatives provide open-source textbooks and virtual laboratories to remote rural schools. In district education offices, data operators transcribe student enrollment census figures, mid-day meal supplies, and scholarship distributions on centralized education portals with continuous keyboard precision.'
  },
  {
    id: 'eng-pro-18',
    passageNumber: 18,
    title: 'Biodiversity of Western Ghats',
    language: 'english',
    difficulty: 'exam_level',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'high-court'],
    category: 'Syllabus',
    domain: 'Ecology & Biodiversity',
    wordCount: 320,
    charCount: 2070,
    content:
      'The Western Ghats mountain range is acknowledged globally as one of the eight hottest biodiversity hotspots, harboring thousands of endemic flowering plants, amphibians, birds, and mammals. Ecologically sensitive zones are protected from commercial deforestation and unregulated stone quarrying. Forest clerical staff compile environmental impact records and judicial compliance affidavits with precise scientific terminology and geographic coordinates.'
  },
  {
    id: 'eng-pro-19',
    passageNumber: 19,
    title: 'Tribal Communities and their Rights',
    language: 'english',
    difficulty: 'medium',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'high-court', 'state-gov'],
    category: 'Legal',
    domain: 'Tribal Rights',
    wordCount: 310,
    charCount: 1970,
    content:
      'The Forest Rights Act recognizes customary tenure and forest dwelling rights of scheduled tribes and traditional forest dwellers. District level committees scrutinize community forest rights claims and individual land pattas. Typists and record clerks in tribal welfare departments index genealogical records, gram sabha resolutions, and boundary survey sheets with strict error checking to safeguard ancestral entitlements.'
  },
  {
    id: 'eng-pro-20',
    passageNumber: 20,
    title: 'Artificial Intelligence - The Technology Reshaping Everything',
    language: 'english',
    difficulty: 'hard',
    isPro: true,
    examId: 'patna-hc',
    targetExams: ['patna-hc', 'ssc-cgl-dest', 'high-court'],
    category: 'Current Affairs',
    domain: 'Artificial Intelligence',
    wordCount: 335,
    charCount: 2160,
    content:
      'Artificial intelligence systems are rapidly reshaping public health diagnostics, agricultural yield forecasting, and legal research across the world. Governments are formulating comprehensive ethical guidelines to safeguard individual data privacy, prevent algorithmic bias, and ensure transparency. In governmental institutions and judicial registries, clerical personnel interface with AI assisted search engines and transcription tools, requiring disciplined typing proficiency and thorough verification of digital records.'
  },

  // =========================================================================
  // --- Hindi Passages: Free Section ---
  // =========================================================================

  {
    id: 'hin-free-01',
    passageNumber: 11,
    title: 'कंप्यूटर और टंकण कला का प्रारंभिक परिचय',
    language: 'hindi',
    difficulty: 'easy',
    isPro: false,
    category: 'प्रारंभिक अभ्यास',
    domain: 'Typing Fundamentals',
    targetExams: ['cpct', 'ssc-chsl', 'ssc-cgl-dest', 'rrb-ntpc', 'delhi-police-hcm', 'high-court', 'upsssc', 'state-gov'],
    wordCount: 320,
    charCount: 1950,
    content:
      'कंप्यूटर कीबोर्ड पर उंगलियों को आधार पंक्ति पर व्यवस्थित रखना ही कुशल टंकण का सबसे महत्वपूर्ण नियम है। प्रारंभिक अभ्यास के समय गति बढ़ाने के स्थान पर सही कुंजी दबाने और सटीक वर्तनी लिखने पर पूरा ध्यान केंद्रित करना चाहिए। जब उंगलियां प्रत्येक अक्षर और मात्रा की स्थिति से भली-भांति परिचित हो जाती हैं, तो टंकण की गति स्वाभाविक रूप से बढ़ने लगती है। प्रतिदिन निर्धारित समय पर आधे घंटे का नियमित अभ्यास सरकारी प्रतियोगी परीक्षाओं में सफलता प्राप्त करने का सबसे सरल और प्रमाणित मार्ग है। सीपीसीटी और एसएससी जैसी परीक्षाओं में शुद्धता ही अंतिम चयन का आधार बनती है। हिंदी टंकण सीखते समय अभ्यर्थियों को सबसे पहले यह तय करना चाहिए कि वे मंगल यूनिकोड के अंतर्गत रेमिंगटन गेल अथवा इनस्क्रिप्ट में से किस कीबोर्ड लेआउट का अभ्यास करेंगे। किसी एक मानक लेआउट का चयन करने के बाद लगातार उसी पर अभ्यास करने से उंगलियों की स्मृति सुदृढ़ होती है और परीक्षा कक्ष में किसी प्रकार का भ्रम नहीं रहता। टाइपिंग करते समय कीबोर्ड की ओर बार-बार देखने की आदत गति को धीमा कर देती है तथा अशुद्धियों की संख्या बढ़ा देती है। इसलिए दृष्टि सदैव स्क्रीन पर प्रदर्शित मूल गद्यांश के आगामी शब्द पर स्थिर रहनी चाहिए। हिंदी भाषा में छोटी इ की मात्रा, अनुस्वार, चंद्रबिंदु, रेफ और हलंत से बनने वाले संयुक्त व्यंजनों का विशेष अभ्यास करना अत्यंत लाभकारी होता है। यदि किसी कठिन शब्द को लिखते समय त्रुटि हो जाए तो घबराने के बजाय शांत चित्त से सही लय बनाए रखना चाहिए, क्योंकि जल्दबाजी में लगातार कई शब्द गलत हो जाते हैं। कुर्सी पर सीधे बैठने, कंधों को शिथिल रखने तथा कलाइयों को हल्का उठाकर टंकण करने से पंद्रह मिनट की लंबी परीक्षा में भी थकान नहीं होती। प्रत्येक अभ्यास सत्र के बाद अपनी त्रुटियों का विश्लेषण करने और कठिन शब्दों को पुनः लिखने से शुद्धता प्रतिशत शीघ्र ही पचानवे प्रतिशत से ऊपर पहुंच जाता है। अनुशासन, धैर्य और प्रतिदिन समयबद्ध अभ्यास के बल पर कोई भी अभ्यर्थी केंद्र एवं राज्य सरकार की प्रत्येक हिंदी टंकण परीक्षा में उत्कृष्ट गति के साथ सफलता प्राप्त कर सकता है।'
  },
  {
    id: 'hin-free-02',
    passageNumber: 12,
    title: 'मध्य प्रदेश में सुशासन एवं डिजिटल नवाचार (CPCT विशेष)',
    language: 'hindi',
    difficulty: 'exam_level',
    isPro: false,
    examId: 'cpct',
    targetExams: ['cpct', 'state-gov'],
    category: 'MP प्रशासन',
    domain: 'MP Governance',
    wordCount: 315,
    charCount: 1950,
    content:
      'मध्य प्रदेश शासन द्वारा नागरिक सेवाओं को पारदर्शी और सुगम बनाने के उद्देश्य से निरंतर नवीन सूचना प्रौद्योगिकी नवाचार अपनाए जा रहे हैं। लोक सेवा गारंटी अधिनियम के प्रभावी क्रियान्वयन से निश्चित समय सीमा में जाति प्रमाण पत्र, आय प्रमाण पत्र, अधिवास प्रमाण पत्र और नामांतरण प्रतिलिपियां ऑनलाइन पोर्टल के माध्यम से जन सामान्य को उपलब्ध कराई जा रही हैं। जिला एवं तहसील स्तर पर स्थापित ई-गवर्नेंस केंद्रों में कार्यरत कंप्यूटर सहायकों द्वारा प्रतिदिन सैकड़ों आवेदनों का सत्यापन एवं त्वरित निस्तारण किया जाता है। सीपीसीटी परीक्षा में हिंदी टंकण की गति और शुद्धता दोनों का समान रूप से विशेष महत्व है। कंप्यूटर ऑपरेटर एवं सहायक ग्रेड तीन के पद पर चयनित अभ्यर्थियों से यह अपेक्षा की जाती है कि वे निर्धारित गतिसीमा के साथ बिना किसी त्रुटि के शासकीय पत्राचार, नस्तियों का संधारण और विभागीय ज्ञापनों का संपादन संपन्न करें। राज्य के दूरस्थ ग्रामीण अंचलों में भी डिजिटल अभिलेखों के प्रसार से नागरिकों को कार्यालयों के अनावश्यक चक्कर लगाने से मुक्ति मिली है। राजस्व अभिलेखों का डिजिटलीकरण होने से कृषक अब अपने घर बैठे खसरा, खतौनी और भूमि मानचित्र की प्रमाणित प्रतियां प्राप्त कर सकते हैं। मुख्यमंत्री जनसेवा अभियान तथा सीएम हेल्पलाइन पोर्टल के माध्यम से प्राप्त शिकायतों की नियमित समीक्षा जिला कलेक्टर एवं विभागीय अधिकारियों द्वारा की जाती है। इन पोर्टलों पर समयबद्ध प्रतिवेदन अपलोड करने, लाभार्थियों के विवरण दर्ज करने और शासकीय स्वीकृति आदेश तैयार करने में प्रशिक्षित हिंदी टंककों की भूमिका अत्यंत निर्णायक होती है। मंगल यूनिकोड में रेमिंगटन गेल तथा इनस्क्रिप्ट दोनों ही मानक लेआउट पर दक्षता रखने वाले अभ्यर्थी पंद्रह मिनट की सीपीसीटी हिंदी परीक्षा में बीस शब्द प्रति मिनट की न्यूनतम अर्हता को सहजता से पार कर उच्च ग्रेड अर्जित करते हैं। नियमित समयबद्ध अभ्यास, शुद्ध वर्तनी और स्थिर एकाग्रता ही राज्य प्रशासन की तकनीकी परीक्षाओं में सफलता का सबसे विश्वसनीय आधार है।'
  },
  {
    id: 'hin-free-03',
    passageNumber: 13,
    title: 'भारतीय अर्थव्यवस्था एवं ग्रामीण विकास की दिशा',
    language: 'hindi',
    difficulty: 'exam_level',
    isPro: false,
    examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'ssc-cgl-dest', 'state-gov'],
    category: 'राष्ट्रीय अर्थव्यवस्था',
    domain: 'Economic Policy',
    wordCount: 310,
    charCount: 1920,
    content:
      'भारतीय अर्थव्यवस्था की वास्तविक शक्ति हमारे ग्रामीण अंचलों और वहां कार्यरत परिश्रमी कृषकों में निहित है। कृषि क्षेत्र के सर्वांगीण विकास के लिए आधुनिक सिंचाई सुविधाएं, फसल बीमा योजनाएं तथा उन्नत गुणवत्ता के प्रमाणित बीजों का समय पर वितरण अत्यंत आवश्यक है। केंद्र एवं राज्य सरकार के विभिन्न मंत्रालयों में ग्रामीण योजनाओं से संबंधित आर्थिक आंकड़ों का संकलन और प्रविष्टि कंप्यूटर प्रणालियों पर की जाती है। यदि टंकण के दौरान किसी आंकड़े, खाता संख्या अथवा लाभार्थी के नाम में अशुद्धि रह जाती है तो पात्र व्यक्ति को शासकीय सहायता प्राप्त होने में अनावश्यक विलंब हो सकता है। कर्मचारी चयन आयोग द्वारा आयोजित टंकण परीक्षा में गति के साथ-साथ शुद्धता का कठोरता से मूल्यांकन किया जाता है। ग्रामीण बुनियादी ढांचे के विस्तार के अंतर्गत पक्की सड़कों, भंडारण गोदामों, शीतगृहों और डिजिटल कृषि मंडियों की स्थापना से किसानों को अपनी उपज का उचित मूल्य प्राप्त हो रहा है। स्वयं सहायता समूहों के माध्यम से ग्रामीण महिलाएं हस्तशिल्प, खाद्य प्रसंस्करण और लघु उद्यमों में आत्मनिर्भर बन रही हैं। सहकारी समितियों एवं ग्रामीण बैंकों द्वारा किसान क्रेडिट कार्ड और प्रत्यक्ष लाभ अंतरण के जरिए पारदर्शी वित्तीय सेवाएं उपलब्ध कराई जाती हैं। इन सभी योजनाओं के सफल संचालन के लिए जिला एवं विकासखंड कार्यालयों में अभिलेखों का सटीक अंकन, बजट व्यय का मिलान और प्रगति रिपोर्ट तैयार करना अनिवार्य होता है। जो अभ्यर्थी प्रतिदिन दस से पंद्रह मिनट तक लंबे आर्थिक और प्रशासनिक गद्यांशों का अभ्यास करते हैं, वे संयुक्त व्यंजनों और औपचारिक शब्दावली को बिना रुकावट टंकित करने की क्षमता विकसित कर लेते हैं। उच्च शुद्धता के साथ तीस शब्द प्रति मिनट की गति बनाए रखना किसी भी राष्ट्रीय लिपिकीय परीक्षा में अंतिम चयन सुनिश्चित करने के लिए निर्णायक सिद्ध होता है।'
  },
  {
    id: 'hin-free-04',
    passageNumber: 14,
    title: 'उत्तर प्रदेश में जनहितकारी योजनाएं एवं प्रशासनिक दक्षता',
    language: 'hindi',
    difficulty: 'medium',
    isPro: false,
    examId: 'upsssc',
    targetExams: ['upsssc', 'state-gov'],
    category: 'UP प्रशासन',
    domain: 'State Administration',
    wordCount: 305,
    charCount: 1900,
    content:
      'उत्तर प्रदेश अधीनस्थ सेवा चयन आयोग द्वारा कनिष्ठ सहायक तथा आशुलिपिक के पदों पर योग्य कर्मचारियों का चयन किया जाता है। इन चयनित कार्मिकों को प्रदेश के विभिन्न प्रशासनिक विभागों में पत्रावलियों के व्यवस्थित संधारण, पत्राचार का मसौदा तैयार करने और शासकीय आदेशों को टंकित करने का महत्वपूर्ण दायित्व सौंपा जाता है। आयोग द्वारा आयोजित टंकण दक्षता परीक्षा में अभ्यर्थी को गति के साथ-साथ वर्तनी की शुद्धता पर विशेष ध्यान देना होता है। मंगल फॉन्ट पर इनस्क्रिप्ट अथवा रेमिंगटन गेल कीबोर्ड लेआउट का समुचित अभ्यास करने वाले अभ्यर्थी सरलतापूर्वक पच्चीस शब्द प्रति मिनट की न्यूनतम अर्हक गति प्राप्त कर लेते हैं। नियमित अभ्यास और आत्मविश्वास ही इस परीक्षा में सफलता की कुंजी है। प्रदेश के विभिन्न जनपदों में संचालित जनसुनवाई पोर्टल, छात्रवृत्ति वितरण प्रणाली, सामाजिक सुरक्षा पेंशन तथा खाद्य आपूर्ति व्यवस्था का प्रभावी प्रबंधन प्रशिक्षित लिपिकीय संवर्ग पर निर्भर करता है। तहसील और विकास भवन के कार्यालयों में प्रतिदिन सैकड़ों आवेदन पत्र, जांच आख्याएं, निविदा प्रपत्र और विभागीय परिपत्र कंप्यूटर पर तैयार किए जाते हैं। यदि किसी आदेश अथवा अधिसूचना में मात्रा की अशुद्धि या शब्द का लोप हो जाए तो उसका प्रशासनिक अर्थ परिवर्तित हो सकता है। इसलिए उत्तर प्रदेश की प्रतियोगी परीक्षाओं में अंग्रेजी और हिंदी दोनों भाषाओं की टंकण दक्षता अनिवार्य की गई है। पांच मिनट के सीमित परीक्षण काल में प्रथम सेकंड से ही स्थिर गति और संयमित एकाग्रता बनाए रखना आवश्यक होता है। अभ्यर्थियों को प्रतिदिन आधिकारिक प्रशासनिक शब्दों, संधि-युक्त पदों तथा विराम चिह्नों का अभ्यास करना चाहिए ताकि परीक्षा के दिन किसी भी कठिन अनुच्छेद पर उनकी लय भंग न हो और वे दोनों भाषाओं में सहजता से उत्तीर्ण हो सकें।'
  },
  {
    id: 'hin-free-05',
    passageNumber: 15,
    title: 'भारतीय रेल परिचालन एवं यात्री सुरक्षा प्रणाली',
    language: 'hindi',
    difficulty: 'medium',
    isPro: false,
    examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'state-gov'],
    category: 'रेलवे परिचालन',
    domain: 'Railway Logistics',
    wordCount: 315,
    charCount: 1960,
    content:
      'भारतीय रेल देश की जीवन रेखा है जो प्रतिदिन लाखों यात्रियों और भारी मालवाहक गाड़ियों को उनके गंतव्य तक पहुंचाती है। रेलवे बोर्ड द्वारा स्वचालित ब्लॉक सिग्नल प्रणाली, कवच सुरक्षा तकनीक और इलेक्ट्रॉनिक इंटरलॉकिंग का तीव्र गति से विस्तार किया जा रहा है। मंडल रेल प्रबंधक कार्यालय में वरिष्ठ लिपिकों द्वारा मालभाड़ा आवंटन, डिब्बों की उपलब्धता तथा रेल पटरियों के अनुरक्षण का विवरण कंप्यूटर पर दर्ज किया जाता है। टंकण में छोटी सी भी चूक परिचालन समय सारणी को प्रभावित कर सकती है। रेलवे भर्ती बोर्ड की टंकण दक्षता परीक्षा में सफल होने के लिए अभ्यर्थियों को निर्धारित समय में बिना किसी घबराहट के शुद्ध टंकण करना चाहिए। देश के विभिन्न रेल मंडलों में वंदे भारत और आधुनिक विद्युतीकृत रेलगाड़ियों के संचालन से यात्रा समय में उल्लेखनीय कमी आई है तथा ऊर्जा दक्षता में वृद्धि हुई है। प्रमुख रेलवे स्टेशनों के पुनर्विकास के अंतर्गत डिजिटल सूचना पट्ट, स्वचालित टिकट वेंडिंग मशीन, स्वच्छ प्रतीक्षालय और दिव्यांगजन अनुकूल सुविधाएं विकसित की जा रही हैं। रेलवे सुरक्षा बल तथा परिचालन नियंत्रण कक्ष चौबीसों घंटे रेल यातायात की निगरानी करते हैं ताकि प्रत्येक यात्रा सुरक्षित और समयबद्ध बनी रहे। लेखा एवं कार्मिक विभागों में कार्यरत कनिष्ठ और वरिष्ठ लिपिक वेतन पत्रक, अवकाश अभिलेख, निविदा अभिलेखीकरण तथा यात्री आरक्षण संबंधी प्रतिवेदनों को अत्यंत सावधानीपूर्वक संधारित करते हैं। आरआरबी एनटीपीसी की दस मिनट की हिंदी टंकण परीक्षा में अभ्यर्थी को मंगल यूनिकोड पर कम से कम पच्चीस शब्द प्रति मिनट की शुद्ध गति अर्जित करनी होती है और पांच प्रतिशत से अधिक अशुद्धियों पर दस गुना दंड का प्रावधान लागू होता है। इसलिए तीन सौ से अधिक शब्दों वाले लंबे रेलवे गद्यांशों का नियमित अभ्यास करने से उंगलियों की गति, शुद्धता और आत्मविश्वास तीनों में निरंतर सुधार होता है तथा अंतिम मेरिट सूची में चयन की संभावना प्रबल बनती है। अनुशासित दैनिक अभ्यास और शांत एकाग्रता के साथ प्रत्येक अभ्यर्थी भारतीय रेलवे की इस महत्वपूर्ण कौशल परीक्षा को उत्कृष्ट शुद्धता और निर्धारित गति से आसानी से उत्तीर्ण कर सकता है।'
  },

  // =========================================================================
  // --- Hindi Passages: PRO Section ---
  // =========================================================================

  {
    id: 'hin-pro-01',
    passageNumber: 16,
    title: 'न्यायिक प्रक्रिया एवं विधिक शब्दावली अभ्यास',
    language: 'hindi',
    difficulty: 'hard',
    isPro: true,
    examId: 'high-court',
    targetExams: ['high-court'],
    category: 'विधिक शब्दावली',
    domain: 'Legal Case Study',
    wordCount: 270,
    charCount: 1740,
    content:
      'माननीय उच्च न्यायालय के समक्ष प्रस्तुत विशेष अपील में वादी के विद्वान अधिवक्ता द्वारा यह तर्क प्रस्तुत किया गया कि अधीनस्थ विचारण न्यायालय ने उपलब्ध साक्ष्यों का समुचित विधि अनुसार मूल्यांकन नहीं किया। प्रतिवादी पक्ष ने शपथ पत्र दाखिल कर वादी के आरोपों का खंडन करते हुए पूर्व पारित स्थगन आदेश को निरस्त करने की विनम्र प्रार्थना की। न्यायालयीन निर्णयों, आज्ञप्तियों एवं अंतरिम आदेशों को लिपिबद्ध करते समय पूर्णविराम, अल्पविराम, उद्धरण चिह्नों तथा विधिक पारिभाषिक शब्दों की शुद्ध वर्तनी का पालन अत्यंत अनिवार्य होता है। उच्च न्यायालय एवं सत्र न्यायालयों में कार्यरत आशुलिपिकों और टंककों को अपने शासकीय कार्य में पूर्ण निष्पक्षता, सतर्कता और गोपनीयता बनाए रखनी चाहिए।'
  },
  {
    id: 'hin-pro-02',
    passageNumber: 17,
    title: 'आपराधिक विचारण एवं साक्ष्य विधि का मूल्यांकन',
    language: 'hindi',
    difficulty: 'hard',
    isPro: true,
    examId: 'high-court',
    targetExams: ['high-court'],
    category: 'विधिक शब्दावली',
    domain: 'Legal Case Study',
    wordCount: 260,
    charCount: 1670,
    content:
      'भारतीय साक्ष्य अधिनियम के अंतर्गत दस्तावेजी और मौखिक साक्ष्यों की ग्राह्यता का निर्धारण विचारण न्यायाधीश द्वारा विधि के स्थापित सिद्धांतों के आलोक में किया जाता है। अभियोजन पक्ष को अपना मामला युक्तियुक्त संदेह से परे साबित करना होता है। न्यायालयीन लिपिक द्वारा गवाहों के बयानों को टंकित करते समय किसी भी शब्द का गलत प्रतिस्थापन मुकदमे के परिणाम को प्रभावित कर सकता है। उच्च न्यायालय की टंकण परीक्षा में विधिक परिपत्रों, दंड प्रक्रिया संहिता की धाराओं और जटिल संयुक्त व्यंजनों का विशेष परीक्षण होता है। अतः शुद्ध वर्तनी और उचित विराम चिह्नों का सतर्कतापूर्वक प्रयोग करना आवश्यक है।'
  },
  {
    id: 'hin-pro-03',
    passageNumber: 18,
    title: 'मध्य प्रदेश पंचायती राज एवं जनकल्याणकारी योजनाएं',
    language: 'hindi',
    difficulty: 'exam_level',
    isPro: true,
    examId: 'cpct',
    targetExams: ['cpct', 'state-gov'],
    category: 'MP प्रशासन',
    domain: 'MP Governance',
    wordCount: 258,
    charCount: 1640,
    content:
      'मध्य प्रदेश में त्रिस्तरीय पंचायती राज व्यवस्था के अंतर्गत ग्राम पंचायतों को ग्रामीण विकास कार्यों के संपादन हेतु व्यापक अधिकार प्रदान किए गए हैं। प्रधानमंत्री आवास योजना, मुख्यमंत्री लाड़ली बहना योजना तथा ग्रामीण पेयजल मिशन से जुड़े अभिलेखों का संधारण ग्राम एवं जनपद स्तर पर कंप्यूटर सहायकों द्वारा किया जाता है। कोषालय नियमों के अनुसार प्रत्येक हितग्राही के आधार एवं बैंक खाते का शुद्ध अंकन किया जाना अनिवार्य होता है। लिपिकीय वर्ग के कार्मिकों को शासकीय नस्तियों पर टिप्पण लिखते समय वर्तनी की शुद्धता और मानक प्रशासनिक शब्दावली का विशेष ध्यान रखना चाहिए। सीपीसीटी परीक्षा उत्तीर्ण करने के उपरांत राज्य शासन के विभिन्न विभागों में सीधी भर्ती के अवसर प्राप्त होते हैं।'
  },
  {
    id: 'hin-pro-04',
    passageNumber: 19,
    title: 'पर्यावरण संरक्षण एवं जलवायु अनुकूल कृषि नीतियां',
    language: 'hindi',
    difficulty: 'hard',
    isPro: true,
    examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'ssc-cgl-dest', 'state-gov'],
    category: 'पर्यावरण नीति',
    domain: 'Environmental Governance',
    wordCount: 268,
    charCount: 1710,
    content:
      'वैश्विक स्तर पर हो रहे जलवायु परिवर्तनों के प्रतिकूल प्रभावों से निपटने के लिए सतत विकास और हरित ऊर्जा का विस्तार समय की सर्वोच्च मांग है। वनों का अंधाधुंध कटान, औद्योगिकीकरण से उत्पन्न अपशिष्ट और रासायनिक उर्वरकों के अत्यधिक प्रयोग ने जैव विविधता को गंभीर संकट में डाल दिया है। सरकारी कार्यालयों में पर्यावरण प्रभाव आकलन रिपोर्ट तथा वन संरक्षण योजनाओं का रिकॉर्ड संधारित करने वाले कंप्यूटर ऑपरेटरों को वैज्ञानिक और वानस्पतिक शब्दावली का शुद्ध अंकन करना होता है। मंगल इनस्क्रिप्ट और रेमिंगटन गेल कीबोर्ड पर जटिल शब्दों का अभ्यास करने से अभ्यर्थियों की टंकण क्षमता में उल्लेखनीय निपुणता आती है।'
  },

  // =========================================================================
  // --- Syllabus & PYQ-Topic Passages (English & Hindi — Free Revision) ---
  // =========================================================================

  {
    id: 'syl-cpct-eng-01',
    passageNumber: 21,
    title: 'Computer Fundamentals: CPU, Memory Hierarchy & I/O Devices',
    language: 'english',
    difficulty: 'easy',
    isPro: false,
    examId: 'cpct',
    targetExams: ['cpct', 'ssc-chsl', 'ssc-cgl-dest', 'delhi-police-hcm', 'dsssb'],
    category: 'Syllabus',
    domain: 'Computer Proficiency',
    syllabusTopic: 'Computer Fundamentals & Hardware',
    isSyllabusPassage: true,
    wordCount: 285,
    charCount: 1850,
    content:
      'Every modern digital computer operates on the classic input, processing, storage, and output cycle proposed in the Von Neumann architecture. The Central Processing Unit serves as the brain of the system and consists of three primary components: the Arithmetic Logic Unit, the Control Unit, and high-speed internal registers. The Arithmetic Logic Unit executes mathematical additions, subtractions, and logical comparisons, while the Control Unit decodes program instructions and directs electronic signals across system buses. Memory in a computer follows a clear hierarchy balanced between speed, storage capacity, and cost. Processor registers sit at the very top, followed closely by Level One, Level Two, and Level Three cache memory built from static random access memory. Main memory, commonly called dynamic RAM, holds active applications and operating system routines temporarily while electrical power remains supplied. Because RAM is volatile, computers depend on non-volatile secondary storage such as solid-state drives, magnetic hard disks, and optical media to retain files permanently. Read-Only Memory stores essential firmware like the Basic Input Output System or Unified Extensible Firmware Interface that initializes hardware during startup. Input devices including keyboards, optical mice, barcode readers, magnetic ink character recognition scanners, and biometric sensors translate physical human actions into binary digits. Output peripherals such as liquid crystal monitors, laser printers, plotters, and audio speakers convert processed binary data back into readable documents or visuals. Understanding bus width, clock speed measured in gigahertz, and storage units from kilobytes to petabytes forms a core pillar of the MP CPCT syllabus and helps clerical candidates type technical specifications with confidence and steady accuracy.'
  },
  {
    id: 'syl-cpct-eng-02',
    passageNumber: 22,
    title: 'Operating Systems, MS Office Productivity & Essential Shortcuts',
    language: 'english',
    difficulty: 'medium',
    isPro: false,
    examId: 'cpct',
    targetExams: ['cpct', 'ssc-chsl', 'delhi-police-hcm', 'dsssb', 'autonomous-inst'],
    category: 'Syllabus',
    domain: 'Office Productivity',
    syllabusTopic: 'OS & MS Office Suites',
    isSyllabusPassage: true,
    wordCount: 295,
    charCount: 1940,
    content:
      'An operating system acts as the indispensable software intermediary between computer hardware and end-user applications. Its kernel manages processor scheduling, virtual memory allocation, hierarchical file directories, and peripheral device drivers so multiple programs can run smoothly without colliding in memory. Multitasking operating systems divide processor cycles into rapid time slices, while spooling queues print jobs neatly in background storage so office workers can continue drafting documents uninterrupted. In Indian government offices, daily clerical productivity revolves around word processors, electronic spreadsheets, and slide presentation suites. Word processing tools allow assistants to apply consistent heading styles, configure page margins, insert automated page numbers, generate mail-merge letters for thousands of beneficiaries, and track editorial revisions cleanly. Keyboard shortcuts dramatically reduce repetitive mouse travel: pressing Control with C copies text, Control with V pastes content, Control with Z undoes recent edits, Control with H opens Find and Replace, and Control with Shift plus L toggles bulleted lists. Electronic spreadsheets extend clerical capability further through structured cell references, absolute dollar anchors, conditional formatting, pivot tables, and built-in formulas like SUM, AVERAGE, COUNT, VLOOKUP, and IF statements. Maintaining clean data validation rules inside worksheets prevents invalid dates, duplicate registration identifiers, and calculation drift during district budget audits. Presentation applications organize quarterly project reviews with master slides, vector charts, and concise speaker notes. Mastering these core operating system mechanisms and office software workflows prepares candidates simultaneously for computer proficiency objective papers, skill efficiency tests, and rapid clerical typing benchmarks.'
  },
  {
    id: 'syl-cpct-eng-03',
    passageNumber: 23,
    title: 'Computer Networks, OSI Layers, TCP/IP & Cybersecurity Hygiene',
    language: 'english',
    difficulty: 'hard',
    isPro: false,
    examId: 'cpct',
    targetExams: ['cpct', 'ssc-cgl-dest', 'delhi-police-hcm', 'autonomous-inst'],
    category: 'Syllabus',
    domain: 'Networking & Security',
    syllabusTopic: 'Networking & Cybersecurity',
    isSyllabusPassage: true,
    wordCount: 300,
    charCount: 2040,
    content:
      'Computer networks link autonomous computing nodes across local offices, metropolitan campuses, and global fiber-optic backbones to enable reliable information exchange. The seven-layer Open Systems Interconnection reference model standardizes communication into Physical, Data Link, Network, Transport, Session, Presentation, and Application layers. Switches forward Ethernet frames inside local area networks using burned-in Media Access Control addresses at Layer Two, whereas routers inspect logical Internet Protocol packets at Layer Three to determine optimal cross-network paths. In practical internet operations, the four-layer TCP/IP suite governs data delivery: Transmission Control Protocol guarantees ordered, error-checked byte streams through three-way handshakes, while User Datagram Protocol offers lightweight low-latency transmission for voice streams and domain name lookups. Application protocols such as HTTPS, SMTP, IMAP, and SFTP secure web browsing, electronic mail transfer, and encrypted file synchronization across government portals. Because public networks constantly face automated intrusion attempts, institutional cybersecurity relies on defense-in-depth safeguards. Network firewalls filter unauthorized ports, cryptographic Transport Layer Security certificates authenticate legitimate web servers, and multi-factor authentication blocks credential stuffing even when passwords leak. Clerical personnel must recognize phishing emails, spoofed sender domains, malicious macro attachments, and ransomware social engineering tactics before clicking unfamiliar hyperlinks. Regular offline backups, timely operating system security patches, and principle-of-least-privilege account policies protect sensitive citizen registries from unauthorized tampering. Typing dense networking terminology, uppercase protocol acronyms, and hyphenated technical expressions sharpens both subject recall for CPCT computer theory and high-precision keyboard control under strict examination error ceilings.'
  },
  {
    id: 'syl-ssc-eng-01',
    passageNumber: 24,
    title: 'Indian Constitution: Fundamental Rights & Directive Principles',
    language: 'english',
    difficulty: 'easy',
    isPro: false,
    examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'ssc-cgl-dest', 'ssc-selection-post', 'dsssb', 'patna-hc'],
    category: 'Syllabus',
    domain: 'Indian Polity',
    syllabusTopic: 'Indian Polity & Constitution',
    isSyllabusPassage: true,
    wordCount: 290,
    charCount: 1920,
    content:
      'The Constitution of India, adopted by the Constituent Assembly on twenty-sixth November nineteen forty-nine and brought into full force on twenty-sixth January nineteen fifty, establishes a sovereign, socialist, secular, democratic republic. Part Three of the Constitution enshrines Fundamental Rights from Articles twelve to thirty-five, guaranteeing every citizen enforceable protections against arbitrary state action. These six foundational categories include the Right to Equality, the Right to Freedom, the Right against Exploitation, the Right to Freedom of Religion, Cultural and Educational Rights, and the Right to Constitutional Remedies. Dr. B. R. Ambedkar famously described Article thirty-two as the heart and soul of the Constitution because it empowers citizens to approach the Supreme Court directly through writs of habeas corpus, mandamus, prohibition, certiorari, and quo warranto. Complementing these justiciable liberties, Part Four sets out the Directive Principles of State Policy from Articles thirty-six to fifty-one, inspired by the Irish constitutional framework. Although Directive Principles are not directly enforceable by courts, they serve as guiding beacons for Parliament and state legislatures when framing welfare statutes, promoting village panchayats, securing equal justice and free legal aid, and protecting environmental heritage. Later, the Forty-second Constitutional Amendment Act of nineteen seventy-six inserted Part Four-A containing Fundamental Duties under Article fifty-one-A to remind citizens of their civic obligations alongside democratic freedoms. Revising constitutional articles and landmark amendments through timed typing passages builds both general awareness accuracy for SSC Tier-One and Tier-Two papers and effortless command over formal legal English.'
  },
  {
    id: 'syl-ssc-eng-02',
    passageNumber: 25,
    title: 'Indian Economy: Monetary Policy, RBI Functions & Banking Structure',
    language: 'english',
    difficulty: 'medium',
    isPro: false,
    examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'ssc-cgl-dest', 'ssc-selection-post', 'rrb-ntpc', 'state-gov'],
    category: 'Syllabus',
    domain: 'Indian Economy',
    syllabusTopic: 'Indian Economy & Banking',
    isSyllabusPassage: true,
    wordCount: 295,
    charCount: 1970,
    content:
      'The Reserve Bank of India serves as the central monetary authority responsible for maintaining price stability while supporting sustainable economic growth across the nation. Established in nineteen thirty-five under the Reserve Bank of India Act of nineteen thirty-four and nationalized in nineteen forty-nine, the institution issues currency notes, acts as banker to central and state governments, supervises commercial banks, and manages foreign exchange reserves. Every two months, the six-member Monetary Policy Committee reviews retail inflation trends measured by the Consumer Price Index and adjusts key policy rates within the flexible inflation targeting band of four percent plus or minus two percent. Quantitative policy instruments directly influence economy-wide liquidity: the Repo Rate governs short-term borrowing by commercial banks against government securities, the Standing Deposit Facility absorbs surplus overnight funds, the Cash Reserve Ratio mandates non-earning cash balances held with the central bank, and the Statutory Liquidity Ratio requires banks to hold liquid assets such as treasury bills and gold. Open Market Operations further calibrate money supply when the central bank buys or sells sovereign bonds in secondary markets. Across retail finance, scheduled commercial banks, regional rural banks, small finance banks, payments banks, and cooperative credit societies extend formal savings, agricultural loans, and Unified Payments Interface transfers into every district. Practicing macroeconomic vocabulary and monetary ratios improves reading comprehension for competitive exams while strengthening typing accuracy on capitalized institutional names and hyphenated financial terms.'
  },
  {
    id: 'syl-ssc-eng-03',
    passageNumber: 26,
    title: 'Union Budget, GST Framework & Direct Tax Administration',
    language: 'english',
    difficulty: 'hard',
    isPro: false,
    examId: 'ssc-cgl-dest',
    targetExams: ['ssc-cgl-dest', 'ssc-chsl', 'ssc-selection-post', 'state-gov'],
    category: 'Syllabus',
    domain: 'Fiscal Policy & Taxation',
    syllabusTopic: 'Union Budget & Taxation',
    isSyllabusPassage: true,
    wordCount: 300,
    charCount: 2020,
    content:
      'Article one hundred twelve of the Indian Constitution mandates the presentation of the Annual Financial Statement, widely known as the Union Budget, before both Houses of Parliament each fiscal year. Public receipts and expenditures are systematically classified into the Revenue Account and the Capital Account. Revenue receipts comprise direct tax collections such as corporate income tax and personal income tax administered by the Central Board of Direct Taxes, alongside indirect levies overseen by the Central Board of Indirect Taxes and Customs. Capital expenditure funds long-term productive infrastructure including national highways, railway freight corridors, power transmission grids, and public research laboratories, whereas revenue expenditure finances salaries, interest payments, subsidies, and routine departmental operations. Fiscal discipline is evaluated through primary ratios including Fiscal Deficit, Revenue Deficit, and Primary Deficit, guided by the Fiscal Responsibility and Budget Management Act. On the indirect tax front, the One Hundred and First Constitutional Amendment introduced the nationwide Goods and Services Tax in July twenty seventeen, subsuming fragmented central excise duties, service taxes, and state value-added taxes into a unified destination-based regime. Under dual administration, intra-state supplies attract Central GST and State GST, while inter-state commerce is governed by Integrated GST reconciled through automated electronic input tax credit ledgers. For SSC CGL DEST candidates aiming for Tax Assistant postings, typing fiscal policy prose containing precise statutory terms builds steady endurance toward the two-thousand-key-depression benchmark with under five percent errors.'
  },
  {
    id: 'syl-rrb-eng-01',
    passageNumber: 27,
    title: 'General Science: ISRO Space Missions & Clean Energy Transitions',
    language: 'english',
    difficulty: 'easy',
    isPro: false,
    examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl', 'ssc-selection-post', 'autonomous-inst'],
    category: 'Syllabus',
    domain: 'General Science',
    syllabusTopic: 'General Science & Space Tech',
    isSyllabusPassage: true,
    wordCount: 285,
    charCount: 1870,
    content:
      'Indian space science has achieved global recognition through cost-effective launch vehicles, remote-sensing satellites, and deep-space exploration milestones managed by the Indian Space Research Organisation. The Polar Satellite Launch Vehicle earned a reputation as a dependable workhorse for placing earth observation and navigation satellites into sun-synchronous polar orbits, while the heavier Launch Vehicle Mark-Three enabled lunar and interplanetary missions. Chandrayaan-Three made history by executing a controlled soft landing near the southern polar region of the Moon, deploying the Pragyan rover to analyze lunar surface elements through laser-induced breakdown spectroscopy. Shortly afterward, the Aditya-L1 solar observatory entered a halo orbit around the first Sun-Earth Lagrange point to study coronal mass ejections, solar wind particles, and space weather disturbances that can affect communication satellites. Closer to earth, meteorological and communication constellations assist farmers with monsoon forecasts, guide fishing vessels during coastal cyclones, and support disaster relief mapping across remote mountain districts. Alongside space technology, India is accelerating clean energy engineering through utility-scale solar photovoltaic parks, offshore wind turbines, pumped hydro storage, and national green hydrogen missions. Basic scientific principles behind photovoltaic cells, electromagnetic induction, and lithium-ion battery chemistry frequently appear in Railway Recruitment Board NTPC General Awareness sections. Typing structured science revision passages strengthens memory of mission names, scientific instruments, and physics concepts while training steady ten-minute rhythm without backspacing.'
  },
  {
    id: 'syl-rrb-eng-02',
    passageNumber: 28,
    title: 'Modern Indian History: Social Reformers & Freedom Movement Milestones',
    language: 'english',
    difficulty: 'medium',
    isPro: false,
    examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'ssc-chsl', 'upsssc', 'bssc-bihar', 'dsssb'],
    category: 'Syllabus',
    domain: 'Modern History',
    syllabusTopic: 'Modern Indian History',
    isSyllabusPassage: true,
    wordCount: 295,
    charCount: 1940,
    content:
      'India’s modern history reflects a sustained intellectual awakening and mass political struggle spanning the nineteenth and twentieth centuries. Early socio-religious reformers challenged entrenched social inequities and championed rational inquiry, vernacular journalism, and women’s education. Raja Ram Mohan Roy founded the Brahmo Samaj in eighteen twenty-eight and campaigned relentlessly for the abolition of Sati, while Ishwar Chandra Vidyasagar worked tirelessly to secure legal sanction for widow remarriage and girls’ schooling. Jyotirao Phule and Savitribai Phule established pioneering schools for marginalized communities and girls in Maharashtra, laying vital foundations for social equality. Following the Revolt of eighteen fifty-seven and the transfer of administration to the British Crown in eighteen fifty-eight, organized political consciousness grew through regional associations and the founding of the Indian National Congress in eighteen eighty-five. The partition of Bengal in nineteen zero-five ignited the Swadeshi and Boycott movements, encouraging indigenous industries, national colleges, and civic solidarity across provinces. After returning from South Africa in nineteen fifteen, Mahatma Gandhi transformed the freedom movement into a nationwide mass campaign anchored in Satyagraha and non-violence, starting with Champaran, Kheda, and Ahmedabad before leading the Non-Cooperation Movement, the nineteen thirty Dandi Salt March, and the nineteen forty-two Quit India call. Parallel revolutionary efforts, peasant movements, and Subhas Chandra Bose’s Azad Hind Fauj intensified momentum toward independence in August nineteen forty-seven. Revising historical chronology while typing helps candidates master proper nouns, dates, and smooth punctuation transitions.'
  },
  {
    id: 'syl-court-eng-01',
    passageNumber: 29,
    title: 'Indian Judiciary: Supreme Court, High Courts & Essential Legal Maxims',
    language: 'english',
    difficulty: 'hard',
    isPro: false,
    examId: 'high-court',
    targetExams: ['high-court', 'patna-hc', 'supreme-court-jca', 'ssc-steno'],
    category: 'Syllabus',
    domain: 'Judicial System & Law',
    syllabusTopic: 'Judiciary & Legal Maxims',
    isSyllabusPassage: true,
    wordCount: 295,
    charCount: 1980,
    content:
      'India operates an integrated, independent single-tier judicial hierarchy headed by the Supreme Court of India at New Delhi, followed by State High Courts and subordinate District and Sessions Courts. Under Article one hundred twenty-four of the Constitution, the Supreme Court exercises original jurisdiction in federal disputes between the Union and States, appellate jurisdiction over constitutional, civil, and criminal judgments, and advisory jurisdiction under Article one hundred forty-three. High Courts act as Courts of Record under Article two hundred fifteen and wield broad writ jurisdiction under Article two hundred twenty-six not only to enforce Fundamental Rights but also for any other legal purpose within their territorial limits. Subordinate civil judges adjudicate property, contract, and family disputes under the Code of Civil Procedure, whereas Sessions Judges and Judicial Magistrates conduct criminal trials following established procedural safeguards and rules of evidence. Court assistants, deposition writers, and judicial typists routinely encounter concise Latin legal maxims inside orders and pleadings: audi alteram partem affirms that no party shall be condemned unheard; res judicata bars re-litigating an issue already finally decided between the same parties; ultra vires denotes an administrative act exceeding statutory authority; prima facie indicates evidence sufficient on initial examination unless rebutted; and suo motu describes judicial cognizance initiated on the court’s own motion. Practicing dense judicial prose containing Latin phrases, statutory citations, and semicolons trains the exact precision demanded by High Court and Supreme Court JCA cutoffs.'
  },
  {
    id: 'syl-delhi-eng-01',
    passageNumber: 30,
    title: 'Public Administration, Right to Information & Digital Citizen Services',
    language: 'english',
    difficulty: 'medium',
    isPro: false,
    examId: 'dsssb',
    targetExams: ['dsssb', 'delhi-police-hcm', 'upsssc', 'state-gov', 'ssc-steno'],
    category: 'Syllabus',
    domain: 'Public Administration',
    syllabusTopic: 'Governance & Digital India',
    isSyllabusPassage: true,
    wordCount: 285,
    charCount: 1910,
    content:
      'Transparent, citizen-centric public administration rests on institutional accountability, statutory timelines, and accessible digital record systems. Enacted in two thousand five, the Right to Information Act empowered citizens to inspect public records, obtain certified copies of official orders, and seek reasoned replies from designated Public Information Officers within thirty days, or within forty-eight hours when matters concern life and liberty. State and Central Information Commissions serve as independent appellate authorities overseeing proactive disclosure norms and penalizing unjustified administrative delays. Complementing statutory transparency, the Digital India architecture has modernized public service delivery through open interoperable platforms. Electronic identity verification, paperless DigiLocker document repositories, Direct Benefit Transfer gateways, and unified e-Office file tracking systems have significantly reduced physical paperwork, duplicate beneficiary entries, and processing bottlenecks across metropolitan and district offices. Within municipal corporations, police headquarters, and state secretariats, clerical assistants and head constables ministerial draft official memorandums, maintain dispatch registers, verify grievance redressal logs, and compile monthly statistical returns accurately under tight deadlines. Cyber hygiene practices such as role-based access control, digital signature tokens, and regular audit logs ensure that digitized citizen files remain tamper-resistant and legally admissible. Practicing administrative governance passages sharpens familiarity with official correspondence phrasing, acronyms, and multi-clause sentences while sustaining thirty-five to forty-five Net WPM accuracy.'
  },
  {
    id: 'syl-cpct-hin-01',
    passageNumber: 31,
    title: 'कंप्यूटर मूल सिद्धांत: सीपीयू, मेमोरी और इनपुट-आउटपुट उपकरण (CPCT पाठ्यक्रम)',
    language: 'hindi',
    difficulty: 'easy',
    isPro: false,
    examId: 'cpct',
    targetExams: ['cpct', 'upsssc', 'bssc-bihar', 'state-gov'],
    category: 'Syllabus',
    domain: 'कंप्यूटर ज्ञान',
    syllabusTopic: 'Computer Fundamentals & Hardware',
    isSyllabusPassage: true,
    wordCount: 265,
    charCount: 1680,
    content:
      'कंप्यूटर एक स्वचालित इलेक्ट्रॉनिक प्रणाली है जो निर्देशों के अनुसार कच्चे आंकड़ों को ग्रहण कर उन्हें उपयोगी सूचना में रूपांतरित करती है। किसी भी डिजिटल कंप्यूटर की कार्यप्रणाली चार प्रमुख चरणों इनपुट, प्रोसेसिंग, भंडारण और आउटपुट पर आधारित होती है। सेंट्रल प्रोसेसिंग यूनिट को कंप्यूटर का मस्तिष्क कहा जाता है जिसके तीन मुख्य भाग होते हैं: अंकगणितीय तर्क इकाई, नियंत्रण इकाई और अत्यंत तीव्र आंतरिक रजिस्टर। अंकगणितीय तर्क इकाई सभी गणितीय गणनाएं और तार्किक तुलनाएं संपादित करती है, जबकि नियंत्रण इकाई स्मृति से निर्देश पढ़कर उन्हें संबंधित उपकरणों तक प्रेषित करती है। कंप्यूटर की मेमोरी को मुख्यतः प्राथमिक और द्वितीयक दो श्रेणियों में विभाजित किया जाता है। रैंडम एक्सेस मेमोरी एक अस्थायी प्राथमिक स्मृति है जो विद्युत आपूर्ति बंद होते ही अपने आंकड़े खो देती है, जबकि रीड ओनली मेमोरी में प्रणाली को प्रारंभ करने वाले स्थायी निर्देश सुरक्षित रहते हैं। कैश मेमोरी प्रोसेसर और मुख्य मेमोरी के मध्य तीव्र सेतु का कार्य करती है जिससे कार्यक्रमों की निष्पादन गति बढ़ जाती है। स्थायी भंडारण के लिए हार्ड डिस्क, सॉलिड स्टेट ड्राइव और पेन ड्राइव का उपयोग किया जाता है। कीबोर्ड, माउस, स्कैनर, बारकोड रीडर और बायोमेट्रिक उपकरण प्रमुख इनपुट साधन हैं, जबकि मॉनिटर, लेजर प्रिंटर और स्पीकर आउटपुट उपकरण कहलाते हैं। सीपीसीटी परीक्षा की तैयारी करने वाले अभ्यर्थियों के लिए यह पाठ्यक्रम-आधारित अभ्यास टंकण गति और कंप्यूटर ज्ञान दोनों को एक साथ सुदृढ़ बनाता है।'
  },
  {
    id: 'syl-cpct-hin-02',
    passageNumber: 32,
    title: 'इंटरनेट नेटवर्किंग, प्रोटोकॉल और साइबर सुरक्षा के नियम (CPCT पाठ्यक्रम)',
    language: 'hindi',
    difficulty: 'medium',
    isPro: false,
    examId: 'cpct',
    targetExams: ['cpct', 'delhi-police-hcm', 'dsssb', 'state-gov'],
    category: 'Syllabus',
    domain: 'नेटवर्किंग एवं साइबर सुरक्षा',
    syllabusTopic: 'Networking & Cybersecurity',
    isSyllabusPassage: true,
    wordCount: 265,
    charCount: 1710,
    content:
      'कंप्यूटर नेटवर्क विभिन्न स्वतंत्र उपकरणों को केबल अथवा वायरलेस माध्यम से जोड़कर सुरक्षित सूचना और संसाधन साझा करने की सुविधा प्रदान करता है। भौगोलिक विस्तार के आधार पर नेटवर्क को लोकल एरिया नेटवर्क, मेट्रोपॉलिटन एरिया नेटवर्क और वाइड एरिया नेटवर्क में वर्गीकृत किया जाता है। इंटरनेट पर डेटा के सुरक्षित और व्यवस्थित संचरण के लिए टीसीपी आईपी प्रोटोकॉल मानक का प्रयोग होता है, जहां प्रत्येक उपकरण की पहचान एक विशिष्ट आईपी पते द्वारा की जाती है। राउटर विभिन्न नेटवर्कों के मध्य डेटा पैकेट के लिए सर्वोत्तम मार्ग निर्धारित करता है, जबकि स्विच स्थानीय नेटवर्क के भीतर उपकरणों को जोड़ता है। वेब ब्राउजिंग में एचटीटीपीएस प्रोटोकॉल एन्क्रिप्शन के माध्यम से उपयोगकर्ता की गोपनीय जानकारी की सुरक्षा सुनिश्चित करता है। वर्तमान डिजिटल युग में शासकीय कार्यालयों तथा सामान्य नागरिकों को फिशिंग ईमेल, मैलवेयर, रैंसमवेयर और संदिग्ध लिंक जैसे साइबर खतरों के प्रति निरंतर सतर्क रहना आवश्यक है। मजबूत पासवर्ड का चुनाव, द्वि-स्तरीय प्रमाणीकरण, नियमित सॉफ्टवेयर अद्यतन और फायरवॉल का सक्रिय उपयोग कंप्यूटर प्रणाली को अनधिकृत प्रवेश से बचाता है। शासकीय अभिलेखों का नियमित बैकअप लेने से किसी तकनीकी खराबी या साइबर हमले की स्थिति में महत्वपूर्ण डेटा की पुनः प्राप्ति संभव हो पाती है। मंगल यूनिकोड पर तकनीकी और नेटवर्किंग शब्दावली का नियमित अभ्यास सीपीसीटी और विभागीय कंप्यूटर दक्षता परीक्षाओं में उच्च शुद्धता दिलाने में अत्यंत सहायक सिद्ध होता है।'
  },
  {
    id: 'syl-ssc-hin-01',
    passageNumber: 33,
    title: 'भारतीय संविधान: मौलिक अधिकार, नीति निदेशक तत्व एवं संसदीय व्यवस्था',
    language: 'hindi',
    difficulty: 'medium',
    isPro: false,
    examId: 'ssc-chsl',
    targetExams: ['ssc-chsl', 'upsssc', 'bssc-bihar', 'patna-hc', 'high-court'],
    category: 'Syllabus',
    domain: 'भारतीय राजव्यवस्था',
    syllabusTopic: 'Indian Polity & Constitution',
    isSyllabusPassage: true,
    wordCount: 265,
    charCount: 1690,
    content:
      'भारत का संविधान विश्व का सबसे विस्तृत लिखित संविधान है जिसे संविधान सभा द्वारा छब्बीस नवंबर उन्नीस सौ उनचास को अंगीकृत किया गया और छब्बीस जनवरी उन्नीस सौ पचास से संपूर्ण देश में लागू किया गया। संविधान की प्रस्तावना भारत को एक संपूर्ण प्रभुत्व-संपन्न, समाजवादी, पंथनिरपेक्ष, लोकतंत्रात्मक गणराज्य घोषित करती है तथा समस्त नागरिकों के लिए सामाजिक, आर्थिक और राजनीतिक न्याय सुनिश्चित करती है। भाग तीन के अंतर्गत अनुच्छेद बारह से पैंतीस तक मौलिक अधिकारों का वर्णन किया गया है, जिनमें समता का अधिकार, स्वतंत्रता का अधिकार, शोषण के विरुद्ध अधिकार, धर्म की स्वतंत्रता, संस्कृति एवं शिक्षा संबंधी अधिकार तथा संवैधानिक उपचारों का अधिकार सम्मिलित हैं। अनुच्छेद बत्तीस के अंतर्गत सर्वोच्च न्यायालय और अनुच्छेद दो सौ छब्बीस के अंतर्गत उच्च न्यायालय मौलिक अधिकारों के संरक्षण हेतु बंदी प्रत्यक्षीकरण, परमादेश, प्रतिषेध, उत्प्रेषण और अधिकार पृच्छा जैसी रिट जारी कर सकते हैं। भाग चार में राज्य के नीति निदेशक तत्व वर्णित हैं जो लोक कल्याणकारी राज्य की स्थापना के लिए सरकार का मार्गदर्शन करते हैं। बयालीसवें संविधान संशोधन अधिनियम द्वारा अनुच्छेद इक्यावन क के अंतर्गत मौलिक कर्तव्यों को जोड़ा गया। भारत की संसदीय शासन प्रणाली में राष्ट्रपति, लोकसभा और राज्यसभा मिलकर विधि निर्माण करते हैं तथा मंत्रिपरिषद सामूहिक रूप से लोकसभा के प्रति उत्तरदायी होती है। संवैधानिक शब्दावली का यह टंकण अभ्यास राजव्यवस्था के दोहराव और परीक्षा स्तरीय शुद्धता दोनों में समान रूप से उपयोगी है।'
  },
  {
    id: 'syl-rrb-hin-01',
    passageNumber: 34,
    title: 'सामान्य विज्ञान, भारतीय अंतरिक्ष अभियान और नवीकरणीय ऊर्जा संसाधन',
    language: 'hindi',
    difficulty: 'hard',
    isPro: false,
    examId: 'rrb-ntpc',
    targetExams: ['rrb-ntpc', 'bssc-bihar', 'upsssc', 'ssc-chsl'],
    category: 'Syllabus',
    domain: 'सामान्य विज्ञान एवं प्रौद्योगिकी',
    syllabusTopic: 'General Science & Space Tech',
    isSyllabusPassage: true,
    wordCount: 265,
    charCount: 1720,
    content:
      'भारतीय अंतरिक्ष अनुसंधान संगठन ने स्वदेशी प्रक्षेपण यानों और उपग्रह प्रौद्योगिकी के विकास द्वारा देश को वैज्ञानिक आत्मनिर्भरता के शिखर पर पहुंचाया है। ध्रुवीय उपग्रह प्रक्षेपण यान ने पृथ्वी अवलोकन, मौसम पूर्वानुमान, कृषि मानचित्रण और आपदा प्रबंधन के लिए दर्जनों उपग्रहों को सफलतापूर्वक उनकी निर्धारित कक्षाओं में स्थापित किया है। चंद्रयान तीन अभियान के अंतर्गत चंद्रमा के दक्षिणी ध्रुव क्षेत्र के समीप सुरक्षित सॉफ्ट लैंडिंग कर भारत ने अंतरिक्ष इतिहास में गौरवशाली उपलब्धि दर्ज की। इसी क्रम में आदित्य एल-वन सौर वेधशाला सूर्य के कोरोना, सौर पवन और चुंबकीय गतिविधियों का सूक्ष्म वैज्ञानिक अध्ययन कर रही है। आधुनिक विज्ञान में स्वच्छ और नवीकरणीय ऊर्जा का महत्व निरंतर बढ़ रहा है। सौर प्रकाश-वोल्टीय पैनल सूर्य के प्रकाश को सीधे विद्युत ऊर्जा में परिवर्तित करते हैं, जबकि पवन टरबाइन गतिज ऊर्जा से विद्युत उत्पादन करती हैं। विद्युत चुंबकीय प्रेरण, अर्धचालक भौतिकी, प्रकाश संश्लेषण और पारिस्थितिकी संतुलन जैसे सिद्धांत रेलवे तथा राज्य स्तरीय प्रतियोगी परीक्षाओं के सामान्य विज्ञान खंड में बार-बार पूछे जाते हैं। इसके अतिरिक्त हरित हाइड्रोजन मिशन, बैटरी ऊर्जा भंडारण और विद्युतीकृत रेल परिवहन कार्बन उत्सर्जन को नियंत्रित करने में निर्णायक योगदान दे रहे हैं। वैज्ञानिक और तकनीकी संयुक्त व्यंजनों से युक्त इस गद्यांश का समयबद्ध अभ्यास अभ्यर्थियों की हिंदी टंकण सटीकता, एकाग्रता और सामान्य विज्ञान की तैयारी को एक साथ सशक्त करता है।'
  }
];

export const PASSAGES_DATA: Passage[] = [
  ...RAW_PASSAGES_DATA,
  ...EXPANDED_PASSAGES_BATCH_1,
  ...LONG_EXAM_PASSAGES_BATCH,
  ...CPCT_PASSAGES_BATCH,
  ...CPCT_LONG_PASSAGES,
  ...NEPAL_PASSAGES_BATCH,
  ...NEPAL_NEPALI_PASSAGES_BATCH2,
  ...PAKISTAN_PASSAGES_BATCH,
  ...BANGLADESH_PASSAGES_BATCH,
  ...USA_PASSAGES_BATCH,
  ...SRI_LANKA_PASSAGES_BATCH,
  ...CANADA_PASSAGES_BATCH,
  ...UK_PASSAGES_BATCH,
  ...AUSTRALIA_PASSAGES_BATCH,
  ...PHILIPPINES_PASSAGES_BATCH,
  ...UAE_PASSAGES_BATCH,
  ...MALAYSIA_PASSAGES_BATCH,
  ...SOUTH_AFRICA_PASSAGES_BATCH,
  ...SINGAPORE_PASSAGES_BATCH,
  ...IRELAND_PASSAGES_BATCH,
  ...NEW_ZEALAND_PASSAGES_BATCH,
  ...SAUDI_ARABIA_PASSAGES_BATCH,
  ...GERMANY_PASSAGES_BATCH,
  ...FRANCE_PASSAGES_BATCH,
  ...JAPAN_PASSAGES_BATCH,
  ...KOREA_PASSAGES_BATCH,
  ...INDONESIA_PASSAGES_BATCH,
  ...ITALY_PASSAGES_BATCH,
  ...SPAIN_PASSAGES_BATCH,
  ...BRAZIL_PASSAGES_BATCH,
  ...THAILAND_PASSAGES_BATCH,
  ...VIETNAM_PASSAGES_BATCH,
  ...KENYA_PASSAGES_BATCH,
  ...NIGERIA_PASSAGES_BATCH,
  ...GHANA_PASSAGES_BATCH,
  ...EGYPT_PASSAGES_BATCH,
  ...INDIA_DEPTH_PASSAGES_BATCH,
  ...INDIA_DEPTH2_PASSAGES_BATCH,
  ...INDIA_DEPTH3_PASSAGES_BATCH,
  ...GLOBAL_BATCH1_PASSAGES,
  ...GLOBAL_BATCH2_PASSAGES,
  ...MAJOR_EXAMS_PASSAGES
].map((passage) => ({
  ...passage,
  contentLanguage: getPassageContentLanguage(passage),
  wordCount: splitPassageWords(passage.content).length,
  charCount: passage.content.trim().length
}));
