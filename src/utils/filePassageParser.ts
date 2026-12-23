/**
 * TypingWallah — Client-Side Passage File Parser (.txt, .docx, .pdf)
 *
 * 100% Client-side text extraction. No files or bytes are ever uploaded to any server.
 * All extraction runs in-browser (or in-memory in tests).
 */

import { Language } from '../types';
import { detectDevanagariScript, MIN_PASTED_PASSAGE_WORDS } from './customPassage';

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

/**
 * Clean and sanitize extracted text from documents, stripping binary noise,
 * control codes, duplicate whitespace, while preserving Devanagari characters,
 * English text, standard punctuation, and sentence linebreaks.
 */
export function sanitizeExtractedText(raw: string): string {
  if (!raw) return '';

  return (
    raw
      // Remove null bytes and non-printable control characters (except newline, tab)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g, ' ')
      // Normalize diverse unicode linebreaks
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      // Collapse multiple vertical newlines to double newline
      .replace(/\n{3,}/g, '\n\n')
      // Collapse multiple horizontal spaces to single space
      .replace(/[ \t]{2,}/g, ' ')
      .trim()
  );
}

/**
 * Extract plain text from .txt file ArrayBuffer (supports UTF-8 / ASCII)
 */
export function extractTextFromTxt(buffer: ArrayBuffer): string {
  try {
    const decoder = new TextDecoder('utf-8');
    const decoded = decoder.decode(buffer);
    return sanitizeExtractedText(decoded);
  } catch {
    // Fallback simple latin decoder
    const bytes = new Uint8Array(buffer);
    let str = '';
    for (let i = 0; i < bytes.length; i++) {
      str += String.fromCharCode(bytes[i]);
    }
    return sanitizeExtractedText(str);
  }
}

/**
 * Extract text from .docx (ZIP archive containing word/document.xml)
 * Parses standard Word XML extracting <w:t> tags and paragraph breaks.
 */
