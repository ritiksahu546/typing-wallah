import { Passage } from '../types';

/**
 * Italy passage batch (28 Dec 2026): 6 original Italian
 * passages for the twenty-second international country.
 * Honest pattern first: Italy has no single national
 * typing threshold. Every bando (concorso notice) writes
 * its own rules — duration, how battute (keystrokes) are
 * counted, whether spaces count, error penalties,
 * backspace and keyboard layout — and most modern
 * concorsi test practical IT and word processing rather
 * than pure dattilografia. Italy counts battute, not
 * words: one parola is about five battute. The concrete
 * bando example is the Assemblea Regionale Siciliana
 * 2023 selection: five minutes to copy a text of about
 * 1,340 to 1,360 battute on an Italian keyboard, two
 * attempts with the best one valid, which is a finish
 * pace of about 270 battute a minute. Other selections
 * set far lower thresholds, so no single figure is an
 * official cutoff and the pages say so. Practice
 * benchmarks here are site standards: 40 WPM, about 200
 * battute a minute, for the concorso amministrativo
 * profile and 55 WPM, about 275 battute a minute, for
 * the assemblea and segreteria profile, both at 95
 * percent accuracy over a 5-minute format. Italian uses
 * the Latin alphabet with accents and apostrophes on an
 * Italian QWERTY keyboard, so native practice is live
 * now. Strictly original text.
 */
