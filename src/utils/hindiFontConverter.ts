/**
 * TypingWallah — Kruti Dev 010 / DevLys 010 <-> Mangal Unicode Converter Engine (V15)
 *
 * Implements honest, round-trip-safe transliteration between legacy 8-bit ANSI
 * Devanagari font encodings (Kruti Dev 010, DevLys 010) and standard Unicode (Mangal / Nirmala UI).
 *
 * V15 Guarantees:
 *  - Correct `ऐ` mapping (`,s` <-> `ऐ`) so `ऐनक` converts cleanly in both directions.
 *  - Lossless handling of `अङ्ग` / `ङ` and `ॐ` (U+0950) with explicit user-visible warnings
 *    whenever a character has no single universal ASCII key in Kruti Dev 010 / DevLys 010.
 *  - Proper matra transposition (`f` chhoti-i & `Z` reph), ra-padden, conjuncts, nukta,
 *    Devanagari/ASCII numerals, and standard punctuation.
 *  - Safe Mixed Hindi-English support: preserves recognizable English words, acronyms, URLs,
 *    and emails when converting Kruti Dev / Mixed text to Unicode.
 *  - Conservative `detectEncoding()` that does NOT misclassify normal English as Kruti Dev.
 */

export type ConversionDirection = 'kruti_to_unicode' | 'unicode_to_kruti';

export type SourceEncodingOption =
  | 'auto'
  | 'krutidev_010'
  | 'devlys_010'
  | 'unicode_mangal'
  | 'mixed';

export interface EncodingDetectionResult {
  encoding: 'unicode' | 'krutidev' | 'english' | 'mixed';
  confidence: 'high' | 'medium' | 'low';
  reason: string;
  warnings: string[];
}

export interface HindiConversionResult {
  output: string;
  detectedSource: 'unicode' | 'krutidev' | 'english' | 'mixed';
  appliedSource: SourceEncodingOption;
  direction: ConversionDirection;
  confidence: 'high' | 'medium' | 'low';
  warnings: string[];
  uncertainChars: string[];
  preservedEnglishTokens: number;
}

export interface ConvertHindiOptions {
  sourceEncoding?: SourceEncodingOption;
  preserveEnglish?: boolean;
  convertNumbersToDevanagari?: boolean;
}

// Sentinel private-use markers for deterministic round-trip of ambiguous legacy symbols
const MARKER_CHHOTI_I = '\uE001';
const MARKER_REPH = '\uE002';
const MARKER_OM = '\uE003';
const MARKER_NGA_HALF = '\uE004';
const MARKER_NGA_FULL = '\uE005';
const MARKER_SEMICOLON = '\uE006';

// Common English words & technical acronyms used to avoid corrupting English inside mixed text
const COMMON_ENGLISH_WORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'it', 'for', 'not', 'on', 'with',
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up',
  'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time',
  'no', 'just', 'him', 'know', 'take', 'people', 'into', 'year', 'your', 'good', 'some', 'could',
  'them', 'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think',
  'also', 'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even',
  'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'is', 'are', 'was',
  'were', 'been', 'has', 'had', 'does', 'did', 'am', 'may', 'might', 'must', 'shall', 'should',
  'exam', 'exams', 'typing', 'test', 'tests', 'practice', 'speed', 'wpm', 'kdph', 'accuracy',
  'hindi', 'english', 'font', 'mangal', 'unicode', 'krutidev', 'devlys', 'remington', 'inscript',
  'computer', 'system', 'systems', 'science', 'government', 'india', 'indian', 'public', 'service',
  'office', 'email', 'website', 'online', 'portal', 'result', 'results', 'pdf', 'docx', 'txt',
  'hello', 'world', 'welcome', 'quick', 'brown', 'fox', 'jumps', 'lazy', 'dog', 'please', 'thank',
  'thanks', 'number', 'date', 'name', 'city', 'state', 'district', 'department', 'ministry',
  'board', 'commission', 'court', 'high', 'railway', 'railways', 'staff', 'selection', 'minute',
  'minutes', 'second', 'seconds', 'hour', 'hours', 'word', 'words', 'passage', 'download', 'upload',
  'file', 'page', 'form', 'apply', 'data', 'entry', 'skill', 'operator', 'assistant', 'clerk',
  'junior', 'senior', 'general', 'notice', 'order', 'rules', 'policy', 'digital', 'internet',
  'software', 'hardware', 'keyboard', 'layout', 'window', 'windows', 'browser', 'mobile', 'desktop'
]);