export async function extractTextFromDocx(buffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(buffer);

  // Look for word/document.xml inside ZIP local file headers
  // Local file header signature: 0x04034b50 (PK\x03\x04)
  let docXmlContent = '';

  try {
    // Check if DecompressionStream is available in environment
    if (typeof DecompressionStream !== 'undefined') {
      let offset = 0;
      while (offset < bytes.length - 30) {
        if (
          bytes[offset] === 0x50 &&
          bytes[offset + 1] === 0x4b &&
          bytes[offset + 2] === 0x03 &&
          bytes[offset + 3] === 0x04
        ) {
          const compMethod = bytes[offset + 8] | (bytes[offset + 9] << 8);
          const compSize =
            bytes[offset + 18] |
            (bytes[offset + 19] << 8) |
            (bytes[offset + 20] << 16) |
            (bytes[offset + 21] << 24);
          const fileNameLen = bytes[offset + 26] | (bytes[offset + 27] << 8);
          const extraLen = bytes[offset + 28] | (bytes[offset + 29] << 8);

          const fileNameBytes = bytes.subarray(offset + 30, offset + 30 + fileNameLen);
          const entryName = new TextDecoder().decode(fileNameBytes);

          const dataStart = offset + 30 + fileNameLen + extraLen;

          if (entryName === 'word/document.xml') {
            const compressedSlice = bytes.subarray(dataStart, dataStart + compSize);
            if (compMethod === 0) {
              // Stored uncompressed
              docXmlContent = new TextDecoder('utf-8').decode(compressedSlice);
            } else if (compMethod === 8) {
              // Deflate compressed
              const ds = new DecompressionStream('deflate-raw');
              const writer = ds.writable.getWriter();
              writer.write(compressedSlice);
              writer.close();
              const response = new Response(ds.readable);
              docXmlContent = await response.text();
            }
            break;
          }

          offset = dataStart + compSize;
        } else {
          offset++;
        }
      }
    }
  } catch (err) {
    console.warn('DecompressionStream docx parsing failed, falling back to raw XML scan', err);
  }

  // If streaming extraction didn't catch it, fallback to searching for <w:t> in UTF-8 text representation
  if (!docXmlContent) {
    const rawText = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
    if (rawText.includes('<w:t')) {
      docXmlContent = rawText;
    }
  }

  if (docXmlContent) {
    // Extract text from <w:t> tags
    const paragraphs: string[] = [];
    const pMatches = docXmlContent.split(/<\/w:p>/);

    for (const p of pMatches) {
      const textMatches = p.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
      if (textMatches && textMatches.length > 0) {
        const pText = textMatches
          .map((m) => m.replace(/<w:t[^>]*>/, '').replace(/<\/w:t>/, ''))
          .join('');
        if (pText.trim()) {
          paragraphs.push(pText.trim());
        }
      }
    }

    if (paragraphs.length > 0) {
      return sanitizeExtractedText(paragraphs.join('\n\n'));
    }
  }

  // Fallback: extract any visible UTF-8 / printable sentences
  const rawFallback = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  const cleanMatches = rawFallback.match(/[\u0900-\u097F\w\s,.!?;:'"()-]{20,}/g) || [];
  return sanitizeExtractedText(cleanMatches.join(' '));
}

/**
 * Extract text from PDF byte stream.
 * Parses PDF text operators (BT ... ET, Tj, TJ) and octal / hex string escapes.
 */
export function extractTextFromPdf(buffer: ArrayBuffer): { text: string; isScanned: boolean } {
  const bytes = new Uint8Array(buffer);
  const pdfString = new TextDecoder('latin1').decode(bytes);

  const textSnippets: string[] = [];

  // Match text objects between BT (Begin Text) and ET (End Text)
  const btBlocks = pdfString.match(/BT[\s\S]*?ET/g) || [];

  for (const block of btBlocks) {
    // 1. Array strings: [(Hello) 10 (World)] TJ
    const tjArrayMatches = block.match(/\[(.*?)\]\s*TJ/g) || [];
    for (const tj of tjArrayMatches) {
      const parts = tj.match(/\((.*?)\)|<([0-9a-fA-F]+)>/g) || [];
      for (const part of parts) {
        if (part.startsWith('(') && part.endsWith(')')) {
          textSnippets.push(decodePdfLiteralString(part.slice(1, -1)));
        } else if (part.startsWith('<') && part.endsWith('>')) {
          textSnippets.push(decodePdfHexString(part.slice(1, -1)));
        }
      }
    }

    // 2. Direct string: (Hello World) Tj
    const tjSingleMatches = block.match(/\((.*?)\)\s*Tj/g) || [];
    for (const match of tjSingleMatches) {
      const inner = match.replace(/\)\s*Tj$/, '').replace(/^\(/, '');
      textSnippets.push(decodePdfLiteralString(inner));
    }

    // 3. Hex string: <48656c6c6f> Tj
    const tjHexMatches = block.match(/<([0-9a-fA-F]+)>\s*Tj/g) || [];
    for (const match of tjHexMatches) {
      const hex = match.replace(/>\s*Tj$/, '').replace(/^</, '');
      textSnippets.push(decodePdfHexString(hex));
    }
  }

  const rawCombined = textSnippets.join(' ');
  const cleanText = sanitizeExtractedText(rawCombined);

  // Check if PDF appears to be a scanned image with no text layer
  const isScanned = cleanText.length < 30 && btBlocks.length === 0;

  return {
    text: cleanText,
    isScanned
  };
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
    if (!isNaN(code) && code > 0) {
      result += String.fromCharCode(code);
    }
  }
  return result;
}

/**
 * Main file parsing interface for Custom Passage & Paste Modal
 */
export async function parsePassageFile(
  file: File | { name: string; size?: number; arrayBuffer: () => Promise<ArrayBuffer> }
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
      error: `Unsupported format .${extension}. Please upload a .txt, .docx, or .pdf file.`
    };
  }

  // Max 5MB file check to keep browser memory lightweight
  if (fileSize > 5 * 1024 * 1024) {
    return {
      text: '',
      fileName,
      fileSize,
      detectedLang: 'english',
      wordCount: 0,
      charCount: 0,
      isValid: false,
      error: 'File size exceeds 5MB limit. Please upload a smaller passage document.'
    };
  }

  try {
    const buffer = await file.arrayBuffer();
    let extracted = '';
    let warning: string | undefined;

    if (extension === 'txt') {
      extracted = extractTextFromTxt(buffer);
    } else if (extension === 'docx') {
      extracted = await extractTextFromDocx(buffer);
    } else if (extension === 'pdf') {
      const pdfRes = extractTextFromPdf(buffer);
      extracted = pdfRes.text;
      if (pdfRes.isScanned) {
        warning =
          'This PDF appears to be a scanned image or protected file without an extractable text layer. Please copy/paste the text manually or use a .txt/.docx file.';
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
        fileSize,
        detectedLang,
        wordCount: 0,
        charCount: 0,
        isValid: false,
        error:
          warning ||
          'Could not extract readable text from this file. Ensure the file contains selectable text.',
        warning
      };
    }

    if (wordCount < MIN_PASTED_PASSAGE_WORDS) {
      return {
        text: extracted,
        fileName,
        fileSize,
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
      fileSize,
      detectedLang,
      wordCount,
      charCount,
      isValid: true,
      warning
    };
  } catch (err) {
    console.error('File parsing error:', err);
    return {
      text: '',
      fileName,
      fileSize,
      detectedLang: 'english',
      wordCount: 0,
      charCount: 0,
      isValid: false,
      error: 'Failed to read file contents. Please verify the document format.'
    };
  }
}
