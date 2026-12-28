import { Passage } from '../types';

/**
 * Brazil passage batch (28 Dec 2026): 6 original Portuguese
 * passages for the twenty-fourth international country.
 * Honest pattern: Brazil has no single national typing
 * minimum. Each concurso edital, written by the órgão and
 * its banca (FGV, Cebraspe, Vunesp and others), sets the
 * duration, the text length, the toques líquidos formula
 * and the cost of each error. Published examples include
 * about 1,800 characters in 11 minutes marked out of ten
 * with 0.05 point deducted per divergent character (FGV
 * format), a minimum of 100 toques líquidos a minute in
 * 10 minutes with each error costing 3 toques (PC-AL
 * Cebraspe example), 120 toques líquidos a minute in
 * 5 minutes for escrivão (Piauí edital, 2 toques per
 * error) and 700 toques líquidos in 5 minutes reported
 * for PCMG escrivão. Benchmarks here: concurso
 * administrativo 120 toques líquidos a minute (24 WPM
 * equivalent) at 95 percent over 10 minutes, escrivão
 * 140 toques líquidos a minute (28 WPM) at 97 percent
 * over 5 minutes. Portuguese Latin script with accents
 * and ç on an ABNT2 keyboard, so native practice is
 * live now. Original passages, no copied edital text.
 */
