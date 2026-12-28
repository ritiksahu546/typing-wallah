import { Passage } from '../types';

/**
 * Korea passage batch (28 Dec 2026): 6 original Korean
 * passages for the twentieth international country. Honest
 * pattern first: Korea counts typing in keystrokes per
 * minute (타수), not words — one Hangul syllable takes two
 * to four keystrokes on the standard Dubeolsik (두벌식)
 * layout, about 2.48 on average. The Word Processor
 * (워드프로세서) national technical qualification run by the
 * Korea Chamber of Commerce and Industry has a written test
 * of 60 questions in 60 minutes (at least 40 in each
 * subject, average 60 or more) and a practical test editing
 * one document in 30 minutes in Hangul or MS Word, passing
 * at 80 points; there is no published keystroke cutoff, so
 * the 350타/min practice benchmark here is a safe-pace
 * expectation, not an official rule. ITQ (Information
 * Technology Qualification, Korea Productivity Center) is a
 * practical-only nationally recognised private certification:
 * each subject including Hangul is scored out of 500, Grade
 * C from 200, Grade B from 300 and Grade A from 400, and
 * Grade A in three subjects earns OA Master; again no
 * published keystroke cutoff, so the 400타/min benchmark
 * here is a site standard. Korean uses spaces between
 * phrases, so passages type naturally with a Korean IME on
 * the Dubeolsik layout. Strictly original text.
 */