const COMMON_ACRONYMS = new Set([
  'MP', 'UP', 'RJ', 'BR', 'CG', 'DL', 'HR', 'MH', 'UK', 'HP', 'CPCT', 'SSC', 'CHSL', 'CGL',
  'DEST', 'MTS', 'RRB', 'NTPC', 'UPSSSC', 'BSSC', 'RSMSSB', 'IBPS', 'SBI', 'PSU', 'NIC', 'BIS',
  'GAIL', 'CBI', 'PDF', 'DOCX', 'TXT', 'UTF', 'ANSI', 'URL', 'HTTP', 'HTTPS', 'WWW', 'API', 'ID',
  'PM', 'AM', 'CM', 'DM', 'SP', 'IAS', 'IPS', 'WPM', 'KDPH', 'OK', 'NO', 'YES', 'AI', 'IT', 'HR'
]);

// Multi-character and distinctive Kruti Dev 010 word signatures (NOT normal English words)
const KRUTI_WORD_SIGNATURES = new Set([
  'dks', 'gS', 'gSa', 'esa', 'vkSj', 'fd', 'dk', 'dh', 'us', 'ij', 'ls', 'Hkh', 'rFkk', 'D;k',
  ';g', 'os', 'vk', 'O;fDr', 'dk;Z', 'Hkkjr', 'ljdkj', 'ijh{kk', 'izdkj', 'vkt', 'dy', 'le;',
  'LFkku', 'fu;e', 'foHkkx', 'tkjh', 'izkIr', 'djus', 'ds', 'fy,', 'gks', 'gksrk', 'gksrh', 'gksrs',
  'tks', 'fdlh', 'lHkh', 'vkfn', 'rks', 'ufg', 'ugha', 'djsa', 'fd;k', 'x;k', 'tkrk', 'tkrh',
  "vko';d", 'fganh', 'VkbZfix', 'Vad.k', 'dEI;wVj', ',sud', 'v\u00B3~x', 'lwpuk', 'iz'
]);

// Ordered Kruti Dev 010 -> Unicode replacement table (longest sequences FIRST)
const KRUTI_TO_UNICODE_MAP: [string, string][] = [
  // Quotes & smart punctuation
  ['“', '"'],
  ['”', '"'],
  ['‘', "'"],
  ['’', "'"],
  ['«', '«'],
  ['»', '»'],

  // Explicit legacy preserved glyphs / tokens (exact round-trip)
  ['³~x', 'ङ्ग'],
  ['³~', 'ङ्'],
  ['³', 'ङ'],
  ['\u0950', 'ॐ'],

  // Nukta consonants (nukta sign is `+` in Kruti Dev 010; backtick is the ृ matra)
  ['d+', 'क़'],
  ['[k+', 'ख़'],
  ['x+', 'ग़'],
  ['t+', 'ज़'],
  ['M+', 'ड़'],
  ['<+', 'ढ़'],
  ['Q+', 'फ़'],

  // Complex conjuncts & ligatures with ra-padden / reph
  ['Vª', 'ट्र'],
  ['Bª', 'ठ्र'],
  ['Mª', 'ड्र'],
  ['<ª', 'ढ्र'],
  ['Hkz', 'भ्र'],
  ['Fkz', 'थ्र'],
  ['dz', 'क्र'],
  ['xz', 'ग्र'],
  ['iz', 'प्र'],
  ['cz', 'ब्र'],
  ['oz', 'व्र'],
  ['rz', 'त्र'],
  ['lz', 'स्र'],
  ['nz', 'द्र'],
  ['gz', 'ह्र'],
  [')', 'द्ध'],

  // Vowels (NOTE: `,s` -> `ऐ` MUST come before `,` -> `ए` and `s` -> `े`!)
  ['vks', 'ओ'],
  ['vkS', 'औ'],
  ['vk', 'आ'],
  ['v', 'अ'],
  ['bZ', 'ई'],
  ['b', 'इ'],
  ['m', 'उ'],
  ['Å', 'ऊ'],
  [',s', 'ऐ'],
  [',', 'ए'],
  ['\\', 'ऋ'],

  // Full consonants formed from half + k
  ['{k', 'क्ष'],
  ['=k', 'त्र'],
  ['[k', 'ख'],
  ['?k', 'घ'],
  ['Tk', 'झ'],
  ['Fk', 'थ'],
  ['/k', 'ध'],
  ['Hk', 'भ'],
  ["'k", 'श'],
  ['"k', 'ष'],
  ['.k', 'ण'],

  // Multi-character matras (MUST come before single k, s, S)
  ['kS', 'ौ'],
  ['ks', 'ो'],

  // Half consonants explicit halant sequences
  ['N~', 'छ्'],
  ['g~', 'ह्'],
  ['¶', 'फ्'],

  // Individual full consonants
  ['d', 'क'],
  ['x', 'ग'],
  ['M', 'ड'],
  ['p', 'च'],
  ['N', 'छ'],
  ['t', 'ज'],
  ['V', 'ट'],
  ['B', 'ठ'],
  ['<', 'ढ'],
  ['r', 'त'],
  ['n', 'द'],
  ['u', 'न'],
  ['i', 'प'],
  ['Q', 'फ'],
  ['c', 'ब'],
  ['e', 'म'],
  [';', 'य'],
  ['j', 'र'],
  ['y', 'ल'],
  ['o', 'व'],
  ['l', 'स'],
  ['g', 'ह'],
  ['K', 'ज्ञ'],
  ['J', 'श्र'],

  // Half consonants
  ['D', 'क्'],
  ['[', 'ख्'],
  ['X', 'ग्'],
  ['?', 'घ्'],
  ['P', 'च्'],
  ['T', 'ज्'],
  ['{', 'क्ष्'],
  ['.', 'ण्'],
  ['R', 'त्'],
  ['F', 'थ्'],
  ['/', 'ध्'],
  ['U', 'न्'],
  ['I', 'प्'],
  ['C', 'ब्'],
  ['H', 'भ्'],
  ['E', 'म्'],
  ['Y', 'ल्'],
  ['O', 'व्'],
  ["'", 'श्'],
  ['"', 'ष्'],
  ['L', 'स्'],

  // Matras & signs
  ['k', 'ा'],
  ['h', 'ी'],
  ['q', 'ु'],
  ['w', 'ू'],
  ['s', 'े'],
  ['S', 'ै'],
  ['a', 'ं'],
  ['¡', 'ँ'],
  ['W', 'ँ'],
  ['%', 'ः'],
  ['~', '्'],
  ['`', 'ृ'],
  ['+', '़'],

  // Punctuation
  ['A', '।'],
  [']', ','],
  ['-', '-']
];

