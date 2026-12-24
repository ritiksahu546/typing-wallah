/**
 * TypingWallah — Hardened Client-Side Passage File Parser (.txt, .docx, .pdf) (V15)
 *
 * 100% client-side extraction. No files or bytes are ever uploaded to any server.
 *
 * Security & Reliability Guarantees:
 *  - Real magic-byte file signature validation (`%PDF-`, `PK\x03\x04`, non-binary UTF-8 check).
 *  - Strict compressed size limit (5 MB) and decompressed size limit (10 MB) to guard against zip bombs.
 *  - Full DOCX ZIP decompression via `fflate` with accurate XML entity decoding (`&amp;`, `&lt;`,
 *    `&gt;`, `&quot;`, `&apos;`, decimal `&#...;`, hex `&#x...;`) and paragraph/tab/break preservation.
 *  - Real compressed searchable PDF & Unicode Hindi extraction via `pdfjs-dist`, with clear
 *    error messages for password-protected/encrypted PDFs and scanned image-only PDFs.
 */

import { Language } from '../types';
import { detectDevanagariScript, MIN_PASTED_PASSAGE_WORDS } from './customPassage';

export const MAX_UPLOAD_FILE_BYTES = 5 * 1024 * 1024; // 5 MB compressed/upload limit
export const MAX_DECOMPRESSED_ENTRY_BYTES = 8 * 1024 * 1024; // 8 MB per ZIP entry
export const MAX_DECOMPRESSED_TOTAL_BYTES = 10 * 1024 * 1024; // 10 MB total ZIP budget

export interface ParsedFileResult {
  text: string;
  fileName: string;
  fileSize: number;
  detectedLang: Language;
  wordCount: number;
  charCount: number;
  isValid: boolean;
  error?: string;
  warning?: string;
}

export interface PdfExtractionResult {
  text: string;
  isScanned: boolean;
  isEncrypted: boolean;
  pageCount?: number;
  error?: string;
}

/**
 * Clean and sanitize extracted text while preserving Devanagari Unicode,
 * English text, original punctuation, and paragraph breaks.
 */
export function sanitizeExtractedText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/^\uFEFF/, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * Decode standard named XML entities plus numeric decimal & hexadecimal references.
 */
export function decodeXmlEntities(input: string): string {
  if (!input) return '';
  return input
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

/**
 * Magic-byte signature validators so renamed/spoofed files are rejected immediately.
 */
export function hasPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  return (
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  );
}

export function hasZipMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 4) return false;
  return (
    bytes[0] === 0x50 && // P
    bytes[1] === 0x4b && // K
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07) &&
    (bytes[3] === 0x04 || bytes[3] === 0x06 || bytes[3] === 0x08)
  );
}

function looksLikeBinaryFile(bytes: Uint8Array): boolean {
  if (hasPdfMagicBytes(bytes) || hasZipMagicBytes(bytes)) return true;
  const sampleLen = Math.min(bytes.length, 4096);
  if (sampleLen === 0) return false;
  let nullCount = 0;
  for (let i = 0; i < sampleLen; i++) {
    if (bytes[i] === 0) nullCount++;
  }
  // Allow UTF-16 BOM text files
  if (
    sampleLen >= 2 &&
    ((bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff))
  ) {
    return false;
  }
  return nullCount / sampleLen > 0.02;
}

/**
 * Extract plain text from .txt file ArrayBuffer (supports UTF-8 with BOM and UTF-16 LE/BE BOM).
 */
export function extractTextFromTxt(buffer: ArrayBufferLike): string {
  const bytes = new Uint8Array(buffer);
  if (looksLikeBinaryFile(bytes)) {
    throw new Error('This .txt file appears to contain binary data rather than plain text.');
  }

  let encoding: string = 'utf-8';
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    encoding = 'utf-16le';
  } else if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    encoding = 'utf-16be';
  }

  const decoder = new TextDecoder(encoding, { fatal: false });
  return sanitizeExtractedText(decoder.decode(bytes));
}

/**
 * Parse WordprocessingML XML (`word/document.xml`) preserving paragraphs, tabs, breaks,
 * original punctuation, Unicode Hindi, and decoded XML entities.
 */