export const KOREA_PASSAGES_BATCH: Passage[] = [
  {
    id: 'korea-word-processor-kor-01', passageNumber: 222, title: '워드프로세서 자격시험의 구성과 합격 기준',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'korea-word-processor',
    targetExams: ['korea-word-processor'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: '워드프로세서·합격 기준', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '워드프로세서 자격시험은 대한상공회의소가 주관하는 국가기술자격으로, 컴퓨터를 이용해 문서를 빠르고 정확하게 작성하고 편집하는 능력을 평가하는 시험입니다. 필기시험은 워드프로세싱 용어와 기능, 개인용 컴퓨터 운영체제, 컴퓨터와 정보 활용의 세 과목으로 이루어져 있으며 모두 예순 문항을 예순 분 안에 풀어야 합니다. 과목마다 마흔 점 이상을 받고 전체 평균이 예순 점 이상이어야 필기시험에 합격할 수 있습니다. 실기시험은 한글 프로그램이나 마이크로소프트 워드 가운데 하나를 골라, 주어진 문서를 서른 분 안에 지시대로 편집하는 방식으로 진행되며 여든 점 이상을 받아야 합격합니다. 실기시험에서는 표와 그림, 머리말과 꼬리말, 각주와 쪽 번호 같은 문서 편집 기능이 골고루 출제되므로, 단순히 글자를 빨리 치는 것만으로는 부족합니다. 다만 제한 시간 안에 긴 문서를 완성해야 하기 때문에 타자 속도가 느리면 편집할 시간이 모자라기 쉽습니다. 그래서 많은 수험생이 분당 삼백오십 타 안팎의 속도를 안전한 기준으로 삼아 연습합니다. 이 수치는 공식 합격 기준이 아니라, 실기시험 문서를 여유 있게 완성하기 위한 연습 목표입니다. 서울과 부산, 대구와 인천 등 전국의 시험장에서 상시 시험이 열리므로, 자신의 일정에 맞춰 접수할 수 있다는 점도 이 자격의 장점입니다. 공공기관과 일반 기업의 사무직 채용에서 우대받는 경우가 많아, 취업 준비생과 직장인 모두가 꾸준히 응시하는 대표적인 사무 자격입니다. 시험을 준비할 때는 필기 이론과 실기 기능을 함께 공부하고, 기출 문제와 비슷한 형식의 문서를 시간을 재며 반복해서 편집해 보는 것이 가장 효과적입니다. 문서의 모양을 갖추는 기능과 정확한 입력 습관이 함께 갖춰질 때 비로소 안정적인 합격이 가능합니다. 응시료와 접수 기간은 시험 회차마다 다를 수 있으므로, 대한상공회의소 자격 검정 누리집에서 최신 공고를 확인하는 것이 좋습니다. 준비 기간은 개인의 타자 속도와 프로그램 숙련도에 따라 달라지지만, 매일 꾸준히 연습하면 몇 주 안에 실력을 크게 끌어올릴 수 있습니다.'
  },
  {
    id: 'korea-word-processor-kor-02', passageNumber: 223, title: '공문서 작성과 두벌식 자판 연습',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'korea-word-processor',
    targetExams: ['korea-word-processor'], category: 'Syllabus',
    domain: 'Business Documents', syllabusTopic: '공문서·두벌식', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '공공기관과 회사에서 주고받는 공문서는 정해진 형식과 예의를 갖추어야 합니다. 문서의 제목과 수신자, 발신자와 날짜, 본문과 붙임 자료의 순서를 정확히 지키고, 금액과 일정 같은 숫자는 특히 신중하게 확인해야 합니다. 예를 들어 예산이 삼천오백만 원인지 삼억오천만 원인지는 자릿수 하나로 전혀 다른 의미가 되므로, 숫자를 입력한 뒤에는 반드시 소리 내어 읽어 보며 검산하는 습관이 필요합니다. 한글 입력은 표준 자판인 두벌식을 사용합니다. 두벌식에서는 자음과 모음이 각각 정해진 자리에 배치되어 있어, 한 음절을 완성하려면 보통 두 번에서 네 번의 키를 눌러야 합니다. 그래서 한국어 타자 속도는 완성된 글자 수가 아니라 분당 몇 번의 키를 눌렀는지를 나타내는 타수로 측정합니다. 자판을 보지 않고 치는 연습을 꾸준히 하면 손가락이 자연스럽게 제자리를 찾게 되고, 긴 문서를 입력할 때도 피로가 줄어듭니다. 홈 포지션에 손가락을 올려 두고, 자주 쓰는 낱말부터 정확하게 입력하는 연습을 반복하는 것이 좋습니다. 공문서에서는 띄어쓰기와 맞춤법도 중요합니다. 조사와 어미를 잘못 붙이거나, 비슷한 발음의 낱말을 혼동하면 문서 전체의 신뢰가 떨어질 수 있습니다. 문서를 보내기 전에는 처음부터 끝까지 한 번 더 읽어 보며 오탈자가 없는지 확인해야 합니다. 첨부 파일의 이름과 수신 주소, 참조 대상까지 꼼꼼히 살피는 사람이 결국 큰 업무를 맡게 됩니다. 정확한 문서 작성은 읽는 사람에 대한 배려이자, 조직의 신뢰를 지키는 기본 업무입니다. 매일 짧은 시간이라도 공문서 형식의 글을 입력하며 연습하면, 실기시험은 물론 실제 사무 업무에서도 큰 도움이 됩니다. 회의 자료와 안내문, 보고서와 공지문을 번갈아 입력해 보면 다양한 문장 구조에 익숙해질 수 있습니다. 문서를 완성한 뒤에는 인쇄 미리 보기 화면으로 여백과 쪽 나눔이 자연스러운지 확인하는 습관도 함께 길러야 합니다.'
  },
  {
    id: 'korea-word-processor-kor-03', passageNumber: 224, title: '분당 삼백오십 타를 목표로 하는 연습',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'korea-word-processor',
    targetExams: ['korea-word-processor'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: '타수·정확도', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '분당 삼백오십 타는 한 음절에 평균 두 번 반 정도의 키 입력이 필요하다고 볼 때, 일 분에 약 백사십 음절을 입력하는 속도입니다. 처음에는 이 속도가 멀게 느껴지지만, 정확도를 먼저 잡고 조금씩 속도를 올리는 방식으로 연습하면 누구나 도달할 수 있는 수준입니다. 중요한 것은 서두르지 않고 일정한 리듬을 유지하는 것입니다. 어려운 낱말이나 숫자가 이어지는 부분에서 손이 멈추기 쉬운데, 이때 길게 멈추지 않고 다음 낱말로 넘어가는 습관이 전체 속도를 지켜 줍니다. 다만 오타가 많아지면 문서를 고치는 데 시간이 더 걸리므로, 빠르게 치는 것보다 정확하게 치는 연습이 먼저입니다. 연습할 때는 오 분 단위로 시간을 재고, 입력한 음절 수와 오타 수를 기록해 두는 것이 좋습니다. 기록이 쌓이면 자신의 성장이 숫자로 보이기 때문에, 다음 연습을 이어 갈 동기가 생깁니다. 자세도 속도에 영향을 줍니다. 허리를 곧게 펴고 어깨의 힘을 빼며, 화면과 눈의 거리를 적당히 유지하면 오래 입력해도 피로가 적습니다. 실기시험 당일에는 익숙하지 않은 키보드를 사용할 수도 있으므로, 처음 일 분은 차분하게 시작하는 편이 좋습니다. 긴장해서 오타를 반복하는 것보다, 확실한 속도로 문서를 완성하는 것이 훨씬 좋은 결과를 만듭니다. 편집 기능도 함께 연습해야 합니다. 표를 만들고 글자 모양을 바꾸고 쪽 여백을 조정하는 작업이 손에 익으면, 입력 속도가 조금 부족해도 시간 안에 문서를 완성할 수 있습니다. 반대로 기능이 서툴면 아무리 빨리 쳐도 마지막 단계에서 시간이 모자랍니다. 매일 이십 분씩 꾸준히 연습하는 사람이, 주말에 몰아서 연습하는 사람보다 빠르게 늘어납니다. 무리하지 않고 매일 이어 가는 것이 합격으로 가는 가장 확실한 길입니다. 연습 일지를 적어 두면 어느 부분에서 속도가 떨어지는지 알 수 있어, 다음 연습의 목표를 구체적으로 세울 수 있습니다. 친구나 동료와 함께 속도를 겨루어 보는 것도 지루함을 이기고 꾸준히 이어 가는 좋은 방법입니다.'
  },
  {
    id: 'korea-itq-hangul-kor-01', passageNumber: 225, title: 'ITQ 한글 자격과 등급 기준',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'korea-itq-hangul',
    targetExams: ['korea-itq-hangul'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'ITQ·등급 기준', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'ITQ는 한국생산성본부가 주관하는 정보기술자격으로, 사무 현장에서 실제로 쓰이는 프로그램 활용 능력을 평가하는 국가공인 민간자격입니다. 필기시험 없이 실기시험만으로 이루어져 있어, 학생부터 직장인까지 누구나 부담 없이 도전할 수 있습니다. 시험 과목은 한글과 엑셀, 파워포인트와 액세스 등으로 구성되며, 각 과목은 오백 점 만점으로 채점됩니다. 이백 점 이상이면 씨 등급, 삼백 점 이상이면 비 등급, 사백 점 이상이면 에이 등급을 받습니다. 세 과목에서 모두 에이 등급을 받으면 오에이 마스터 자격을 따로 받을 수 있어, 취업 준비생 사이에서 인기가 높습니다. 한글 과목에서는 문서 작성 능력을 중심으로, 스타일 기능과 표와 차트 만들기, 수식 입력과 도형 편집 같은 기능이 출제됩니다. 제한 시간 안에 여러 문항을 완성해야 하므로, 기능을 아는 것과 빠르게 입력하는 능력이 함께 필요합니다. 공식적인 타수 기준이 정해져 있는 것은 아니지만, 분당 사백 타 안팎의 속도를 갖추면 문항을 여유 있게 마칠 수 있다고 알려져 있습니다. 이 수치는 합격 기준이 아니라 연습 목표로 삼기 좋은 기준입니다. 시험은 매달 정기적으로 열리고 특별 시험도 추가되므로, 원하는 일정에 맞춰 응시할 수 있습니다. 자격의 유효 기간이 정해져 있어, 취업 시점에 맞춰 취득 계획을 세우는 것이 좋습니다. 공공기관과 대기업의 사무직 채용에서 활용도가 높아, 많은 사람이 워드프로세서 자격과 함께 준비합니다. 두 자격 모두 문서 작성 능력을 증명하지만, 평가 방식과 출제 범위가 조금씩 다르므로 자신의 목표에 맞는 자격을 고르는 것이 중요합니다. 기출 문제의 형식을 익히고, 시간을 재며 반복 연습하면 에이 등급도 충분히 도전할 수 있습니다. 접수 일정과 응시료는 한국생산성본부 자격 검정 누리집에서 확인할 수 있으며, 과목별 출제 기준도 함께 공개되어 있습니다. 시험 전에 최신 출제 기준을 한 번 읽어 두면, 어떤 기능을 우선 연습해야 할지 분명해집니다.'
  },
  {
    id: 'korea-itq-hangul-kor-02', passageNumber: 226, title: '사무 문서와 숫자의 정확성',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'korea-itq-hangul',
    targetExams: ['korea-itq-hangul'], category: 'Syllabus',
    domain: 'Data Entry', syllabusTopic: '숫자·고유명사', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '사무 업무에서는 문장뿐 아니라 숫자와 기호도 정확하게 입력해야 합니다. 주소와 전화번호, 금액과 날짜는 한 자리만 틀려도 큰 문제가 될 수 있습니다. 은행과 관공서, 병원과 물류 현장에서는 입력한 정보가 그대로 다음 업무에 사용되기 때문에, 속도와 함께 확인하는 습관이 요구됩니다. 긴 숫자를 입력할 때는 세 자리나 네 자리씩 끊어 읽으면 실수가 줄어듭니다. 고유명사는 읽는 법을 확인한 뒤 입력하고, 같은 발음이라도 다른 낱말일 수 있다는 점을 기억해야 합니다. 예를 들어 서울특별시와 경기도, 부산광역시와 인천광역시처럼 지명은 정확히 구분해야 하며, 회사 이름과 담당자 이름도 한 글자씩 확인하는 것이 좋습니다. 긴 시간 입력하면 눈과 어깨가 피로해져 후반부에 오타가 늘기 쉽습니다. 짧은 휴식을 자주 취하고 자세를 바로잡는 것도 정확도를 지키는 방법입니다. ITQ 한글 시험의 연습은 이런 실무의 기초를 만드는 데 도움이 됩니다. 제한 시간 동안 집중해서 문서를 완성하는 능력은 어떤 사무 업무에서도 쓸모가 있습니다. 연습할 때부터 숫자와 고유명사가 섞인 문장을 골라, 실제 업무와 가까운 조건에서 익숙해지는 것이 좋습니다. 표 안에 숫자를 입력하고 합계를 확인하는 작업, 차트의 제목과 범례를 정확히 쓰는 작업도 함께 연습해야 합니다. 작은 확인을 소홀히 하지 않는 습관이 쌓이면, 현장에서 신뢰받는 사무 능력을 갖추게 됩니다. 재택 근무가 늘어난 요즘은 집에서도 정확하고 빠르게 입력할 수 있는 능력이 더욱 중요해졌습니다. 자격으로 실력을 숫자로 보여 줄 수 있다는 점은 큰 강점입니다. 매일의 연습이 앞으로의 선택지를 넓혀 줍니다. 화면의 밝기와 의자의 높이 같은 작업 환경을 갖추는 것도 잊지 말아야 합니다. 편안한 환경은 집중력을 지키고 오타를 줄이는 데 도움이 됩니다. 입력한 자료를 다른 사람과 교차로 확인하는 절차가 있는 조직에서는, 서로의 실수를 미리 잡아낼 수 있어 업무의 완성도가 높아집니다. 확인 절차를 귀찮게 여기지 않고 업무의 일부로 받아들이는 태도가 중요합니다.'
  },
  {
    id: 'korea-itq-hangul-kor-03', passageNumber: 227, title: '분당 사백 타를 목표로 하는 연습',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'korea-itq-hangul',
    targetExams: ['korea-itq-hangul'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: '타수·정확도', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '분당 사백 타는 일 분에 약 백예순 음절을 입력하는 속도로, 사무 현장에서 문서를 무리 없이 작성할 수 있는 수준입니다. 이 속도에 도달하려면 자판을 보지 않고 치는 능력이 먼저 갖춰져야 합니다. 화면의 원고를 보면서 손가락이 저절로 움직이게 되면, 속도와 정확도가 함께 오릅니다. 처음에는 느리더라도 올바른 손가락 사용법을 지키며 연습하면 반드시 빨라집니다. 목표를 세울 때는 오 분 동안 입력한 음절 수와 오타 수를 함께 기록하는 것이 좋습니다. 빠르게 쳐도 오타가 많으면 고치는 시간이 늘어나, 실제로는 더 느려지기 때문입니다. 연습의 순서는 정확도를 먼저 안정시키고, 그다음에 속도를 올리는 방식이 효과적입니다. 자주 틀리는 낱말은 따로 모아 반복해서 입력하면, 약한 부분을 빠르게 보완할 수 있습니다. 받침이 많은 음절이나 겹받침이 들어간 낱말은 손가락 이동이 복잡하므로, 천천히 정확하게 치는 연습이 필요합니다. 시험 당일에는 주변의 소음이나 긴장 때문에 평소 속도가 흔들릴 수 있습니다. 연습할 때부터 시간을 재고 실제 시험처럼 입력하는 습관을 들이면, 본연의 실력을 발휘하기 쉬워집니다. 종료 신호가 울릴 때까지 손을 멈추지 않고 끝까지 입력하는 것도 중요합니다. 연습을 마친 뒤에는 어깨와 목을 가볍게 움직여 피로를 남기지 않도록 합니다. 몸을 아끼는 것도 오래 이어 가기 위한 조건입니다. 목표 등급에 합격한 뒤에는 다른 과목에 도전해 오에이 마스터를 노려 보는 것도 좋은 계획입니다. 엑셀과 파워포인트까지 갖추면 사무 업무의 범위가 크게 넓어집니다. 자격 취득은 끝이 아니라 시작입니다. 현장에서 매일 쓰는 문서 작성 능력을 꾸준히 다듬어 나가는 사람이, 결국 조직에서 없어서는 안 될 인재가 됩니다. 오늘의 짧은 연습이 내일의 자신감으로 이어집니다. 속도가 정체되는 시기에도 기록을 남기며 버티면, 어느 순간 손가락이 한 단계 빨라지는 경험을 하게 됩니다. 조급해하지 말고, 그러나 쉬지도 말고 이어 가는 것이 입력 기술을키우는 가장 확실한 방법입니다.'
  }
];