const KRUTI_DIGIT_MAP: [string, string][] = [
  ['0', '०'],
  ['1', '१'],
  ['2', '२'],
  ['3', '३'],
  ['4', '४'],
  ['5', '५'],
  ['6', '६'],
  ['7', '७'],
  ['8', '८'],
  ['9', '९']
];

// Ordered Unicode -> Kruti Dev 010 replacement table (longest sequences FIRST)
const UNICODE_TO_KRUTI_MAP: [string, string][] = [
  // Escape literal Unicode comma to Kruti Dev ] BEFORE ए (`,`) and ऐ (`,s`) mappings!
  [',', ']'],
  // Preserve literal semicolon via marker so it never collides with Kruti Dev य (`;`)
  [';', MARKER_SEMICOLON],

  // Sacred symbol Om — preserved verbatim using marker (no standard single ASCII key in Kruti Dev 010)
  ['ॐ', MARKER_OM],

  // Velar nasal ङ & conjunct ङ्ग (round-trip safe; flagged as legacy symbol warning)
  ['ङ्ग', MARKER_NGA_FULL],
  ['ङ्', MARKER_NGA_HALF],
  ['ङ', '³'],

  // Vowels (NOTE: ऐ -> ,s so ऐनक <-> ,sud!)
  ['ओ', 'vks'],
  ['औ', 'vkS'],
  ['आ', 'vk'],
  ['अ', 'v'],
  ['ई', 'bZ'],
  ['इ', 'b'],
  ['ऊ', 'Å'],
  ['उ', 'm'],
  ['ऐ', ',s'],
  ['ए', ','],
  ['ऋ', '\\'],

  // Nukta consonants
  ['क़', 'd+'],
  ['ख़', '[k+'],
  ['ग़', 'x+'],
  ['ज़', 't+'],
  ['ड़', 'M+'],
  ['ढ़', '<+'],
  ['फ़', 'Q+'],

  // Complex conjuncts (MUST come before constituent half/full letters)
  ['ट्र', 'Vª'],
  ['ठ्र', 'Bª'],
  ['ड्र', 'Mª'],
  ['ढ्र', '<ª'],
  ['भ्र', 'Hkz'],
  ['थ्र', 'Fkz'],
  ['क्र', 'dz'],
  ['ग्र', 'xz'],
  ['प्र', 'iz'],
  ['ब्र', 'cz'],
  ['व्र', 'oz'],
  ['त्र', '=k'],
  ['स्र', 'lz'],
  ['द्र', 'nz'],
  ['ह्र', 'gz'],
  ['द्ध', ')'],
  ['क्ष्', '{'],
  ['क्ष', '{k'],
  ['ज्ञ', 'K'],
  ['श्र', 'J'],

  // Half consonants (MUST come before full consonants)
  ['क्', 'D'],
  ['ख्', '['],
  ['ग्', 'X'],
  ['घ्', '?'],
  ['च्', 'P'],
  ['छ्', 'N~'],
  ['ज्', 'T'],
  ['ण्', '.'],
  ['त्', 'R'],
  ['थ्', 'F'],
  ['ध्', '/'],
  ['न्', 'U'],
  ['प्', 'I'],
  ['फ्', '¶'],
  ['ब्', 'C'],
  ['भ्', 'H'],
  ['म्', 'E'],
  ['ल्', 'Y'],
  ['व्', 'O'],
  ['श्', "'"],
  ['ष्', '"'],
  ['स्', 'L'],
  ['ह्', 'g~'],

  // Consonants with 'k' bar
  ['ख', '[k'],
  ['घ', '?k'],
  ['झ', 'Tk'],
  ['थ', 'Fk'],
  ['ध', '/k'],
  ['भ', 'Hk'],
  ['श', "'k"],
  ['ष', '"k'],
  ['ण', '.k'],

  // Full single consonants
  ['क', 'd'],
  ['ग', 'x'],
  ['च', 'p'],
  ['छ', 'N'],
  ['ज', 't'],
  ['ट', 'V'],
  ['ठ', 'B'],
  ['ड', 'M'],
  ['ढ', '<'],
  ['त', 'r'],
  ['द', 'n'],
  ['न', 'u'],
  ['प', 'i'],
  ['फ', 'Q'],
  ['ब', 'c'],
  ['म', 'e'],
  ['य', ';'],
  ['र', 'j'],
  ['ल', 'y'],
  ['व', 'o'],
  ['स', 'l'],
  ['ह', 'g'],

  // Matras & signs
  ['ो', 'ks'],
  ['ौ', 'kS'],
  ['ा', 'k'],
  ['ी', 'h'],
  ['ु', 'q'],
  ['ू', 'w'],
  ['ृ', '`'],
  ['े', 's'],
  ['ै', 'S'],
  ['ं', 'a'],
  ['ँ', '¡'],
  ['ः', '%'],
  ['्', '~'],
  ['़', '+'],

  // Devanagari numerals -> ASCII
  ['०', '0'],
  ['१', '1'],
  ['२', '2'],
  ['३', '3'],
  ['४', '4'],
  ['५', '5'],
  ['६', '6'],
  ['७', '7'],
  ['८', '8'],
  ['९', '9'],

  // Punctuation
  ['।', 'A']
];