export function parseDocxDocumentXml(xml: string): string {
  if (!xml) return '';

  // Remove deleted revisions (`<w:del>...</w:del>`) so tracked deletions aren't included
  const cleanedXml = xml.replace(/<w:del\b[\s\S]*?<\/w:del>/g, '');

  const paragraphs: string[] = [];
  const pBlocks = cleanedXml.split(/<\/w:p>/);

  for (const pBlock of pBlocks) {
    // Use explicit sentinels so tabs/breaks survive `<w:t>` token extraction intact
    const withBreaks = pBlock
      .replace(/<w:tab\b[^>]*\/>|<w:tab\b[^>]*><\/w:tab>/g, '\u0000TW_TAB\u0000')
      .replace(/<w:br\b[^>]*\/>|<w:br\b[^>]*><\/w:br>/g, '\u0000TW_NL\u0000')
      .replace(/<w:cr\b[^>]*\/>|<w:cr\b[^>]*><\/w:cr>/g, '\u0000TW_NL\u0000');

    // Collect text inside `<w:t ...>...</w:t>` alongside preserved tabs & line breaks
    const tokenRe = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|\u0000TW_TAB\u0000|\u0000TW_NL\u0000/g;
    let piece = '';
    let match: RegExpExecArray | null;
    while ((match = tokenRe.exec(withBreaks)) !== null) {
      if (match[0] === '\u0000TW_TAB\u0000') {
        piece += ' ';
      } else if (match[0] === '\u0000TW_NL\u0000') {
        piece += '\n';
      } else {
        piece += decodeXmlEntities(match[1]);
      }
    }

    const trimmed = piece
      .split('\n')
      .map((line) => line.replace(/[ \t]{2,}/g, ' ').trim())
      .filter(Boolean)
      .join('\n');

    if (trimmed) {
      paragraphs.push(trimmed);
    }
  }

  return sanitizeExtractedText(paragraphs.join('\n\n'));
}

/**
 * Extract text from .docx (Office Open XML ZIP archive containing `word/document.xml`)
 * using `fflate` with strict signature & zip-bomb size checks.
 */
