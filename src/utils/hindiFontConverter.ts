/**
 * TypingWallah — Kruti Dev 010 / DevLys 010 <-> Mangal Unicode Converter Engine
 *
 * Implements high-accuracy bidirectional transliteration between legacy 8-bit ANSI
 * Devanagari font encodings (Kruti Dev 010, DevLys 010) and standard Unicode (Mangal / Nirmala UI).
 *
 * Handles:
 *  - Chhoti 'i' matra (f) transposition (precedes consonant in Kruti Dev, follows in Unicode)
 *  - Reph / Ra-halant (Z / र्) transposition (post-fixes in Kruti Dev, prefixes in Unicode)
 *  - Ra-padden (z / ª / ्र) ligatures (e.g., dz -> क्र, Vª -> ट्र)
 *  - Conjuncts and half-letters (D, [, X, ?, P, T, R, F, /, U, I, C, H, E, Y, O, ', ", L)
 *  - Nukta consonants (क़, ख़, ग़, ज़, ड़, ढ़, फ़)
 *  - Special characters, numbers, and punctuation
 *  - NFC Unicode normalization
 */

// Multi-character replacements from Kruti Dev to Unicode
const KRUTI_TO_UNICODE_MAP: [string, string][] = [
  // Special conjuncts & ligatures
  ['“', '"'],
  ['”', '"'],
  ['‘', "'"],
  ['’', "'"],
  ['«', '«'],
  ['»', '»'],

  // Complex ligatures
  ['dZ', 'र्क'],
  ['[kZ', 'र्ख'],
  ['xZ', 'र्ग'],
  ['?kZ', 'र्घ'],
  ['pZ', 'र्च'],
  ['tZ', 'र्ज'],
  ['Vª', 'ट्र'],
  ['Bª', 'ठ्र'],
  ['Mª', 'ड्र'],
  ['<ª', 'ढ्र'],
  ['dz', 'क्र'],
  ['xz', 'ग्र'],
  ['iz', 'प्र'],
  ['cz', 'ब्र'],
  ['oz', 'व्र'],
  ['rz', 'त्र'],
  ['lz', 'स्र'],
  ['nz', 'द्र'],
  ['gz', 'ह्र'],
  ['Hkz', 'भ्र'],
  ['Fkz', 'थ्र'],

  // Vowels
  ['vks', 'ओ'],
  ['vkS', 'औ'],
  ['vk', 'आ'],
  ['v', 'अ'],
  ['bZ', 'ई'],
  ['b', 'इ'],
  ['m', 'उ'],
  ['Å', 'ऊ'],
  [',\"', 'ऐ'],
  [',', 'ए'],
  ['\\', 'ऋ'],

  // Consonants with vowel 'aa' combinations / full forms
  ['[k', 'ख'],
  ['?k', 'घ'],
  ['Tk', 'झ'],
  ['Fk', 'थ'],
  ['/k', 'ध'],
  ['Hk', 'भ'],
  ['\'k', 'श'],
  ['\"k', 'ष'],
  ['{k', 'क्ष'],
  ['=k', 'त्र'],
  ['.k', 'ण'],

  // Multi-character matras (MUST come before single-character 'k', 's', 'S')
  ['kS', 'ौ'],
  ['ks', 'ो'],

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

  // Half consonants (when typed without trailing 'k')
  ['D', 'क्'],
  ['[', 'ख्'],
  ['X', 'ग्'],
  ['?', 'घ्'],
  ['P', 'च्'],
  ['T', 'ज्'],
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
  ['\'', 'श्'],
  ['\"', 'ष्'],
  ['L', 'स्'],

  // Matras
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
  ['`', '़'],
  ['+', '़'],

  // Numerals
  ['0', '०'],
  ['1', '१'],
  ['2', '२'],
  ['3', '३'],
  ['4', '४'],
  ['5', '५'],
  ['6', '६'],
  ['7', '७'],
  ['8', '८'],
  ['9', '९'],

  // Punctuation
  ['A', '।'],
  ['-', '-']
];