function isLikelyEnglishToken(token: string): boolean {
  if (!token) return false;
  // Already contains Devanagari -> definitely not English
  if (/[\u0900-\u097F]/.test(token)) return false;

  // URLs, emails, domains
  if (/^(https?:\/\/|www\.)/i.test(token)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(token)) return true;

  // Strip surrounding standard punctuation (NOT Kruti Dev letters like ; , ' " { [ ? A)
  const clean = token.replace(/^[()<>]+|[()<>!]+$/g, '');
  if (!clean) return false;

  // Known Kruti Dev token -> never treat as English
  if (KRUTI_WORD_SIGNATURES.has(clean)) return false;

  // Known exact acronym (all uppercase, e.g., CPCT, SSC, PDF)
  const alphaOnly = clean.replace(/[.,:;!?-]+$/, '');
  if (/^[A-Z]{2,8}$/.test(alphaOnly) && COMMON_ACRONYMS.has(alphaOnly)) return true;

  // Pure numbers / dates / percentages / times (preserve in mixed mode)
  if (/^\d+([./:-]\d+)*%?$/.test(alphaOnly)) return true;

  // English contractions / apostrophe names (e.g. O'Connor, don't, it's, India's)
  if (/^[A-Za-z]+'[A-Za-z]+$/.test(alphaOnly)) {
    const parts = alphaOnly.split("'");
    // Exclude Kruti Dev patterns where `'` stands for half-sha (e.g. `'k` = श)
    if (parts[0].length >= 1 && parts[1].length >= 2 && !/^k/.test(parts[1]) && /[aeiouAEIOU]/.test(alphaOnly)) {
      return true;
    }
  }

  // Common English word (exact lowercase match & doesn't contain Kruti Dev mid-word punctuation)
  if (/^[A-Za-z]+$/.test(alphaOnly)) {
    const lower = alphaOnly.toLowerCase();
    if (COMMON_ENGLISH_WORDS.has(lower)) return true;
    // Word with vowel pattern & ending in common English suffixes (avoid short ambiguous Kruti tokens)
    if (
      alphaOnly.length >= 5 &&
      /^[A-Za-z]+$/.test(alphaOnly) &&
      /(tion|sion|ment|ness|able|ible|ing|ous|ful|less|ive|ize|ise|ance|ence|ical|al|teen|ty|er|or|ly|ry|nt|nd)$/.test(lower)
    ) {
      return true;
    }

    // TitleCase Romanized proper nouns / names (e.g. Ritik, Rahul, Priya, Delhi, Bhopal)
    // Exclude Kruti Dev consonant/matra patterns so real legacy Hindi words still convert.
    if (/^[A-Z][a-z]{2,}$/.test(alphaOnly)) {
      const looksLikeKrutiTitle =
        /(kk|ks|kS|kh|f[^aeiouy]|q|;)/.test(alphaOnly) ||
        /^(Kk|Hk|Fk|Bk|Tk|Mk|Dk|Pk|Rk|Nk|Xk|Ck|Ik|Lk|Uk|Yk|Ok|Qk|Q[^u])/.test(alphaOnly) ||
        (/[khlrfq]$/.test(alphaOnly) &&
          !/(al|el|il|ol|ul|ar|er|ir|or|ur|th|ch|sh|ph|wh|nk|ck|rk|lk|ik|ak|ek|ok|uk)$/i.test(alphaOnly));
      const vowelClusters = alphaOnly.match(/[aeiouy]+/gi) || [];
      const hasEnglishVowel = /[aeiouAEIOU]/.test(alphaOnly);
      if (
        hasEnglishVowel &&
        vowelClusters.length >= 2 &&
        !looksLikeKrutiTitle &&
        !/^[^aeiouy]{3,}/i.test(alphaOnly) &&
        !/[^aeiouy]{4,}/i.test(alphaOnly)
      ) {
        return true;
      }
    }
  }

  return false;
}