export async function extractTextFromDocx(buffer: ArrayBufferLike): Promise<string> {
  const bytes = new Uint8Array(buffer);

  if (!hasZipMagicBytes(bytes)) {
    throw new Error(
      'Invalid .docx file signature. Please upload a valid Microsoft Word (.docx) document.'
    );
  }

  if (bytes.byteLength > MAX_UPLOAD_FILE_BYTES) {
    throw new Error('File size exceeds the 5 MB browser safety limit.');
  }

  let totalDecompressedBytes = 0;
  let files: Record<string, Uint8Array>;
  try {
    const { unzipSync } = await import('fflate');
    files = unzipSync(bytes, {
      filter(file) {
        if (file.name !== 'word/document.xml') return false;
        const estSize = file.originalSize || 0;
        if (estSize > MAX_DECOMPRESSED_ENTRY_BYTES) {
          throw new Error(
            'DOCX internal XML exceeds the 8 MB decompressed size limit and was blocked for safety.'
          );
        }
        totalDecompressedBytes += estSize;
        if (totalDecompressedBytes > MAX_DECOMPRESSED_TOTAL_BYTES) {
          throw new Error('DOCX archive exceeds the 10 MB total decompressed size limit.');
        }
        return true;
      }
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('decompressed size limit')) throw err;
    throw new Error(
      'Could not decompress this .docx archive. The file may be corrupted or password-protected.'
    );
  }

  const docXmlBytes = files['word/document.xml'];
  if (!docXmlBytes) {
    throw new Error(
      'No word/document.xml found inside this .docx file. Make sure it is a standard Word document.'
    );
  }
  if (docXmlBytes.byteLength > MAX_DECOMPRESSED_ENTRY_BYTES) {
    throw new Error(
      'Decompressed DOCX content exceeds the 8 MB safety limit and was stopped.'
    );
  }

  const xmlText = new TextDecoder('utf-8', { fatal: false }).decode(docXmlBytes);
  return parseDocxDocumentXml(xmlText);
}

/**
 * Fallback lightweight PDF text extractor for uncompressed minimal test PDFs in Node
 * (when a PDF worker isn't available).
 */
function extractUncompressedPdfFallback(bytes: Uint8Array): { text: string; isEncrypted: boolean } {
  const pdfString = new TextDecoder('latin1').decode(bytes);
  if (/\/Encrypt\b/.test(pdfString)) {
    return { text: '', isEncrypted: true };
  }

  const textSnippets: string[] = [];
  const btBlocks = pdfString.match(/BT[\s\S]*?ET/g) || [];
  for (const block of btBlocks) {
    const tjArrayMatches = block.match(/\[(.*?)\]\s*TJ/g) || [];
    for (const tj of tjArrayMatches) {
      const parts = tj.match(/\((?:\\.|[^\\()])*\)|<([0-9a-fA-F]+)>/g) || [];
      for (const part of parts) {
        if (part.startsWith('(') && part.endsWith(')')) {
          textSnippets.push(decodePdfLiteralString(part.slice(1, -1)));
        } else if (part.startsWith('<') && part.endsWith('>')) {
          textSnippets.push(decodePdfHexString(part.slice(1, -1)));
        }
      }
    }
    const tjSingleMatches = block.match(/\((?:\\.|[^\\()])*\)\s*Tj/g) || [];
    for (const match of tjSingleMatches) {
      const inner = match.replace(/\)\s*Tj$/, '').replace(/^\(/, '');
      textSnippets.push(decodePdfLiteralString(inner));
    }
  }

  return {
    text: sanitizeExtractedText(textSnippets.join(' ')),
    isEncrypted: false
  };
}

/**
 * Extract text from compressed/searchable PDFs (including Unicode Hindi / ToUnicode CMaps)
 * using `pdfjs-dist` strictly in-browser with zero network upload.
 */
export async function extractTextFromPdf(buffer: ArrayBufferLike): Promise<PdfExtractionResult> {
  const bytes = new Uint8Array(buffer);

  if (!hasPdfMagicBytes(bytes)) {
    return {
      text: '',
      isScanned: false,
      isEncrypted: false,
      error: 'Invalid PDF file signature. The uploaded file does not start with %PDF-.'
    };
  }

  // Fast pre-check for explicit PDF encryption dictionary
  const headerScan = new TextDecoder('latin1').decode(bytes);
  if (/\/Encrypt\s+\d+\s+\d+\s+R/.test(headerScan) || /\/Encrypt\s*<</.test(headerScan)) {
    return {
      text: '',
      isScanned: false,
      isEncrypted: true,
      error:
        'This PDF is password-protected or encrypted. Please export an unprotected copy or paste the text manually.'
    };
  }

  try {
    const pdfjsLib = await import('pdfjs-dist');
    if (typeof window !== 'undefined' && pdfjsLib.GlobalWorkerOptions) {
      try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          'pdfjs-dist/build/pdf.worker.min.mjs',
          import.meta.url
        ).toString();
      } catch {
        // Fallback: pdfjs runs on main thread if URL resolution is unavailable
      }
    }

    const loadingTask = pdfjsLib.getDocument({
      data: bytes.slice(0),
      useSystemFonts: true,
      disableFontFace: true,
      isEvalSupported: false
    } as Parameters<typeof pdfjsLib.getDocument>[0]);

    let pageCount = 0;
    const pageTexts: string[] = [];
    let totalChars = 0;

    try {
      const pdfDoc = await loadingTask.promise;
      pageCount = pdfDoc.numPages;
      const maxPages = Math.min(pageCount, 50);

      for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        try {
          const content = await page.getTextContent();
          let line = '';
          let lastY: number | null = null;

          for (const item of content.items) {
            if (!('str' in item)) continue;
            const str = item.str;
            const y = Array.isArray(item.transform) ? item.transform[5] : null;
            if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
              line += '\n';
            } else if (line.length > 0 && !line.endsWith(' ') && !line.endsWith('\n') && str.trim()) {
              line += ' ';
            }
            line += str;
            if (item.hasEOL) {
              line += '\n';
            }
            if (y !== null) lastY = y;
          }

          const cleanedPage = sanitizeExtractedText(line);
          if (cleanedPage) {
            pageTexts.push(cleanedPage);
            totalChars += cleanedPage.length;
          }
          if (totalChars > MAX_DECOMPRESSED_ENTRY_BYTES) {
            break;
          }
        } finally {
          const cleanupPage = page as { cleanup?: () => void };
          cleanupPage.cleanup?.();
        }
      }
    } finally {
      const destroyableTask = loadingTask as { destroy?: () => Promise<void> | void };
      if (typeof destroyableTask.destroy === 'function') {
        await destroyableTask.destroy();
      }
    }

    const combined = sanitizeExtractedText(pageTexts.join('\n\n'));
    const isScanned = combined.length < 25;

    return {
      text: combined,
      isScanned,
      isEncrypted: false,
      pageCount
    };
  } catch (err: unknown) {
    const errName = err && typeof err === 'object' && 'name' in err ? String((err as { name: string }).name) : '';
    const errMsg = err instanceof Error ? err.message : '';
    if (errName === 'PasswordException' || /password|encrypt/i.test(errMsg)) {
      return {
        text: '',
        isScanned: false,
        isEncrypted: true,
        error:
          'This PDF is password-protected or encrypted. Please unlock it first or paste the text directly.'
      };
    }

    // Fallback for minimal synthetic uncompressed PDFs (e.g., Node unit tests without worker)
    const fallback = extractUncompressedPdfFallback(bytes);
    if (fallback.isEncrypted) {
      return {
        text: '',
        isScanned: false,
        isEncrypted: true,
        error:
          'This PDF is password-protected or encrypted. Please unlock it first or paste the text directly.'
      };
    }
    return {
      text: fallback.text,
      isScanned: fallback.text.length < 25,
      isEncrypted: false
    };
  }
}

