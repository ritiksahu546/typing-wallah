import { Passage } from '../types';

/**
 * Japan passage batch (28 Dec 2026): 6 original Japanese
 * passages for the nineteenth international country. Honest
 * pattern first: Japan counts typing in characters, not
 * words. The Nihongo Wapro Kentei (Japanese Word-Processing
 * Test, Japan Testing Association, supported by the Ministry
 * of Education) speed test runs ten minutes from a
 * handwritten manuscript: Grade 4 needs 200 characters,
 * Grade 3 needs 300, Pre-2 needs 400, Grade 2 needs 500,
 * Pre-1 needs 600, Grade 1 needs 700 and Shodan needs 800,
 * with one, three or five characters deducted per mistake
 * depending on grade, plus a twenty minute document-making
 * test. The Bunsho Nyuryoku Speed Nintei (Text Input Speed
 * Certification, same association) is a pure ten minute
 * input test: Grade 2 needs 600 net characters and Grade 1
 * needs 1000, with one character deducted per error.
 * Practice benchmarks here are Grade 2 for both profiles.
 * Japanese has no spaces, so practice passages are spaced
 * phrase by phrase (wakachigaki) so the simulator can score
 * them; type the spaces as shown, confirm each IME
 * conversion with Enter first, and remember the real exam
 * text is unspaced. Strictly original text.
 */