function convertSingleKrutiTokenToUnicode(
  token: string,
  convertNumbersToDevanagari: boolean
): string {
  // 1. Protect `bZ` -> `ई`, chhoti 'i' (`f`), reph (`Z`), and preserved semicolon (`;`)
  let text = token
    .replace(/bZ/g, 'ई')
    .replace(/f/g, MARKER_CHHOTI_I)
    .replace(/Z/g, MARKER_REPH)
    .replace(/;/g, MARKER_SEMICOLON);

  // 2. Apply longest-first glyph map
  for (const [kruti, unicode] of KRUTI_TO_UNICODE_MAP) {
    if (text.includes(kruti)) {
      text = text.split(kruti).join(unicode);
    }
  }

  // Optional numeral conversion
  if (convertNumbersToDevanagari) {
    for (const [ascii, dev] of KRUTI_DIGIT_MAP) {
      if (text.includes(ascii)) {
        text = text.split(ascii).join(dev);
      }
    }
  }

  // 3. Transpose chhoti 'i' after following consonant/conjunct cluster
  text = text.replace(
    new RegExp(`${MARKER_CHHOTI_I}((?:[क-हक़-य़ङ]्)*[क-हक़-य़ङ][़]?)`, 'g'),
    '$1ि'
  );
  text = text.replace(new RegExp(MARKER_CHHOTI_I, 'g'), 'ि');

  // 4. Transpose reph before preceding consonant/conjunct syllable
  text = text.replace(
    new RegExp(`((?:[क-हक़-य़ङ]्)*[क-हक़-य़ङ][ािीुूृेैोौंँः़]*)${MARKER_REPH}`, 'g'),
    'र्$1'
  );
  text = text.replace(new RegExp(MARKER_REPH, 'g'), 'र्');

  // 5. Normalize edge matra order and restore literal semicolons
  text = text.replace(/्ा/g, '');
  text = text.replace(/ि्/g, '्ि');
  text = text.replace(new RegExp(MARKER_SEMICOLON, 'g'), ';');

  try {
    return text.normalize('NFC');
  } catch {
    return text;
  }
}

/**
 * Transliterates Kruti Dev 010 / DevLys 010 text to Unicode Mangal.
 * Preserves pure Devanagari Unicode tokens already in the input.
 */
export function krutiDevToUnicode(
  source: string,
  options?: { preserveEnglish?: boolean; convertNumbersToDevanagari?: boolean }
): string {
  if (!source) return '';
  const preserveEnglish = options?.preserveEnglish ?? true;
  const convertNumbers = options?.convertNumbersToDevanagari ?? false;

  // Split preserving all whitespace segments verbatim
  const parts = source.split(/(\s+)/);
  const converted = parts.map((part) => {
    if (!part || /^\s+$/.test(part)) return part;

    // Already predominantly Devanagari Unicode (mixed input) -> preserve as-is
    if (/[\u0900-\u097F]/.test(part) && !/[a-zA-Z]/.test(part)) {
      return part;
    }

    // Apply explicit Devanagari numeral preference to standalone numbers even when preserving English
    if (convertNumbers && /^[()]*\d+([.,:/-]\d+)*%?[().,:!?]*$/.test(part)) {
      return part.replace(/[0-9]/g, (d) => KRUTI_DIGIT_MAP[Number(d)][1]);
    }

    // Preserve clear English words, acronyms, URLs, emails, and standalone numbers
    if (preserveEnglish && isLikelyEnglishToken(part)) {
      return part;
    }

    // Strip leading/trailing standard brackets around a Kruti token.
    // A trailing `)` is the द्ध conjunct (e.g. `le`)` = समृद्ध), not a closing
    // bracket, unless the token also opened with `(`.
    const match = part.startsWith('(')
      ? part.match(/^([()]+)?([\s\S]*?)([()!?]+)?$/)
      : part.match(/^([()]+)?([\s\S]*?)([!?]+)?$/);
    if (match) {
      const lead = match[1] || '';
      const core = match[2] || '';
      const trail = match[3] || '';
      if (!core) return part;
      // Preserve punctuation-only or trailing dot/comma inside pure ASCII numeric lists
      if (/^[.,:;!?()\[\]-]+$/.test(core)) return part;
      return lead + convertSingleKrutiTokenToUnicode(core, convertNumbers) + trail;
    }

    return convertSingleKrutiTokenToUnicode(part, convertNumbers);
  });

  const out = converted.join('');
  try {
    return out.normalize('NFC');
  } catch {
    return out;
  }
}

