import { Passage } from '../types';

/**
 * Germany passage batch (28 Dec 2026): 6 original German
 * passages for the seventeenth international country. Honest
 * pattern first: Germany has no single national typing exam.
 * The classic measure is the 10-Minuten-Abschrift counted in
 * Anschläge (keystrokes) per minute with a strict error
 * quotient; IHK chambers and employers set their own values.
 * IHK München's certificate of typing skill, for example,
 * requires at least 1,200 keystrokes in 10 minutes with at
 * most 0.36 percent errors on a PC. Office and
 * Büromanagement employers commonly expect about 200 to 250
 * keystrokes per minute, and legal, court and medical
 * Schreibkraft roles commonly 250 to 350. Practice benchmarks
 * here are site standards: 40 WPM (about 200 Anschläge per
 * minute) for the IHK / Büromanagement profile and 50 WPM
 * (about 250 Anschläge per minute) for the Justiz /
 * Schreibkraft profile, both at 95 percent accuracy over a
 * 5-minute practice format. German copy practice is live now
 * (Latin script with umlauts; a QWERTZ keyboard is
 * recommended). Strictly original practice text.
 */
export const GERMANY_PASSAGES_BATCH: Passage[] = [
  {
    id: 'germany-ihk-deu-01', passageNumber: 204, title: 'Büromanagement und Tastschreiben in Deutschland',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'germany-ihk-tastschreiben',
    targetExams: ['germany-ihk-tastschreiben'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Büromanagement & DIN 5008', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Kaufleute für Büromanagement halten in Deutschland den Büroalltag am Laufen. Sie schreiben Briefe und E-Mails, pflegen Akten und Tabellen, bereiten Besprechungen vor und beantworten Fragen von Kunden und Kollegen in Berlin, München, Hamburg oder Köln. Dafür ist sicheres Tastschreiben im Zehnfingersystem eine Kernfertigkeit. Gezählt wird in Deutschland meist nicht in Wörtern, sondern in Anschlägen pro Minute, und jeder Tastendruck zählt, auch die Leertaste und die Umschalttaste für Großbuchstaben. Eine einheitliche staatliche Tippprüfung gibt es nicht; Kammern, Behörden und Arbeitgeber legen ihre Anforderungen selbst fest. In Stellenanzeigen für Büro und Verwaltung werden häufig zweihundert bis zweihundertfünfzig Anschläge pro Minute erwartet, also etwa vierzig bis fünfzig Wörter. Dazu kommt die Form: Geschäftsbriefe folgen der DIN fünfhundertacht, mit richtiger Anrede, Betreffzeile, Datum und Grußformel. Ein falsches Aktenzeichen, ein vertauschtes Datum oder ein falsch geschriebener Name kann eine Zahlung, eine Frist oder eine Entscheidung verzögern. Üben Sie deshalb nicht nur Tempo, sondern auch Genauigkeit, Umlaute und die Großschreibung aller Hauptwörter. Wer die Grundreihe sicher beherrscht und selten auf die Tastatur schaut, schreibt ruhiger, schneller und mit deutlich weniger Fehlern. Genau diese ruhige Sicherheit erwarten Arbeitgeber, wenn am Morgen viele Vorgänge gleichzeitig auf dem Schreibtisch liegen und jeder Brief fehlerfrei das Haus verlassen muss. Kurze tägliche Übungseinheiten mit echten Bürowörtern, Ortsnamen und höflichen Schlussformeln bringen dabei mehr als seltene lange Sitzungen ohne klaren Plan und ohne Kontrolle der Fehler.'
  },
  {
    id: 'germany-ihk-deu-02', passageNumber: 205, title: 'Die zehn Minuten Abschrift und der Fehlerquotient',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'germany-ihk-tastschreiben',
    targetExams: ['germany-ihk-tastschreiben'], category: 'Syllabus',
    domain: 'Exam Pattern', syllabusTopic: '10-Minuten-Abschrift & Fehlerquotient', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Die klassische Schreibprobe in Deutschland ist die Abschrift über zehn Minuten. Von einer Vorlage wird ein fortlaufender Text abgeschrieben, danach werden die Anschläge gezählt und die Fehler bestimmt. Entscheidend ist der Fehlerquotient: Die Zahl der Fehler wird mit hundert multipliziert und durch die Gesamtzahl der Anschläge geteilt. Schon wenige Fehler können die Note deutlich verschlechtern, deshalb zählt sauberes Schreiben mehr als ein kurzer Sprint. Die Industrie und Handelskammer in München verlangt für ihren Nachweis schreibtechnischer Fertigkeiten mindestens eintausendzweihundert Anschläge in zehn Minuten und am Computer höchstens null Komma sechsunddreißig Prozent Fehler. Das ist eine Untergrenze, kein Ziel für den Beruf, denn im Büro werden meist zweihundert Anschläge pro Minute und mehr erwartet. Trainieren Sie deshalb die volle Zeit ohne Pause und steigern Sie das Tempo nur, solange die Fehlerquote klein bleibt. Lesen Sie immer ein Stück voraus, damit die Finger nicht auf die Augen warten müssen. Kehren Sie nach jedem Griff in die Grundreihe zurück und prüfen Sie Zahlen, Daten und Namen besonders sorgfältig. Wenn ein Fehler passiert, bleiben Sie ruhig, denn Hektik erzeugt fast immer die nächsten Fehler. Am Ende zählt das, was nach zehn Minuten sauber auf dem Bildschirm steht, nicht das schnellste einzelne Wort der ersten Minute. Wer jede Woche eine volle Abschrift schreibt und den Fehlerquotienten ehrlich notiert, sieht den Fortschritt schwarz auf weiß und weiß genau, welche Buchstaben noch Übung brauchen.'
  },
  {
    id: 'germany-ihk-deu-03', passageNumber: 206, title: 'Fünf Minuten Training für das Büro',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'germany-ihk-tastschreiben',
    targetExams: ['germany-ihk-tastschreiben'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Fünf Minuten mit vierzig Wörtern pro Minute bedeuten zweihundert saubere Wörter ohne lange Pause, also ungefähr eintausend Anschläge mit Leerzeichen und Satzzeichen. Die erste Minute fühlt sich leicht an. In der dritten Minute prüfen lange Hauptwörter, Umlaute, Daten und Aktenzeichen die Konzentration. In der fünften Minute trägt nur noch der trainierte Rhythmus die Hände. Denken Sie vor dem Training an die ehrliche Lage: Eine einheitliche staatliche Tippprüfung gibt es in Deutschland nicht, und jede Kammer, Behörde oder Firma legt ihre Anforderungen selbst fest. Die Ausschreibung oder Prüfungsordnung für Ihre genaue Stelle ist deshalb immer die maßgebliche Quelle. Für Büro und Büromanagement werden häufig zweihundert bis zweihundertfünfzig Anschläge pro Minute erwartet, deshalb ist vierzig Wörter pro Minute ein sinnvoller Trainingswert mit mindestens fünfundneunzig Prozent Genauigkeit. Üben Sie die vollen fünf Minuten und zielen Sie auf fünfundvierzig saubere Wörter, damit vierzig auch unter Prüfungsdruck sicher bleibt. Schauen Sie nicht auf die Tasten, denn der Blick nach unten bricht den Rhythmus und verdeckt den kommenden Text. Lesen Sie etwas voraus, halten Sie die Handgelenke locker und prüfen Sie jede Zahl, bevor Sie speichern. So wird aus Übung eine Gewohnheit, die Briefe, Tabellen und Akten im ganzen Arbeitsleben trägt. Notieren Sie nach jedem Training Tempo und Fehlerquote, damit aus Gefühl ein Messwert wird und die nächsten Übungen gezielt die schwachen Stellen stärken.'
  },
  {
    id: 'germany-justiz-deu-01', passageNumber: 207, title: 'Schreibkraft bei Gericht und in der Justiz',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'germany-justiz-schreibkraft',
    targetExams: ['germany-justiz-schreibkraft'], category: 'Syllabus',
    domain: 'Court Administration', syllabusTopic: 'Protokolle & Akten', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Eine Schreibkraft in der Justiz arbeitet dort, wo jedes Wort Folgen haben kann. Sie schreibt Protokolle aus Verhandlungen, fertigt Beschlüsse und Ladungen aus, pflegt Akten und trägt Termine und Fristen in die Register ein. Namen, Aktenzeichen, Paragraphen und Daten müssen exakt stimmen, denn ein vertauschtes Zeichen kann eine Ladung an die falsche Person senden oder eine Frist falsch berechnen. Eine einheitliche staatliche Tippprüfung gibt es auch hier nicht; Gerichte, Staatsanwaltschaften und Kanzleien legen ihre Anforderungen in der jeweiligen Ausschreibung fest, und diese Ausschreibung ist immer die maßgebliche Quelle. In Anzeigen für Justiz, Kanzlei und Assistenz werden häufig zweihundertfünfzig bis dreihundertfünfzig Anschläge pro Minute erwartet, also etwa fünfzig bis siebzig Wörter, bei sehr hoher Genauigkeit. Dazu kommen juristische Fachbegriffe, lange Sätze mit vielen Kommas und die ruhige Ausdauer für lange Diktate. Trainieren Sie deshalb mit förmlichen Texten, mit Paragraphenzeichen, Daten und Eigennamen, bis diese Wörter den Rhythmus der Hände nicht mehr brechen. Lesen Sie voraus, kehren Sie in die Grundreihe zurück und prüfen Sie kritische Angaben, bevor die Datei gespeichert wird. Wer schnell und zugleich exakt schreibt, entlastet Richter, Rechtspfleger und Anwälte und schützt zugleich die Menschen, deren Verfahren von diesen Schriftstücken abhängen. Genauigkeit ist in der Justiz keine Höflichkeit, sondern Teil der Gerechtigkeit selbst, und sie wird Zeile für Zeile am Schreibtisch aufgebaut. Auch die ruhige Stimme am Telefon, der freundliche Empfang der Besucher und die ordentliche Ablage gehören zu diesem Beruf, denn die Justiz lebt vom Vertrauen der Bürger in jeden einzelnen Vorgang. Wer diese Haltung mit sicherem Tastschreiben verbindet, ist in jedem Gericht und in jeder Staatsanwaltschaft eine verlässliche Stütze für das ganze Team.'
  },
  {
    id: 'germany-justiz-deu-02', passageNumber: 208, title: 'Fristen, Schriftsätze und die Kanzlei',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'germany-justiz-schreibkraft',
    targetExams: ['germany-justiz-schreibkraft'], category: 'Syllabus',
    domain: 'Legal Office', syllabusTopic: 'Schriftsätze & Fristenkontrolle', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'In einer Rechtsanwaltskanzlei entscheidet der Kalender über den Erfolg. Rechtsanwalts und Notarfachangestellte schreiben Schriftsätze an Gerichte, bereiten Verträge und Urkunden vor, führen die Fristenkontrolle und halten die Akten der Mandanten in Ordnung. Ein Fristversäumnis kann einen Prozess verlieren, deshalb werden Termine doppelt geprüft und jede Eingabe sorgfältig kontrolliert. Arbeitgeber erwarten in solchen Rollen häufig zweihundertfünfzig bis dreihundertfünfzig Anschläge pro Minute bei sehr hoher Genauigkeit, doch eine einheitliche staatliche Prüfung dahinter gibt es nicht. Jede Kanzlei und jede Behörde setzt ihre eigenen Anforderungen, und die Stellenanzeige für Ihre genaue Stelle bleibt die maßgebliche Quelle. Das Training sollte deshalb Tempo und Prüfung verbinden: Schreiben Sie förmliche Texte mit langen Hauptwörtern, Umlauten, Paragraphen und Daten, und prüfen Sie danach Namen, Beträge in Euro und Aktenzeichen Zeile für Zeile. Sitzen Sie aufrecht, halten Sie die Finger auf der Grundreihe und lesen Sie etwas voraus, damit der nächste Satz bereit ist, wenn der vorige endet. Wenn eine Angabe in der Vorlage unklar ist, fragen Sie nach, statt eine plausible Fassung zu erfinden, denn ein sicher klingender falscher Satz schadet dem Mandanten mehr als eine kurze ehrliche Rückfrage. Ruhiges, exaktes Schreiben mit fünfzig Wörtern pro Minute ist in der Kanzlei eine berufliche Handschrift. Wer Fristen, Namen und Zahlen vor dem Senden prüft, wird in jeder Kanzlei, jedem Notariat und jedem Gericht auffallen, von Hamburg bis München und von Köln bis Leipzig. Dazu gehören auch der höfliche Umgang mit Mandanten am Telefon, die genaue Wiedervorlage offener Vorgänge und die ruhige Ordnung der Akten, damit jeder Kollege jeden Vorgang ohne langes Suchen sofort weiterbearbeiten kann. Diese Verlässlichkeit im Kleinen entscheidet oft darüber, ob eine Kanzlei als gut organisiert gilt.'
  },
  {
    id: 'germany-justiz-deu-03', passageNumber: 209, title: 'Fünf Minuten mit fünfzig Wörtern für die Justiz',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'germany-justiz-schreibkraft',
    targetExams: ['germany-justiz-schreibkraft'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Fünf Minuten mit fünfzig Wörtern pro Minute bedeuten zweihundertfünfzig saubere Wörter, also ungefähr eintausendzweihundertfünfzig Anschläge, geschrieben ohne lange Pause und ohne die Genauigkeit bei Namen, Daten, Aktenzeichen und juristischen Fachbegriffen zu verlieren. Gerichte, Kanzleien und Notariate in Deutschland erwarten häufig zweihundertfünfzig bis dreihundertfünfzig Anschläge pro Minute, weil Protokolle, Schriftsätze und Urkunden unter Termindruck entstehen und trotzdem fehlerfrei sein müssen. Eine einheitliche staatliche Tippprüfung gibt es dahinter nicht, deshalb setzt jede Ausschreibung ihre eigenen Anforderungen, und diese Ausschreibung ist für Ihre Stelle die maßgebliche Quelle. Der Trainingswert hier ist eine Untergrenze, kein Endziel, denn wer auf fünfundfünfzig saubere Wörter trainiert, behält eine Reserve, wenn der Text dicht ist, die Tastatur fremd wirkt oder der Raum angespannt ist. Üben Sie die vollen fünf Minuten und halten Sie die Genauigkeit bei mindestens fünfundneunzig Prozent. Der Blick auf die Tasten bricht den Rhythmus und verdeckt den kommenden Text, genau wie bei einem Diktat, das nicht auf die Schreiberin wartet. Wenn ein Fehler geschieht, bleiben Sie ruhig, denn Hektik erzeugt eine Kette weiterer Fehler. Schreiben Sie weiter, beenden Sie den Text und sehen Sie sich die schwachen Wörter danach an. Nehmen Sie Fachbegriffe, Ortsnamen, Beträge und höfliche Schlussformeln in das Training auf, weil der Beruf genau diese Wörter jede Stunde verlangt. Prüfen Sie am Ende zuerst die Fehlerquote und feiern Sie erst dann das Tempo, denn in der Justiz zählt nur, was der Prüfung standhält. Wiederholen Sie schwache Wörter in kurzen Einheiten, bis sie ohne Nachdenken gelingen, und steigern Sie erst dann wieder die Länge der Texte. So wächst die Ausdauer für lange Protokolle und Schriftsätze, ohne dass die Genauigkeit auf dem Weg verloren geht.'
  }
];