export const JAPAN_PASSAGES_BATCH: Passage[] = [
  {
    id: 'japan-wapro-jpn-01', passageNumber: 216, title: '日本語ワープロ検定と速度試験の基準',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'japan-nihongo-wapro-kentei',
    targetExams: ['japan-nihongo-wapro-kentei'], category: 'Syllabus',
    domain: 'Office Administration', syllabusTopic: 'ワープロ検定・速度基準', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '日本語 ワープロ 検定 試験は、 パソコンで 日本語を 速く 正確に 入力し、 決められた 形の ビジネス 文書を 作る 力を 測る 実技の 検定です。 速度 試験では、 手書きの 原稿を 見ながら、 十 分間で できるだけ 多くの 文字を 入力します。 四 級は 二百 文字、 三 級は 三百 文字、 準二 級は 四百 文字、 二 級は 五百 文字が 合格の 基準です。 準一 級は 六百 文字、 一 級は 七百 文字、 初段は 八百 文字 以上を 目指します。 ミスが あると、 級に よって 一 文字から 五 文字まで 減らされるため、 速さと 同じくらい 正確さが 大切です。 二 級では、 一つの ミスに ついて 三 文字が 減らされます。 漢字の 割合は 二十五 パーセントから 三十五 パーセントほどで、 変換の 正確さも 問われます。 速度 試験の ほかに、 表を 含む ビジネス 文書を 二十 分間で 作る 文書 作成 試験も あります。 両方に 合格して、 はじめて その 級に 認定されます。 練習では、 まず 正確に 打つ ことを 心がけ、 変換 ミスを 減らしてから、 少しずつ 速度を 上げていきましょう。 毎日 十 分間の 練習を 続ければ、 指が 自然に 動く ように なります。 原稿を 少し 先まで 読む 習慣も、 速度を 保つ 大切な こつです。 学校や 専門 学校、 パソコン 教室などで 団体 受験する ことが 多く、 社会人は 近くの 実施 団体に 問い合わせるのが 近道です。 履歴書に 書ける 資格として、 二 級 以上を 目指す 人が 多い 試験です。 まずは 三 級から 始めて、 段階的に 上の 級へ 進む 方法も あります。'
  },
  {
    id: 'japan-wapro-jpn-02', passageNumber: 217, title: 'ビジネス文書と変換の正確さ',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'japan-nihongo-wapro-kentei',
    targetExams: ['japan-nihongo-wapro-kentei'], category: 'Syllabus',
    domain: 'Business Documents', syllabusTopic: '文書作成・漢字変換', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '会社で 使う ビジネス 文書には、 決まった 形と 礼儀が あります。 宛名、 日付、 件名、 本文、 結びの 言葉を 正しい 順番で 書き、 数字や 固有名詞は 特に 丁寧に 確認します。 東京、 大阪、 名古屋、 福岡など、 取引先の 住所や 担当者の 名前を 間違えると、 文書 全体の 信頼が 下がってしまいます。 日本語 入力では、 同じ 読みでも 意味の 違う 漢字が 多いため、 変換 候補を 確かめる 習慣が 必要です。 例えば、 対象と 対照、 保障と 保証、 回答と 解答は、 使い分けを 間違えやすい 言葉です。 文書 作成 試験では、 表や 地図を 含む 文書を 二十 分間で 仕上げます。 文字の 大きさ、 行の 間隔、 余白の 取り方まで 見られるため、 ただ 速く 打つだけでは 合格できません。 日ごろから、 会議の 資料や 案内文を 丁寧に 作る 練習を しておくと、 試験 当日も 落ち着いて 作業できます。 保存する 前には、 必ず 一度 読み返し、 誤字や 脱字が ないか 確かめましょう。 正確な 文書は、 読む 人への 思いやりでも あります。 締め切りや 金額など、 数字の 部分は 声に 出して 確認すると、 ミスが 減ります。 こうした 小さな 習慣の 積み重ねが、 事務の 仕事で 信頼される 理由に なります。 敬語の 使い分けも、 文書の 印象を 大きく 左右します。 相手に 合わせた 表現を 選び、 読みやすい 長さの 文に 整えましょう。 添付 ファイルの 名前や、 送付 先の 確認も、 送信 前の 大切な 作業です。 小さな 確認を 怠らない 人が、 大きな 仕事を 任される ように なります。'
  },
  {
    id: 'japan-wapro-jpn-03', passageNumber: 218, title: '十分間で五百文字を目指す練習',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'japan-nihongo-wapro-kentei',
    targetExams: ['japan-nihongo-wapro-kentei'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: '速度・正確さ', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '十 分間で 五百 文字は、 一 分間に 五十 文字の ペースです。 最初の 一 分は 順調でも、 漢字の 多い 文や 数字の 続く 部分で、 手が 止まりやすく なります。 大切なのは、 一定の リズムを 保ち、 変換で 迷っても 長く 止まらない ことです。 分からない 漢字が あっても、 まず 先へ 進み、 後で 見直す 方が、 全体の 文字数は 伸びます。 ただし、 ミス 一つで 三 文字 減らされる 二 級では、 雑な 入力は かえって 損に なります。 練習の 目標は、 六百 文字を 打って、 ミスを 少なく 保つ ことです。 余裕が あれば、 試験 本番で 緊張しても、 合格 基準を 下回りにくく なります。 キーボードを 見ないで 打つ 練習も、 少しずつ 取り入れましょう。 ホーム ポジションに 指を 戻す 習慣が あれば、 長い 文でも 疲れにくく なります。 姿勢を 正しくし、 肩の 力を 抜く ことも、 長時間の 入力では 大切です。 練習の 後には、 文字数と ミスの 数を 記録して、 伸びを 確かめましょう。 数字で 見える 成長は、 次の 練習への 意欲に つながります。 無理を せず、 毎日 続ける ことが、 合格への 一番の 近道です。 試験 当日は、 慣れない キーボードの 場合も あるため、 最初の 一 分は 落ち着いて 打ち始めましょう。 焦って ミスを 重ねるより、 確実な ペースで 進む 方が、 結果は 良く なります。 終わった 後は、 見直しの 時間を 使って、 変換 ミスを 直しましょう。 練習仲間と 文字数を 競い合うのも、 続ける ための 良い 方法です。'
  },
  {
    id: 'japan-bunsho-jpn-01', passageNumber: 219, title: '文章入力スピード認定試験の基準',
    language: 'english', difficulty: 'medium', isPro: false, examId: 'japan-bunsho-nyuryoku-speed',
    targetExams: ['japan-bunsho-nyuryoku-speed'], category: 'Syllabus',
    domain: 'Data Entry', syllabusTopic: '入力速度・認定基準', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '文章 入力 スピード 認定 試験は、 決められた 文章を 十 分間、 そのまま 正確に 入力する 実技 試験です。 結果は、 入力した 文字数から、 ミスの 数だけ 文字を 引いた 正味の 文字数で 認定されます。 六 級は 五十 文字、 五 級は 百 文字、 四 級は 二百五十 文字、 三 級は 三百五十 文字が 基準です。 準二 級は 四百五十 文字、 二 級は 六百 文字、 準一 級は 八百 文字、 一 級は 千 文字 以上です。 さらに 上には、 初段の 千五百 文字と、 特段の 二千 文字が あります。 一 分間に 直すと、 二 級は 六十 文字、 一 級は 百 文字の ペースに なります。 この 試験は、 文書の 形を 作る 力では なく、 純粋な 入力の 速さと 正確さを 測ります。 そのため、 事務や データ 入力の 仕事を 目指す 人が、 自分の 実力を 数字で 示す ために 受ける ことが 多い 試験です。 練習では、 まず ミスを 減らす ことを 優先し、 正確さが 安定してから 速度を 上げましょう。 速く 打っても、 ミスが 多ければ、 正味の 文字数は 伸びません。 毎日 同じ 条件で 練習し、 記録を つける ことが、 上達への 確かな 道です。 試験は 年に 四回 行われるため、 目標の 級を 決めて、 計画的に 準備できます。 個人で 受ける 場合も、 学校や 教室を 通して 受ける 場合も、 基準は 同じです。 自分の 現在の 文字数を 知る ことが、 目標 設定の 第一歩に なります。 まずは 四 級や 三 級の 基準を 安定して 超える ことを 目指しましょう。 上の 級に 進むほど、 必要な 文字数は 大きく 増えていきます。 特段の 二千 文字は、 専門の 入力 仕事に 匹敵する 水準です。 自分の 目標に 合わせて、 無理のない 計画を 立てましょう。'
  },
  {
    id: 'japan-bunsho-jpn-02', passageNumber: 220, title: 'データ入力と数字の正確さ',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'japan-bunsho-nyuryoku-speed',
    targetExams: ['japan-bunsho-nyuryoku-speed'], category: 'Syllabus',
    domain: 'Data Entry', syllabusTopic: '数字・固有名詞', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      'データ 入力の 仕事では、 文章だけでなく、 数字や 記号も 正確に 打つ 必要が あります。 住所、 電話 番号、 金額、 日付などは、 一 桁 間違えるだけで、 大きな 問題に なる ことが あります。 銀行や 役所、 病院や 物流の 現場では、 入力した 情報が そのまま 次の 作業に 使われます。 だからこそ、 速さと 同じくらい、 確認の 習慣が 求められます。 数字の 列を 打つ ときは、 三 桁や 四 桁ごとに 区切って 読むと、 間違いが 減ります。 固有名詞は、 読み方を 確かめてから 変換し、 同じ 名前でも 漢字が 違う 場合が ある ことを 覚えておきましょう。 長時間の 入力では、 目や 肩が 疲れて、 後半に ミスが 増えやすく なります。 こまめに 休憩を 取り、 姿勢を 整える ことも、 正確さを 保つ 工夫です。 文章 入力 スピード 認定 試験の 練習は、 こうした 実務の 基礎を 作るのに 役立ちます。 十 分間 集中して 打ち続ける 力は、 どんな 事務の 仕事でも 生かせます。 練習の ときから、 数字と 漢字の 混ざった 文章を 選び、 実務に 近い 条件で 慣れておきましょう。 その 積み重ねが、 現場で 信頼される 入力 スキルに なります。 入力の 仕事は、 在宅で 働く 人にも 人気が あります。 自宅でも、 正確で 速い 入力が できれば、 仕事の 幅が 広がります。 そのためにも、 資格で 実力を 示せる ことは 大きな 強みに なります。 日々の 練習が、 将来の 選択肢を 増やして くれます。 画面の 明るさや 椅子の 高さなど、 作業 環境を 整える ことも 忘れては いけません。 快適な 環境は、 集中力を 保ち、 ミスを 減らす 助けに なります。'
  },
  {
    id: 'japan-bunsho-jpn-03', passageNumber: 221, title: '十分間で六百文字を目指す練習',
    language: 'english', difficulty: 'hard', isPro: false, examId: 'japan-bunsho-nyuryoku-speed',
    targetExams: ['japan-bunsho-nyuryoku-speed'], category: 'Exam Preparation',
    domain: 'Exam Preparation', syllabusTopic: '速度・正確さ', isSyllabusPassage: true,
    wordCount: 0, charCount: 0,
    content:
      '十 分間で 六百 文字は、 一 分間に 六十 文字、 一 秒間に 一 文字の ペースです。 変換の 操作も 含めると、 指は かなりの 速さで 動き続けなければ なりません。 目標を 達成する こつは、 文節ごとに まとめて 変換し、 候補を 素早く 選ぶ ことです。 一 文字ずつ 変換すると、 時間が かかるうえに、 漢字の 選び間違いも 増えます。 練習では、 七百 文字を 打つ つもりで 速度を 上げ、 ミスを 十 個 以内に 抑える ことを 目指しましょう。 正味 六百 文字に 届けば、 二 級の 基準を 満たします。 さらに 上の 準一 級や 一 級を 目指す 人は、 長い 文章でも ペースを 落とさない 持久力が 必要です。 そのためには、 毎日の 練習で、 疲れにくい 指の 使い方を 身につける ことが 大切です。 キーボードを 見ないで 打てる ように なると、 原稿から 目を 離さずに 済み、 速度も 正確さも 上がります。 最初は 遅くても、 正しい 指使いを 続ければ、 必ず 速く なります。 練習の 記録を グラフに すると、 伸び悩む 時期も、 次の 目標が 見えてきます。 焦らず、 しかし 休まず 続ける ことが、 入力 スキルを 伸ばす 一番の 方法です。 本番では、 周りの 音や 緊張で、 いつもの ペースが 乱れる ことが あります。 練習の ときから、 時間を 計って 本番の ように 打つ 習慣を つけましょう。 終了の 合図まで 手を 止めず、 最後まで 打ち切る ことが 大切です。 練習を 終えたら、 肩や 首を 軽く 動かして、 疲れを 残さない ように しましょう。 体を 大切に する ことも、 長く 続ける ための 条件です。 目標の 級に 合格したら、 次の 級を 目指して、 さらに 練習を 続けましょう。'
  }
];