export const ITALY_PASSAGES_BATCH: Passage[] = [
  {
    id: 'italy-concorso-ita-01', passageNumber: 234, title: 'Il bando di concorso e la prova pratica di informatica',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'italy-concorso-amministrativo',
    targetExams: ['italy-concorso-amministrativo'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Bando & Prova Pratica', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Chi si prepara per un concorso amministrativo in Italia deve partire sempre dalla lettura attenta del bando, perché non esiste una soglia nazionale unica di velocità di battitura valida per tutte le amministrazioni. Ogni bando descrive le prove previste, la durata, il punteggio e le modalità di svolgimento, e sempre più spesso la vecchia prova di dattilografia lascia il posto a una prova pratica di informatica, con videoscrittura, fogli di calcolo e gestione dei documenti digitali. Sul portale inPA vengono pubblicati i bandi delle pubbliche amministrazioni, e il candidato deve verificare requisiti, scadenze e programma d’esame direttamente nell’avviso ufficiale. Quando una prova di battitura è prevista, il bando stabilisce come vengono contate le battute, se gli spazi sono inclusi, come vengono penalizzati gli errori e se è consentito correggere il testo. In Italia la velocità si misura in battute al minuto e non in parole, e una parola corrisponde in media a circa cinque battute. Per un impiegato amministrativo gli annunci chiedono in genere dalle duecento alle duecentocinquanta battute al minuto, ma il valore che conta è soltanto quello scritto nel bando del concorso a cui si partecipa. Allenarsi con testi amministrativi reali, con accenti, apostrofi, numeri di protocollo e date, è il modo più utile per arrivare pronti, perché la tastiera non deve diventare un ostacolo quando il tempo della prova è limitato e la precisione vale quanto la velocità.'
  },
  {
    id: 'italy-concorso-ita-02', passageNumber: 235, title: 'Protocollo, atti amministrativi e precisione in ufficio',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'italy-concorso-amministrativo',
    targetExams: ['italy-concorso-amministrativo'], category: 'Syllabus',
    domain: 'Exam Pattern', syllabusTopic: 'Protocollo & Atti', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Il lavoro amministrativo sembra semplice soltanto a chi lo guarda da fuori, perché un numero di protocollo sbagliato, una data invertita o il nome di un destinatario scritto male possono far tornare indietro una pratica e ritardare il servizio ai cittadini. Chi gestisce la posta in entrata registra il mittente, l’oggetto, la data di arrivo e l’ufficio competente prima di inoltrare il documento al responsabile del procedimento. Gli atti in uscita richiedono intestazione corretta, numerazione progressiva, allegati coerenti e firma, digitale o autografa, secondo le regole dell’amministrazione. Nella prova pratica di un concorso il candidato può dover copiare un testo, formattare una lettera, costruire una tabella o correggere un documento già predisposto entro un tempo stabilito. La velocità di battitura aiuta, ma l’esattezza di nomi, codici fiscali, importi in euro e scadenze decide gran parte del punteggio, perché un errore su una cifra può cambiare il significato di un atto. Abituatevi a leggere una o due parole davanti alle dita, a riportare le mani sulla riga centrale dopo i numeri e a controllare le parole con accenti e apostrofi, come attività, perché e l’amministrazione, prima di passare alla frase successiva. Cinque minuti di allenamento ogni giorno con testi di ufficio veri costruiscono un ritmo tranquillo, così il giorno della prova non andrete in panico se il testo assegnato sarà più lungo del previsto o se la commissione chiederà anche una formattazione particolare del documento.'
  },
  {
    id: 'italy-concorso-ita-03', passageNumber: 236, title: 'Cinque minuti a duecento battute per il concorso',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'italy-concorso-amministrativo',
    targetExams: ['italy-concorso-amministrativo'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Cinque minuti a duecento battute al minuto significano mille battute pulite, scritte senza lunghe pause e senza perdere accenti, apostrofi, maiuscole e segni di punteggiatura. Il primo minuto sembra leggero, poi le parole lunghe della burocrazia, i nomi degli uffici e le date cominciano a mettere alla prova la concentrazione. Al quinto minuto soltanto il ritmo allenato ogni giorno continua a far muovere le dita con regolarità. Ricordate però come funziona davvero la selezione in Italia, perché non esiste una soglia nazionale unica di battitura per tutti i concorsi pubblici. Ogni bando stabilisce le proprie prove e le proprie regole, e molti concorsi moderni verificano la videoscrittura e l’uso del computer più che la dattilografia pura. Le duecento battute al minuto di questo allenamento sono un obiettivo di pratica, scelto perché rientra nella fascia richiesta di solito per il lavoro amministrativo e perché rende la tastiera uno strumento e non un ostacolo. Cercate di raggiungere duecentocinquanta battute pulite in allenamento, con una precisione di almeno il novantacinque per cento, in modo che la velocità resti sicura anche con l’emozione del giorno della prova. Non guardate i tasti, leggete il testo un poco davanti alle dita, tenete i polsi rilassati e annotate il risultato di ogni sessione, perché i numeri scritti settimana dopo settimana mostrano con chiarezza se state migliorando davvero.'
  },
  {
    id: 'italy-segreteria-ita-04', passageNumber: 237, title: 'Il coadiutore in assemblea e la prova delle battute',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'italy-assemblea-segreteria',
    targetExams: ['italy-assemblea-segreteria'], category: 'Syllabus',
    domain: 'Parliamentary Administration', syllabusTopic: 'Assemblea & Verbali', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Nelle assemblee legislative il lavoro di segreteria sostiene ogni seduta, perché ordini del giorno, emendamenti, verbali e resoconti devono essere pronti, ordinati e corretti prima che i lavori comincino e mentre le discussioni sono ancora in corso. Il coadiutore parlamentare copia testi, prepara fascicoli, aggiorna elenchi e trascrive documenti con una velocità che in un normale ufficio amministrativo sarebbe considerata già molto alta. Un esempio concreto viene dalla selezione dell’Assemblea Regionale Siciliana del duemilaventitré, dove la prova pratica chiedeva di copiare in cinque minuti, su tastiera italiana, un testo di circa milletrecentoquaranta battute, con due tentativi a disposizione e il migliore dei due ritenuto valido. Per completare quel testo nel tempo assegnato serviva un ritmo di circa duecentosettanta battute al minuto, mantenuto senza interruzioni e con pochi errori. Bisogna però dire con chiarezza che quel valore appartiene a quel bando e a quel profilo, perché altre selezioni pubbliche hanno fissato soglie molto più basse e regole di conteggio diverse. In Italia non esiste una soglia nazionale unica di battitura, e il bando resta sempre il documento che decide durata, conteggio delle battute, penalità per gli errori e possibilità di correzione. Chi si allena per questo livello deve lavorare su testi lunghi e formali, con nomi di commissioni, articoli di regolamento, date di seduta e numeri di disegni di legge, perché nella trascrizione parlamentare una cifra scambiata o un nome scritto male possono alterare il senso di un atto ufficiale. La riservatezza è parte del mestiere, insieme alla calma, perché i documenti circolano prima della pubblicazione e devono restare protetti. Allenarsi cinque minuti al giorno a questo ritmo costruisce la resistenza necessaria, ma la qualità vera si vede quando la velocità resta alta anche nell’ultimo minuto, con gli accenti al posto giusto e la punteggiatura completa, come richiedono i verbali che resteranno agli atti per molti anni.'
  },
  {
    id: 'italy-segreteria-ita-05', passageNumber: 238, title: 'Segreteria di direzione, legale e medica ad alta velocità',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'italy-assemblea-segreteria',
    targetExams: ['italy-assemblea-segreteria'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Segreteria & Riservatezza', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'La segreteria di direzione è il punto in cui passano appuntamenti, lettere riservate, verbali di riunione e documenti che spesso devono essere pronti in pochi minuti, senza errori e senza che il contenuto venga conosciuto da chi non deve leggerlo. Negli annunci di lavoro italiani la fascia richiesta per la segreteria di direzione, legale o medica va di solito dalle duecentocinquanta alle trecentocinquanta battute al minuto, mentre per la trascrizione professionale si può arrivare ancora più in alto. Questi valori sono attese dei datori di lavoro e non una soglia nazionale, perché in Italia ogni bando pubblico e ogni annuncio privato stabilisce le proprie regole di selezione e di conteggio. Il lavoro quotidiano richiede molto più della semplice velocità, perché la segretaria o il segretario deve riconoscere i termini giuridici e medici, scrivere correttamente nomi di persone e di società, gestire agende affollate e mantenere la calma quando il telefono squilla mentre una lettera urgente è ancora a metà. Un errore in un importo, in una data di udienza o nel nome di un farmaco può avere conseguenze serie, e per questo la precisione deve restare altissima anche quando il ritmo sale. L’allenamento migliore unisce testi lunghi e realistici, con accenti, apostrofi, sigle e numeri, a una revisione attenta alla fine di ogni sessione, perché correggere con metodo insegna più di dieci minuti di battitura distratta. Chi raggiunge duecentosettantacinque battute pulite al minuto per cinque minuti interi, con una precisione di almeno il novantacinque per cento, possiede una base solida per affrontare selezioni impegnative e giornate di lavoro intense. Resta sempre necessario leggere il bando o l’annuncio esatto, verificare se gli spazi contano nelle battute, come vengono penalizzati gli errori e se la prova comprende anche formattazione, tabelle o dettatura, perché prepararsi sulla prova sbagliata è il modo più sicuro per perdere un’occasione che la velocità da sola avrebbe potuto vincere.'
  },
  {
    id: 'italy-segreteria-ita-06', passageNumber: 239, title: 'Resistenza di cinque minuti a duecentosettantacinque battute',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'italy-assemblea-segreteria',
    targetExams: ['italy-assemblea-segreteria'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Cinque minuti a duecentosettantacinque battute al minuto significano quasi millequattrocento battute pulite, scritte senza pause lunghe e senza perdere nomi, date, accenti, apostrofi e segni di punteggiatura. Il primo minuto sembra leggero, ma nel terzo minuto le parole lunghe dell’amministrazione e i termini giuridici cominciano a mettere alla prova la resistenza delle dita. Nel quinto minuto soltanto il ritmo costruito con l’allenamento quotidiano riesce a tenere insieme velocità e precisione. Ricordate da dove viene questo obiettivo, perché la selezione dell’Assemblea Regionale Siciliana del duemilaventitré chiedeva di copiare in cinque minuti un testo di circa milletrecentoquaranta battute, con due tentativi e il migliore ritenuto valido. Quel ritmo di completamento, circa duecentosettanta battute al minuto, appartiene a quel bando specifico e non è una soglia nazionale italiana, perché ogni amministrazione scrive le proprie regole e altre selezioni hanno chiesto molto meno. Proprio per questo l’allenamento a duecentosettantacinque battute è un margine di sicurezza, utile per assemblee, segreterie di direzione e uffici legali dove i documenti devono essere pronti in fretta e senza errori. Cercate di superare l’obiettivo a casa, con una precisione di almeno il novantacinque per cento, così il giorno della prova la velocità resterà sicura anche con l’emozione e con un testo mai visto prima. Non guardate i tasti, leggete il testo un poco davanti alle dita, riportate le mani sulla riga centrale dopo i numeri e controllate le parole con accento finale, come attività, città e perché, prima di proseguire. Annotate ogni sessione con battute, errori e parole più difficili, perché il registro mostra con onestà dove migliorare, e ricordate che la segreteria più affidabile non è quella più veloce nel primo minuto, ma quella che resta calma, precisa e riservata fino all’ultima riga del documento.'
  }
];