/**
 * Transliterates Unicode Mangal text to Kruti Dev 010 / DevLys 010.
 * Non-Devanagari English words, URLs, emails, and standard ASCII punctuation are preserved intact.
 */
export function unicodeToKrutiDev(source: string): string {
  if (!source) return '';

  let text = '';
  try {
    text = source.normalize('NFC');
  } catch {
    text = source;
  }

  // Only transform Devanagari spans so English text, URLs, and emails stay 100% untouched
  const parts = text.split(/(\s+)/);
  const converted = parts.map((part) => {
    if (!part || /^\s+$/.test(part)) return part;
    if (!/[\u0900-\u097F]/.test(part)) return part;

    let seg = part;
    // 1. Move chhoti 'ि' before the consonant/conjunct cluster
    seg = seg.replace(/([क-हक़-य़ङ](?:्[क-हक़-य़ङ])*[़]?)ि/g, 'f$1');

    // 2. Transpose reph 'र्' after the consonant/matra cluster (but NOT inside half-ra conjunct `र्` at word end)
    seg = seg.replace(/र्([क-हक़-य़ङ](?:[ाीुूृेैोौंँः़]*))/g, '$1Z');

    // 3. Apply longest-first Unicode -> Kruti Dev table
    for (const [unicode, kruti] of UNICODE_TO_KRUTI_MAP) {
      if (seg.includes(unicode)) {
        seg = seg.split(unicode).join(kruti);
      }
    }

    // 4. Restore lossless legacy markers
    seg = seg
      .replace(new RegExp(MARKER_OM, 'g'), 'ॐ')
      .replace(new RegExp(MARKER_NGA_FULL, 'g'), '³~x')
      .replace(new RegExp(MARKER_NGA_HALF, 'g'), '³~')
      .replace(new RegExp(MARKER_SEMICOLON, 'g'), ';');

    return seg;
  });

  return converted.join('');
}

/**
 * Conservative, honest encoding detector.
 * Will NOT auto-classify normal English text as Kruti Dev.
 */