// Invert and optimize map for Unicode to Kruti Dev conversion
const UNICODE_TO_KRUTI_MAP: [string, string][] = [
  // Combined vowels & signs
  ['ॐ', 'vksWe'],
  ['आ', 'vk'],
  ['ओ', 'vks'],
  ['औ', 'vkS'],
  ['अ', 'v'],
  ['ई', 'bZ'],
  ['इ', 'b'],
  ['ऊ', 'Å'],
  ['उ', 'm'],
  ['ऐ', ',\''],
  ['ए', ','],
  ['ऋ', '\\'],

  // Nukta consonants
  ['क़', 'd`'],
  ['ख़', '[k`'],
  ['ग़', 'x`'],
  ['ज़', 't`'],
  ['ड़', 'M`'],
  ['ढ़', '<`'],
  ['फ़', 'Q`'],

  // Complex conjuncts
  ['ट्र', 'Vª'],
  ['ठ्र', 'Bª'],
  ['ड्र', 'Mª'],
  ['ढ्र', '<ª'],
  ['क्र', 'dz'],
  ['ग्र', 'xz'],
  ['प्र', 'iz'],
  ['ब्र', 'cz'],
  ['व्र', 'oz'],
  ['त्र', '=k'],
  ['स्र', 'lz'],
  ['द्र', 'nz'],
  ['ह्र', 'gz'],
  ['भ्र', 'Hkz'],
  ['थ्र', 'Fkz'],
  ['क्ष्', '{'],
  ['क्ष', '{k'],
  ['ज्ञ', 'K'],
  ['श्र', 'J'],

  // Full consonants with matra combinations
  ['ख', '[k'],
  ['घ', '?k'],
  ['झ', 'Tk'],
  ['थ', 'Fk'],
  ['ध', '/k'],
  ['भ', 'Hk'],
  ['श', '\'k'],
  ['ष', '\"k'],
  ['ण', '.k'],

  // Half consonants
  ['क्', 'D'],
  ['ख्', '['],
  ['ग्', 'X'],
  ['घ्', '?'],
  ['च्', 'P'],
  ['छ्', 'N~'],
  ['ज्', 'T'],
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
  ['श्', '\''],
  ['ष्', '\"'],
  ['स्', 'L'],
  ['ह्', 'g~'],

  // Full single consonants
  ['क', 'd'],
  ['ग', 'x'],
  ['ङ', 'M'],
  ['च', 'p'],
  ['छ', 'N'],
  ['ज', 't'],
  ['ट', 'V'],
  ['ठ', 'B'],
  ['ड', 'M'],
  ['ढ', '<'],
  ['त', 'r'],
  ['थ', 'Fk'],
  ['द', 'n'],
  ['ध', '/k'],
  ['न', 'u'],
  ['प', 'i'],
  ['फ', 'Q'],
  ['ब', 'c'],
  ['भ', 'Hk'],
  ['म', 'e'],
  ['य', ';'],
  ['र', 'j'],
  ['ल', 'y'],
  ['व', 'o'],
  ['श', '\'k'],
  ['ष', '\"k'],
  ['स', 'l'],
  ['ह', 'g'],

  // Matras
  ['ा', 'k'],
  ['ी', 'h'],
  ['ु', 'q'],
  ['ू', 'w'],
  ['े', 's'],
  ['ै', 'S'],
  ['ो', 'ks'],
  ['ौ', 'kS'],
  ['ं', 'a'],
  ['ँ', '¡'],
  ['ः', '%'],
  ['्', '~'],
  ['़', '`'],

  // Numerals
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

/**
 * Transliterates Kruti Dev 010 / DevLys 010 text to Unicode Mangal.
 */
export function krutiDevToUnicode(source: string): string {
  if (!source) return '';

  // 1. Protect pre-consonant chhoti 'i' ('f') and post-syllable reph ('Z') after preserving 'bZ' -> 'ई'
  let text = source
    .replace(/bZ/g, 'ई')
    .replace(/f/g, '\uE001')
    .replace(/Z/g, '\uE002');

  // 2. Map Kruti Dev ANSI glyphs to Devanagari Unicode (longest patterns first in map)
  for (const [kruti, unicode] of KRUTI_TO_UNICODE_MAP) {
    if (text.includes(kruti)) {
      text = text.split(kruti).join(unicode);
    }
  }

  // 3. Transpose chhoti 'i' (\uE001) after the following consonant or conjunct cluster
  text = text.replace(/\uE001((?:[क-हक़-य़]्)*[क-हक़-य़])/g, '$1ि');
  // Fallback if any isolated marker remains
  text = text.replace(/\uE001/g, 'ि');

  // 4. Transpose reph (\uE002) before the preceding consonant/conjunct syllable
  text = text.replace(/((?:[क-हक़-य़]्)*[क-हक़-य़][ािीुूृेैोौंँः़]*)\uE002/g, 'र्$1');
  text = text.replace(/\uE002/g, 'र्');

  // 5. Clean up any misplaced halants or duplicate matras
  text = text.replace(/्ा/g, '');
  text = text.replace(/ि्/g, '्ि');

  // 6. Normalize NFC
  try {
    return text.normalize('NFC');
  } catch {
    return text;
  }
}

/**
 * Transliterates Unicode Mangal text to Kruti Dev 010 / DevLys 010.
 */
export function unicodeToKrutiDev(source: string): string {
  if (!source) return '';

  let text = '';
  try {
    text = source.normalize('NFC');
  } catch {
    text = source;
  }

  // 1. Move 'ि' (chhoti i matra) before the consonant / conjunct
  // e.g., 'कि' -> 'fक', 'स्थि' -> 'fस्थ'
  text = text.replace(/([क-ह](?:्[क-ह])*)ि/g, 'f$1');

  // 2. Transpose reph 'र्': 'र्क' -> 'कZ'
  text = text.replace(/र्([क-ह](?:[ाीुूेैोौ]|\b))/g, '$1Z');

  // 3. Map replacements from Unicode to Kruti Dev
  for (const [unicode, kruti] of UNICODE_TO_KRUTI_MAP) {
    if (text.includes(unicode)) {
      text = text.split(unicode).join(kruti);
    }
  }

  return text;
}

/**
 * Detect whether input text is primarily Devanagari Unicode, Kruti Dev ANSI, or English.
 */
export function detectEncoding(text: string): 'unicode' | 'krutidev' | 'english' {
  if (!text || !text.trim()) return 'english';

  const devanagariMatches = (text.match(/[\u0900-\u097F]/g) || []).length;
  const totalChars = text.replace(/\s+/g, '').length;

  if (totalChars === 0) return 'english';

  // If Devanagari characters make up > 20% of text
  if (devanagariMatches / totalChars > 0.2) {
    return 'unicode';
  }

  // Check for common Kruti Dev signatures: high frequency of 'k', 'd', 'f', 'h', 's', 'j', 'A', 'Z'
  // and typical Hindi word length patterns
  const krutiSignatures = (text.match(/[dfhsqwS`~Z]/g) || []).length;
  const englishWords = (text.match(/\b(the|and|is|are|in|on|at|to|for|with|this|that|from)\b/gi) || []).length;

  if (englishWords > 2) {
    return 'english';
  }

  if (krutiSignatures / totalChars > 0.15 && !/[bcdfghjklmnpqrstvwxyz]{6,}/i.test(text)) {
    return 'krutidev';
  }

  return 'english';
}

export type ConversionDirection = 'kruti_to_unicode' | 'unicode_to_kruti';

/**
 * High-level converter wrapper
 */
export function convertHindiFont(text: string, direction: ConversionDirection): string {
  if (!text) return '';
  if (direction === 'kruti_to_unicode') {
    return krutiDevToUnicode(text);
  }
  return unicodeToKrutiDev(text);
}