export const BRAZIL_PASSAGES_BATCH: Passage[] = [
  {
    id: 'brazil-admin-por-01', passageNumber: 246, title: 'A prova de digitação no concurso administrativo',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'brazil-concurso-administrativo',
    targetExams: ['brazil-concurso-administrativo'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Concurso & Edital', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Quem se prepara para um concurso administrativo no Brasil precisa entender, antes de qualquer treino, que não existe um mínimo nacional único de digitação válido para todos os órgãos e todas as bancas. Cada edital define o tempo de prova, o tamanho do texto, a fórmula dos toques líquidos e quanto custa cada erro cometido pelo candidato. Em um formato publicado pela FGV, o candidato reproduz um texto impresso de cerca de mil e oitocentos caracteres em onze minutos, com nota de zero a dez e desconto de cinco centésimos de ponto por caractere divergente, seja ele trocado, omitido ou acrescentado. Nesse modelo, a velocidade não é pontuada diretamente, mas quem digita devagar demais não termina o texto, e quem digita rápido com muitos erros perde pontos a cada deslize. Outros editais fixam um mínimo de toques líquidos por minuto, descontando dois ou três toques por erro, e eliminam quem não alcança esse piso. Por isso, a preparação séria começa sempre pela leitura completa do edital do cargo desejado, com atenção ao teclado utilizado, geralmente o padrão ABNT2, ao uso do corretor automático, que costuma estar desligado, e às regras de correção. Treinar dez minutos completos todos os dias, com textos administrativos em português, acentos, cedilha, números de processo e datas, constrói a resistência necessária para manter o ritmo até a última linha. Anote os toques brutos, os erros e os toques líquidos de cada sessão, porque esse registro mostra com honestidade se o progresso é real ou apenas impressão. A meta prática é superar cento e vinte toques líquidos por minuto com precisão de pelo menos noventa e cinco por cento, criando margem de segurança para o dia da prova. Não olhe para as teclas, leia o texto algumas palavras à frente dos dedos e volte sempre à fileira central depois de digitar números e sinais de pontuação. Ao terminar cada treino, compare o texto digitado com o original e marque os erros repetidos, pois corrigir com método ensina mais do que repetir a prova sem olhar os próprios deslizes. Com constância, boa postura e revisão honesta, a prova de digitação deixa de ser um obstáculo temido e se transforma em uma demonstração tranquila de uma habilidade bem treinada ao longo dos meses de preparação para o serviço público brasileiro.'
  },
  {
    id: 'brazil-admin-por-02', passageNumber: 247, title: 'Protocolo, atendimento ao cidadão e documentos sem erros',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'brazil-concurso-administrativo',
    targetExams: ['brazil-concurso-administrativo'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Protocolo & Atendimento', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'O trabalho do agente administrativo parece simples apenas para quem observa de fora, porque um número de protocolo trocado, uma data invertida ou o nome de um cidadão digitado com erro pode devolver um processo inteiro e atrasar o atendimento de muita gente. Quem recebe um documento confere o remetente, o assunto, a data de entrada e o setor responsável antes de registrar o andamento no sistema. Os documentos de saída exigem cabeçalho correto, numeração ordenada, anexos coerentes e assinatura, eletrônica ou manuscrita, conforme as normas internas de cada órgão público. Na prova prática de digitação, o candidato reproduz um texto impresso no computador dentro de um tempo fixo, e a fidelidade ao original decide a nota, porque cada caractere divergente desconta pontos ou toques líquidos, conforme a fórmula do edital. Acentos, cedilha, letras maiúsculas e sinais de pontuação fazem parte do texto e devem ser reproduzidos com o mesmo cuidado dedicado a qualquer outra letra. O atendimento ao cidadão exige também paciência e clareza, pois muitas pessoas chegam com dúvidas sobre prazos, taxas e documentos necessários e esperam uma resposta compreensível. Um servidor que digita rápido e bem registra o pedido, entrega o comprovante e explica o próximo passo sem fazer a fila esperar. Essa combinação de velocidade, precisão e bom atendimento é exatamente o que prefeituras, câmaras, tribunais e órgãos federais procuram quando abrem concurso para cargos administrativos em todo o país. Por isso o treino diário deve usar textos reais da rotina do escritório, com ofícios, memorandos, atas e relatórios, sempre no teclado ABNT2 e sem depender do corretor automático. Quem pratica assim chega à prova conhecendo o próprio ritmo, os pontos fracos e a margem de segurança de que precisa. E, depois da aprovação, a mesma habilidade continua útil todos os dias, porque o serviço público brasileiro produz documentos em grande volume e a qualidade de cada registro afeta diretamente a vida do cidadão que aguarda uma resposta correta, completa e dentro do prazo legal estabelecido.'
  },
  {
    id: 'brazil-admin-por-03', passageNumber: 248, title: 'Dez minutos a cento e vinte toques líquidos',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'brazil-concurso-administrativo',
    targetExams: ['brazil-concurso-administrativo'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Dez minutos a cento e vinte toques líquidos por minuto significam mil e duzentos toques líquidos, digitados sem pausas longas e sem perder acentos, cedilhas, maiúsculas nem sinais de pontuação pelo caminho. O primeiro minuto parece leve, mas no quarto as palavras longas da administração, os nomes dos órgãos e as datas começam a testar a concentração do candidato. No décimo minuto, somente o ritmo treinado todos os dias consegue manter juntas a velocidade e a precisão. Lembre como funcionam as fórmulas mais comuns dos editais brasileiros, porque em alguns concursos cada erro desconta dois ou três toques do total bruto, e em outros cada caractere divergente tira uma fração da nota final. Isso significa que dez erros podem custar trinta toques líquidos, e um candidato rápido, porém descuidado, pode ficar abaixo do mínimo mesmo com os dedos se movendo depressa. A estratégia correta é construir margem de segurança em casa, superando a meta com erros muito raros, para que no dia da prova o piso do edital fique protegido contra o nervosismo. Como não existe mínimo nacional, ninguém deve treinar um número ouvido em fórum ou rede social sem ler o edital do próprio concurso, onde constam o tempo, a fórmula e o critério de aprovação. O treino diário deve usar textos longos e formais, com artigos de lei, portarias, datas e valores em reais, porque esse é o vocabulário real dos documentos públicos. Não olhe para as teclas, mantenha os pulsos relaxados e revise ao final de cada sessão onde os erros se concentraram, se nos acentos, nas maiúsculas ou nas palavras compridas. Se um dia o resultado cair, não abandone o registro nem troque de método por impaciência, pois o progresso na digitação raramente é uma linha reta e costuma avançar por degraus. Verifique o sono, a postura da cadeira, a altura da tela e a distância do teclado, já que uma posição ruim cansa os pulsos e rouba toques sem que você perceba. Semana após semana, os toques líquidos subirão com solidez, e a prova prática deixará de ser um exame temido para se tornar uma etapa tranquila do caminho rumo à aprovação no concurso público dos seus sonhos.'
  },
  {
    id: 'brazil-escrivao-por-04', passageNumber: 249, title: 'O escrivão de polícia e a prova de digitação',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'brazil-escrivao-policia-civil',
    targetExams: ['brazil-escrivao-policia-civil'], category: 'Syllabus',
    domain: 'Police Administration', syllabusTopic: 'Escrivão & Edital', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'O cargo de escrivão de polícia civil exige digitação rápida e fiel, porque o trabalho diário consiste em lavrar autos, registrar depoimentos e organizar inquéritos com nomes, datas, endereços e números de documento que não admitem troca. Por isso, muitos concursos para escrivão e agente incluem prova prática de digitação, e cada edital define o tempo, o texto e a fórmula de correção. Há editais que exigem cento e vinte toques líquidos por minuto em cinco minutos, descontando dois toques por erro ortográfico, e outros que pedem setecentos toques líquidos em cinco minutos, o que equivale a cento e quarenta por minuto. Também existe o modelo em que o candidato digita cerca de dois mil caracteres em dez minutos e precisa alcançar pelo menos cem toques líquidos por minuto, com cada erro custando três toques. Como não há regra nacional única, a única fonte confiável é o edital vigente do concurso que você vai disputar, publicado no diário oficial ou no site da banca organizadora. Treine no teclado ABNT2, com textos formais em português, acentos, cedilha e pontuação completa, sempre sem corretor automático. A meta prática deste simulador é cento e quarenta toques líquidos por minuto com precisão de noventa e sete por cento, margem que protege o candidato na maioria dos editais conhecidos. Anote cada sessão e corrija os erros repetidos, porque no trabalho do escrivão um nome trocado pode comprometer um procedimento inteiro.'
  },
  {
    id: 'brazil-escrivao-por-05', passageNumber: 250, title: 'Autos, depoimentos e precisão no registro policial',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'brazil-escrivao-policia-civil',
    targetExams: ['brazil-escrivao-policia-civil'], category: 'Syllabus',
    domain: 'Police Administration', syllabusTopic: 'Autos & Depoimentos', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Na delegacia, o escrivão transforma relatos falados em documentos oficiais, e cada palavra registrada pode ser lida depois por delegados, promotores, juízes e advogados. Um endereço incompleto, uma data errada ou o nome de uma testemunha digitado com troca de letras pode obrigar a refazer um ato inteiro e atrasar a investigação. Por isso a prova de digitação dos concursos policiais cobra velocidade com fidelidade, e as fórmulas dos editais descontam toques por cada erro cometido. Quem digita depressa, mas sem atenção, perde pontos rapidamente, enquanto quem mantém ritmo constante e precisão alta alcança os toques líquidos exigidos com segurança. O treino ideal usa textos longos e formais, com termos jurídicos, nomes próprios, números de inquérito e datas completas, sempre no padrão do teclado ABNT2. Também convém praticar a revisão imediata, comparando o texto digitado com o original e marcando onde os dedos tropeçam, seja nos acentos, na cedilha ou nas palavras compridas. No dia da prova, respire com calma, leia algumas palavras à frente dos dedos e não pare para corrigir cada deslize se o edital contar o erro apenas uma vez. Conhecer a fórmula do seu edital é parte da estratégia, porque ela decide se vale mais a pena acelerar ou proteger a precisão. Com treino diário e registro honesto dos resultados, o candidato chega à prova prática sabendo exatamente quantos toques líquidos produz e quantos erros costuma cometer.'
  },
  {
    id: 'brazil-escrivao-por-06', passageNumber: 251, title: 'Cinco minutos a cento e quarenta toques líquidos',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'brazil-escrivao-policia-civil',
    targetExams: ['brazil-escrivao-policia-civil'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Cinco minutos a cento e quarenta toques líquidos por minuto significam setecentos toques líquidos, digitados sem pausas longas e sem perder acentos, cedilhas, maiúsculas nem sinais de pontuação. É uma meta exigente, compatível com os editais mais duros de escrivão, e só se alcança com treino diário e precisão de noventa e sete por cento ou mais. Lembre que cada erro pode custar dois ou três toques líquidos, conforme o edital, de modo que dez deslizes apagam até trinta toques do seu total. Por isso, construa margem em casa, buscando superar a meta com folga, para que o nervosismo do dia da prova não derrube o resultado abaixo do mínimo. Não olhe para as teclas, mantenha os pulsos relaxados e volte à fileira central depois dos números e dos sinais. Se o ritmo cair no meio do texto, não acelere de forma desesperada, porque a pressa multiplica os erros e a fórmula pune cada um deles. Revise cada sessão com honestidade, anote os toques líquidos e os erros, e trabalhe no dia seguinte exatamente os pontos em que os dedos tropeçaram. E nunca se esqueça de ler o edital vigente do seu concurso, pois é ele, e não qualquer site de preparação, que define o tempo, a fórmula e o mínimo que você precisa alcançar para ser considerado apto.'
  }
];