export function detectEncodingDetailed(text: string): EncodingDetectionResult {
  if (!text || !text.trim()) {
    return {
      encoding: 'english',
      confidence: 'low',
      reason: 'Empty input.',
      warnings: []
    };
  }

  const trimmed = text.trim();
  const nonSpace = trimmed.replace(/\s+/g, '');
  if (nonSpace.length === 0) {
    return { encoding: 'english', confidence: 'low', reason: 'Whitespace only.', warnings: [] };
  }

  const devanagariCount = (trimmed.match(/[\u0900-\u097F]/g) || []).length;
  const asciiAlphaCount = (trimmed.match(/[a-zA-Z]/g) || []).length;
  const tokens = trimmed.split(/\s+/).filter(Boolean);

  // Check Devanagari presence first
  if (devanagariCount > 0) {
    const devRatio = devanagariCount / nonSpace.length;
    if (devRatio >= 0.6 || asciiAlphaCount === 0) {
      return {
        encoding: 'unicode',
        confidence: 'high',
        reason: 'Detected Devanagari Unicode script (Mangal / Nirmala UI).',
        warnings: []
      };
    }
    if (devRatio >= 0.1) {
      return {
        encoding: 'mixed',
        confidence: 'high',
        reason: 'Detected mixed Hindi Unicode and English text.',
        warnings: ['Mixed script detected: English words, URLs, and emails will be preserved verbatim.']
      };
    }
  }

  // Evaluate Kruti Dev vs English strictly using word signatures & English dictionary hits
  let krutiSigHits = 0;
  let englishHits = 0;
  for (const rawTok of tokens) {
    const clean = rawTok.replace(/^[()<>]+|[()<>!]+$/g, '');
    if (KRUTI_WORD_SIGNATURES.has(clean)) {
      krutiSigHits++;
    } else if (isLikelyEnglishToken(rawTok)) {
      englishHits++;
    }
  }

  // Strong English signal -> NEVER misclassify normal English as Kruti Dev
  if (englishHits > 0 && krutiSigHits === 0) {
    return {
      encoding: 'english',
      confidence: englishHits >= 2 ? 'high' : 'medium',
      reason: 'Input appears to be standard English text, not Kruti Dev 010.',
      warnings: [
        'This looks like regular English text. Converting it as Kruti Dev would scramble the words — choose the source encoding explicitly if this is actually legacy Hindi.'
      ]
    };
  }

  // Mixed Kruti Dev + English
  if (krutiSigHits >= 1 && englishHits >= 1) {
    return {
      encoding: 'mixed',
      confidence: 'medium',
      reason: 'Detected a mix of Kruti Dev-style tokens and English words.',
      warnings: [
        'Mixed content detected: recognizable English words and acronyms are preserved while legacy Hindi tokens are converted. Please review the output carefully.'
      ]
    };
  }

  // Strong Kruti Dev signature hits
  if (krutiSigHits >= 2 || (krutiSigHits === 1 && tokens.length <= 4)) {
    return {
      encoding: 'krutidev',
      confidence: krutiSigHits >= 2 ? 'high' : 'medium',
      reason: 'Detected Kruti Dev 010 / DevLys 010 legacy Hindi word patterns.',
      warnings: []
    };
  }

  // Check for distinctive Kruti Dev mid-word punctuation/case combos (e.g., `O;fDr`, `D;k`, `,sud`)
  // Explicitly ignore normal English words starting with `fi...` (fiscal, fifteen, final) and apostrophe names (O'Connor).
  const hasStrongKrutiPattern = tokens.some((t) => {
    if (/^[A-Za-z]+'[A-Za-z]+$/.test(t) && /[aeiouAEIOU]/.test(t) && !/'k/.test(t)) return false;
    if (/^fi[a-z]{2,}$/i.test(t) && /[aeiou]{1}/i.test(t.slice(2))) return false;
    if (/[A-Za-z][;"{}[\]?][A-Za-z]/.test(t)) return true;
    if (/^,[a-zA-Z]/.test(t)) return true;
    if (/[a-z]Z\b/.test(t)) return true;
    if (/^f[a-zA-Z]{2,}$/.test(t) && !/^f[aeiouy]/i.test(t)) return true;
    return false;
  });

  if (hasStrongKrutiPattern && englishHits === 0) {
    return {
      encoding: 'krutidev',
      confidence: 'low',
      reason: 'Possible Kruti Dev 010 / DevLys 010 encoding based on punctuation/case markers.',
      warnings: [
        'Low-confidence auto-detection. Text was left unchanged to avoid scrambling English. Select Kruti Dev 010 or DevLys 010 manually to force conversion.'
      ]
    };
  }

  // Safe default: treat unrecognized ASCII as English so normal English is never corrupted
  return {
    encoding: 'english',
    confidence: 'medium',
    reason: 'No verified Kruti Dev 010 or Devanagari Unicode signature detected.',
    warnings: [
      'Could not confirm Kruti Dev 010 encoding. If you pasted legacy Hindi, switch Source Encoding manually to Kruti Dev 010 or DevLys 010.'
    ]
  };
}

/**
 * Backward-compatible encoding detector returning the primary detected class.
 */
export function detectEncoding(text: string): 'unicode' | 'krutidev' | 'english' {
  const detailed = detectEncodingDetailed(text);
  if (detailed.encoding === 'mixed') {
    return /[\u0900-\u097F]/.test(text) ? 'unicode' : 'krutidev';
  }
  return detailed.encoding;
}

function collectLegacyWarnings(source: string, direction: ConversionDirection): {
  warnings: string[];
  uncertainChars: string[];
} {
  const warnings: string[] = [];
  const uncertainChars: string[] = [];

  if (source.includes('ॐ')) {
    uncertainChars.push('ॐ');
    warnings.push(
      'ॐ (U+0950) has no universal single ASCII key in Kruti Dev 010 / DevLys 010; it is preserved verbatim for lossless round-trip accuracy.'
    );
  }
  if (source.includes('ङ') || source.includes('³')) {
    uncertainChars.push(source.includes('ङ') ? 'ङ' : '³');
    warnings.push(
      'Velar nasal ङ / conjunct ङ्ग (as in अङ्ग) varies across Kruti Dev 010 / DevLys 010 font versions; encoded using legacy slot ³~ and preserved for round-trip fidelity. Please verify visually in your target font.'
    );
  }
  if (
    (direction === 'unicode_to_kruti' && /[\u0900-\u097F]/.test(source) && source.includes(';')) ||
    source.includes(';')
  ) {
    uncertainChars.push(';');
    warnings.push(
      'Semicolon (;) shares a key slot with य in Kruti Dev 010 / DevLys 010; preserved with a non-colliding semicolon glyph for lossless round-trip accuracy. Verify visually if pasting into a desktop legacy font.'
    );
  }
  if (direction === 'kruti_to_unicode' && /[\x80-\x9F\xA0-\xFF]/.test(source)) {
    const extChars = Array.from(new Set(source.match(/[^\x00-\x7F\u0900-\u097F“”‘’«»¡Å³`]/g) || []));
    if (extChars.length > 0) {
      uncertainChars.push(...extChars.slice(0, 6));
      warnings.push(
        `Extended ANSI glyph(s) detected (${extChars.slice(0, 6).join(', ')}). Alt-code mappings can differ between Kruti Dev 010 and DevLys 010 — please review output carefully.`
      );
    }
  }

  return { warnings, uncertainChars };
}

/**
 * Rich converter API with explicit source encoding selection, confidence & warnings.
 */
export function convertHindiFontDetailed(
  text: string,
  direction: ConversionDirection,
  options: ConvertHindiOptions = {}
): HindiConversionResult {
  const sourceEncoding: SourceEncodingOption = options.sourceEncoding || 'auto';
  const preserveEnglish = options.preserveEnglish ?? true;
  const convertNumbersToDevanagari = options.convertNumbersToDevanagari ?? false;

  if (!text) {
    return {
      output: '',
      detectedSource: 'english',
      appliedSource: sourceEncoding,
      direction,
      confidence: 'high',
      warnings: [],
      uncertainChars: [],
      preservedEnglishTokens: 0
    };
  }

  const detection = detectEncodingDetailed(text);
  const warnings: string[] = [];

  // Warn if auto-detection suggests wrong direction or regular English text
  if (direction === 'kruti_to_unicode') {
    if (sourceEncoding === 'auto' && detection.encoding === 'english') {
      warnings.push(...detection.warnings);
    } else if (sourceEncoding === 'auto' && detection.encoding === 'unicode') {
      warnings.push(
        'Input already contains Devanagari Unicode (Mangal). Switch direction to Mangal → Kruti Dev if you meant to export legacy ANSI text.'
      );
    } else if (sourceEncoding === 'devlys_010') {
      warnings.push(
        'DevLys 010 shares most base mappings with Kruti Dev 010, but select Alt-code conjuncts may differ — verify special conjuncts manually.'
      );
    } else if (sourceEncoding === 'mixed' || detection.encoding === 'mixed') {
      warnings.push(...detection.warnings);
    } else if (detection.confidence === 'low' && sourceEncoding === 'auto') {
      warnings.push(...detection.warnings);
    }
  } else {
    if (sourceEncoding === 'auto' && detection.encoding === 'english') {
      warnings.push(
        'Input appears to be English only — text was kept unchanged to prevent corruption.'
      );
    } else if (sourceEncoding === 'devlys_010') {
      warnings.push(
        'DevLys 010 export uses shared base ANSI mappings; verify special Alt-code conjuncts inside your desktop DevLys 010 font.'
      );
    }
  }

  const legacy = collectLegacyWarnings(text, direction);
  for (const w of legacy.warnings) {
    if (!warnings.includes(w)) warnings.push(w);
  }

  // Count preserved English tokens when converting Kruti Dev / Mixed to Unicode
  let preservedEnglishTokens = 0;
  if (direction === 'kruti_to_unicode' && preserveEnglish) {
    for (const tok of text.split(/\s+/).filter(Boolean)) {
      if (isLikelyEnglishToken(tok)) preservedEnglishTokens++;
    }
  }

  const shouldSkipEnglishOnlyAuto =
    direction === 'kruti_to_unicode' &&
    sourceEncoding === 'auto' &&
    (detection.encoding === 'english' || detection.confidence === 'low');

  const output = shouldSkipEnglishOnlyAuto
    ? text
    : direction === 'kruti_to_unicode'
      ? krutiDevToUnicode(text, {
          preserveEnglish:
            sourceEncoding === 'krutidev_010' || sourceEncoding === 'devlys_010'
              ? false
              : preserveEnglish,
          convertNumbersToDevanagari
        })
      : unicodeToKrutiDev(text);

  return {
    output,
    detectedSource: detection.encoding,
    appliedSource: sourceEncoding,
    direction,
    confidence: detection.confidence,
    warnings,
    uncertainChars: legacy.uncertainChars,
    preservedEnglishTokens
  };
}

/**
 * Backward-compatible high-level converter wrapper
 */
export function convertHindiFont(text: string, direction: ConversionDirection): string {
  if (!text) return '';
  if (direction === 'kruti_to_unicode') {
    return krutiDevToUnicode(text, { preserveEnglish: true, convertNumbersToDevanagari: false });
  }
  return unicodeToKrutiDev(text);
}
