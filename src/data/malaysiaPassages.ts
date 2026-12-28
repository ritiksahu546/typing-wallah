import { Passage } from '../types';

/**
 * Malaysia passage batch (28 Dec 2026): 6 original passages (3 Bahasa
 * Melayu in Latin script on a standard QWERTY keyboard, 3 English) for
 * the eleventh international country. Honest pattern: SPA does not set
 * a typing speed to apply for Pembantu Tadbir (Perkeranian/Operasi) N1
 * or Pembantu Setiausaha Pejabat N1. After appointment, the JPA service
 * examination for Pembantu Setiausaha Pejabat asks candidates to take
 * notes at 30 words per minute and type the transcript at 20 words per
 * minute with at most 4 percent errors; Setiausaha Pejabat notes are
 * faster, and Pembantu Tadbir takes the ISAC computer test. Clerical
 * employers commonly expect functional typing around 30 to 40 words per
 * minute. Practice here uses a 30 WPM benchmark at 96 percent accuracy
 * over 5 minutes, above the JPA transcript figure, as a site standard,
 * never as an official SPA cutoff. Strictly original practice text.
 */
export const MALAYSIA_PASSAGES_BATCH: Passage[] = [
  {
    id: 'malaysia-spa-bm-01', passageNumber: 168, title: 'Bahasa Melayu: Pembantu Tadbir di Pejabat Kerajaan',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'malaysia-spa-pembantu-tadbir',
    targetExams: ['malaysia-spa-pembantu-tadbir'], category: 'Syllabus',
    domain: 'Pentadbiran Kerajaan', syllabusTopic: 'Tugas Pembantu Tadbir', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Seorang pembantu tadbir di pejabat kerajaan Malaysia ialah tulang belakang perkhidmatan kaunter dan rekod. Setiap pagi beliau menyemak surat yang diterima, merekodkan nombor rujukan fail, menyediakan minit mesyuarat, dan memastikan dokumen yang diminta oleh pegawai tersedia sebelum mesyuarat bermula. Orang awam yang datang ke kaunter mengharapkan jawapan yang cepat dan tepat, manakala pegawai atasan mengharapkan surat rasmi yang kemas tanpa kesilapan ejaan atau nombor kad pengenalan yang salah. Oleh sebab itu, kemahiran menaip yang pantas dan tepat sangat penting walaupun Suruhanjaya Perkhidmatan Awam tidak menetapkan kelajuan menaip untuk memohon jawatan pembantu tadbir. Selepas dilantik, penjawat awam pula perlu lulus peperiksaan perkhidmatan dan ujian kemahiran komputer yang ditetapkan oleh Jabatan Perkhidmatan Awam. Latihan di sini menggunakan penanda aras tiga puluh patah perkataan seminit dengan ketepatan sembilan puluh enam peratus selama lima minit, iaitu lebih tinggi daripada keperluan transkrip rasmi supaya calon mempunyai margin keselamatan. Berlatihlah dengan surat rasmi, nombor rujukan, tarikh, dan nama jabatan sehingga jari tidak lagi berhenti pada perkataan yang panjang. Baca semula dokumen yang siap sebelum dihantar, kerana kesilapan kecil dalam surat kerajaan boleh melambatkan urusan orang ramai. Ketepatan yang konsisten ialah tanda perkhidmatan awam yang profesional dan dipercayai.'
  },
  {
    id: 'malaysia-spa-bm-02', passageNumber: 169, title: 'Bahasa Melayu: Setiausaha Pejabat dan Nota Mesyuarat',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'malaysia-spa-pembantu-tadbir',
    targetExams: ['malaysia-spa-pembantu-tadbir'], category: 'Syllabus',
    domain: 'Kesetiausahaan', syllabusTopic: 'Nota & Transkrip Mesyuarat', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Setiausaha pejabat menjaga jadual, surat menyurat, dan rahsia mesyuarat bagi pihak ketua jabatan. Dalam peperiksaan perkhidmatan, pembantu setiausaha pejabat perlu mencatat nota pada kelajuan tiga puluh patah perkataan seminit, kemudian menaip transkrip pada dua puluh patah perkataan seminit dengan kesilapan tidak melebihi empat peratus. Bagi setiausaha pejabat yang lebih kanan, catatan nota adalah lebih pantas, tetapi ketepatan transkrip tetap menjadi syarat utama. Di pejabat sebenar, minit mesyuarat mesti siap dengan cepat kerana keputusan yang dicatat akan menjadi arahan kepada bahagian lain. Nama ahli mesyuarat, nombor fail, tarikh tindakan, dan keputusan yang dipersetujui tidak boleh tersilap. Oleh itu latihan menaip perlu menggabungkan kelajuan dengan disiplin menyemak. Berlatihlah menaip petikan rasmi selama lima minit penuh, kira kesilapan dengan jujur, dan kekalkan ketepatan sekurang kurangnya sembilan puluh enam peratus. Duduk dengan postur yang betul, letakkan jari pada baris utama papan kekunci, dan baca sedikit ke hadapan supaya ayat seterusnya sudah bersedia apabila jari selesai menaip ayat semasa. Apabila kesilapan berlaku, jangan panik kerana panik akan menghasilkan lebih banyak kesilapan. Teruskan dengan tenang, selesaikan petikan, dan kaji perkataan yang lemah selepas itu. Setiausaha yang tenang, pantas, dan tepat ialah aset yang sangat dihargai dalam perkhidmatan awam Malaysia.'
  },
  {
    id: 'malaysia-spa-bm-03', passageNumber: 170, title: 'Bahasa Melayu: Perkhidmatan Kaunter dan Rekod Digital',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'malaysia-spa-pembantu-tadbir',
    targetExams: ['malaysia-spa-pembantu-tadbir'], category: 'Syllabus',
    domain: 'Perkhidmatan Awam', syllabusTopic: 'Kaunter & Rekod Digital', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Perkhidmatan kerajaan Malaysia kini banyak bergerak dalam talian, tetapi kaunter fizikal masih menjadi tempat orang ramai menyelesaikan urusan yang rumit. Pegawai kaunter menyemak dokumen asal, memasukkan maklumat ke dalam sistem, mencetak resit, dan menerangkan langkah seterusnya dengan sopan. Satu digit nombor kad pengenalan yang salah, nama yang tersilap eja, atau alamat yang tidak lengkap boleh menyebabkan permohonan ditolak dan pelanggan terpaksa datang semula. Oleh sebab itu, majikan dan jabatan kerajaan menghargai kakitangan yang boleh menaip dengan pantas tanpa mengorbankan ketepatan. Ujian kemahiran komputer dan peperiksaan perkhidmatan menguji keupayaan ini selepas pelantikan, manakala latihan awal membantu calon bersedia sebelum hari ujian. Berlatihlah dengan nama orang, nama tempat di Malaysia, nombor telefon, tarikh, dan istilah rasmi sehingga semuanya terasa biasa pada jari. Kekalkan mata pada petikan, kembalikan jari ke baris utama, dan semak angka penting sebelum menekan butang hantar. Kelajuan tiga puluh patah perkataan seminit dengan ketepatan yang tinggi sudah cukup untuk kebanyakan kerja kaunter, tetapi margin tambahan memberi keyakinan apabila barisan pelanggan panjang. Setiap rekod digital yang tepat menjimatkan masa orang ramai dan membina kepercayaan terhadap perkhidmatan awam. Itulah sebabnya latihan menaip yang berdisiplin tetap relevan walaupun sistem semakin canggih.'
  },
  {
    id: 'malaysia-spa-eng-04', passageNumber: 171, title: 'The Administrative Assistant in Putrajaya',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'malaysia-spa-pembantu-tadbir',
    targetExams: ['malaysia-spa-pembantu-tadbir'], category: 'Syllabus',
    domain: 'Public Administration', syllabusTopic: 'Pembantu Tadbir Duties', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'An administrative assistant in a Malaysian government office keeps the machinery of public service moving. Letters are registered, files are tracked, meeting minutes are prepared, and members of the public at the counter expect clear answers without a long wait. The Public Service Commission does not set a typing speed simply to apply for the clerical assistant post, but the work itself is typing all day: official letters in Bahasa Melayu, emails in English, records in digital systems, and reports for senior officers. After appointment, service examinations and computer competency tests check that an officer can actually do this work accurately. Employers therefore value functional typing of around thirty to forty words per minute, even when the advertisement does not print a figure. Practice here uses thirty words per minute at ninety six percent accuracy over five minutes, a benchmark above the official transcript requirement so that a safety margin exists under examination pressure. Train on official vocabulary, file references, dates, and Malaysian place names until they no longer break the rhythm of the hands. Proofread every finished document before it leaves the desk, because a small error in an official letter can delay a citizen application for weeks. Steady accuracy is the professional signature of a trusted public servant.'
  },
  {
    id: 'malaysia-spa-eng-05', passageNumber: 172, title: 'Official Letters in Two Languages',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'malaysia-spa-pembantu-tadbir',
    targetExams: ['malaysia-spa-pembantu-tadbir'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'Bilingual Correspondence', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Malaysia works in two languages at once. A circular may be issued in Bahasa Melayu, a reply drafted in English, and a meeting conducted in a mixture of both before lunch. Clerical assistants and office secretaries move between these worlds every day, preparing letters, formatting reports, updating registers, and answering correspondence for officers in ministries, state offices, and local authorities. Bahasa Melayu uses the same Latin alphabet and the same QWERTY keyboard as English, which is good news for the learner: one set of finger skills serves both languages. The vocabulary is different, with long affixed words that reward rhythm over force, while English brings its own spelling traps. Training should therefore alternate between the two languages instead of treating one as an afterthought. Practise full five minute passages, count errors honestly, and keep accuracy at ninety six percent or better, matching the four percent error allowance in the service examination transcript. Sit upright, read slightly ahead of the fingers, and return to the home row after every reach. When a mistake occurs, continue calmly and review the weak words afterwards. An officer who types both languages cleanly at thirty words per minute is ready for the counter, the meeting room, and the examination hall alike.'
  },
  {
    id: 'malaysia-spa-eng-06', passageNumber: 173, title: 'Five Minutes at Thirty Words',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'malaysia-spa-pembantu-tadbir',
    targetExams: ['malaysia-spa-pembantu-tadbir'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: 'Speed & Accuracy', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'Five minutes at thirty words per minute means one hundred and fifty clean words without a long pause. The first minute usually feels easy. By the third minute, file numbers, dates, long Malay words, and English terms begin to test concentration. By the fifth minute, only trained rhythm keeps the hands accurate. The official service examination transcript asks for twenty words per minute with at most four percent errors, so training at thirty builds a margin that survives examination nerves. Practise the full five minutes, in Bahasa Melayu and in English, and keep accuracy at ninety six percent or better. Looking down at the keyboard breaks rhythm and hides the coming text, exactly as it would while a citizen waits at the counter. When a mistake occurs, do not panic, because panic creates a cluster of further mistakes. Continue calmly, finish the passage, and review the weak words afterwards. Remember the honest position: the commission does not set a typing speed to apply for the clerical post, so this benchmark is preparation, not a gate. Verify the requirement in your own advertisement and service examination syllabus. Build the margin in practice, learn the vocabulary of the department you hope to join, and let clean accuracy become the habit that carries through letters, minutes, registers, and daily records in any office across Malaysia.'
  }
];