function decodePdfLiteralString(str: string): string {
  return str
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\\\\/g, '\\');
}

function decodePdfHexString(hex: string): string {
  let result = '';
  for (let i = 0; i < hex.length; i += 2) {
    const code = parseInt(hex.substring(i, i + 2), 16);
    if (!Number.isNaN(code) && code > 0) {
      result += String.fromCharCode(code);
    }
  }
  return result;
}

/**
 * Main client-side file parsing API for Custom Typing Test & Paste Modal.
 */
export async function parsePassageFile(
  file: File | { name: string; size?: number; arrayBuffer: () => Promise<ArrayBufferLike> }
): Promise<ParsedFileResult> {
  const fileName = file.name;
  const fileSize = file.size || 0;
  const extension = fileName.split('.').pop()?.toLowerCase() || '';

  if (!['txt', 'docx', 'pdf'].includes(extension)) {
    return {
      text: '',
      fileName,
      fileSize,
      detectedLang: 'english',
      wordCount: 0,
      charCount: 0,
      isValid: false,
      error: `Unsupported format .${extension || 'unknown'}. Please upload a .txt, .docx, or .pdf file.`
    };
  }

  if (fileSize > MAX_UPLOAD_FILE_BYTES) {
    return {
      text: '',
      fileName,
      fileSize,
      detectedLang: 'english',
      wordCount: 0,
      charCount: 0,
      isValid: false,
      error: 'File size exceeds 5 MB limit. Please upload a smaller passage document.'
    };
  }

  try {
    const buffer = await file.arrayBuffer();
    if (buffer.byteLength > MAX_UPLOAD_FILE_BYTES) {
      return {
        text: '',
        fileName,
        fileSize: buffer.byteLength,
        detectedLang: 'english',
        wordCount: 0,
        charCount: 0,
        isValid: false,
        error: 'File size exceeds 5 MB limit. Please upload a smaller passage document.'
      };
    }

    let extracted = '';
    let warning: string | undefined;

    if (extension === 'txt') {
      extracted = extractTextFromTxt(buffer);
    } else if (extension === 'docx') {
      extracted = await extractTextFromDocx(buffer);
    } else if (extension === 'pdf') {
      const pdfRes = await extractTextFromPdf(buffer);
      if (pdfRes.error) {
        return {
          text: '',
          fileName,
          fileSize: buffer.byteLength,
          detectedLang: 'english',
          wordCount: 0,
          charCount: 0,
          isValid: false,
          error: pdfRes.error
        };
      }
      extracted = pdfRes.text;
      if (pdfRes.isScanned) {
        warning =
          'This PDF appears to be a scanned image without a searchable text layer. Please use a text-based PDF, .docx, .txt file, or paste the passage manually.';
      }
    }

    const words = extracted.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const charCount = extracted.length;
    const detectedLang: Language = detectDevanagariScript(extracted) ? 'hindi' : 'english';

    if (wordCount === 0) {
      return {
        text: '',
        fileName,
        fileSize: buffer.byteLength,
        detectedLang,
        wordCount: 0,
        charCount: 0,
        isValid: false,
        error:
          warning ||
          'Could not extract readable text from this file. Ensure the document contains selectable text.',
        warning
      };
    }

    if (wordCount < MIN_PASTED_PASSAGE_WORDS) {
      return {
        text: extracted,
        fileName,
        fileSize: buffer.byteLength,
        detectedLang,
        wordCount,
        charCount,
        isValid: false,
        error: `Extracted text has only ${wordCount} words. Typing tests require at least ${MIN_PASTED_PASSAGE_WORDS} words.`,
        warning
      };
    }

    return {
      text: extracted,
      fileName,
      fileSize: buffer.byteLength,
      detectedLang,
      wordCount,
      charCount,
      isValid: true,
      warning
    };
  } catch (err) {
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Failed to read file contents. Please verify the document format.';
    return {
      text: '',
      fileName,
      fileSize,
      detectedLang: 'english',
      wordCount: 0,
      charCount: 0,
      isValid: false,
      error: message
    };
  }
}
