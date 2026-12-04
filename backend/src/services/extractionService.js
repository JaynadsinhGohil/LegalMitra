const fs = require('fs');
const path = require('path');
const mammoth = require('mammoth');
const Tesseract = require('tesseract.js');

/**
 * Normalizes extracted text:
 * - Removes repeated headers/footers and page numbers
 * - Fixes hyphenation and soft line breaks across lines
 * - Collapses consecutive whitespace and empty lines
 *
 * @param {string} text - Raw extracted text
 * @returns {string} - Clean, normalized text
 */
function normalizeText(text) {
  if (!text || typeof text !== 'string') return '';

  let normalized = text;

  // Protect structured page delimiters: e.g. "--- Page 1 ---"
  const pageDelimiters = [];
  normalized = normalized.replace(/---\s*Page\s*\d+\s*---/gi, (match) => {
    pageDelimiters.push(match);
    return `__PAGE_DELIM_${pageDelimiters.length - 1}__`;
  });

  // 1. Remove common page number indicators (e.g., "-- 1 of 5 --", "Page 1 of 10", "Page 4", "- 2 -")
  normalized = normalized.replace(/--\s*\d+\s*(?:of|\/)\s*\d+\s*--/gi, '');
  normalized = normalized.replace(/\b(?:page|pg\.?)\s*\d+(?:\s*(?:of|\/)\s*\d+)?\b/gi, '');
  normalized = normalized.replace(/^\s*-\s*\d+\s*-\s*$/gm, '');

  // 2. Fix hyphenation across line breaks: e.g. "agree-\nment" -> "agreement"
  normalized = normalized.replace(/([a-zA-Z]{2,})-\s*(?:\r?\n)+\s*([a-zA-Z]{2,})/g, '$1$2');

  // 3. Fix soft line breaks in sentences (lines that break mid-sentence with or without indent)
  // Preserves punctuation ends and double newlines (paragraphs)
  normalized = normalized.replace(/([^\n.!?:\r])[ \t]*\r?\n[ \t]*([a-zA-Z0-9])/g, '$1 $2');

  // 4. Collapse tabs and horizontal whitespace into single spaces
  normalized = normalized.replace(/[^\S\r\n]+/g, ' ');

  // 5. Collapse excessive line breaks into double newlines for paragraphs
  normalized = normalized.replace(/(?:\r?\n\s*){3,}/g, '\n\n');

  // 6. Restore protected structured page delimiters
  pageDelimiters.forEach((delim, idx) => {
    normalized = normalized.replace(`__PAGE_DELIM_${idx}__`, `\n\n${delim}\n\n`);
  });

  // 7. Clean leading/trailing whitespace per line and overall
  return normalized
    .split('\n')
    .map((line) => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Parses text from a PDF buffer using pdf-parse (supporting both v1 and v2 APIs).
 *
 * @param {Buffer} buffer - Raw file buffer
 * @returns {Promise<{ text: string, pageCount: number, pages?: any[], parserInstance?: any }>}
 */
async function parsePdf(buffer) {
  if (!buffer || buffer.length === 0) {
    throw new Error('PDF buffer is empty or unreadable.');
  }

  const pdfParseModule = require('pdf-parse');

  if (typeof pdfParseModule === 'function') {
    const data = await pdfParseModule(buffer);
    return {
      text: data.text || '',
      pageCount: data.numpages || 1,
      pages: []
    };
  }

  if (pdfParseModule.PDFParse) {
    const parser = new pdfParseModule.PDFParse({ data: buffer });
    try {
      const data = await parser.getText();
      return {
        text: data.text || '',
        pageCount: data.total || (data.pages && data.pages.length) || 1,
        pages: data.pages || [],
        parserInstance: parser
      };
    } catch (parseErr) {
      if (parseErr.name === 'PasswordException' || (parseErr.message && /password|encrypt/i.test(parseErr.message))) {
        throw new Error('This PDF is encrypted or password-protected and cannot be parsed.');
      }
      if (parseErr.name === 'InvalidPDFException' || parseErr.name === 'FormatError' || (parseErr.message && /invalid|corrupt/i.test(parseErr.message))) {
        throw new Error('Failed to parse PDF document. The file may be corrupted or invalid.');
      }
      throw new Error(`Failed to parse PDF document: ${parseErr.message}`);
    }
  }

  throw new Error('Unsupported pdf-parse module exports');
}

/**
 * Performs OCR on an image file path or buffer/DataURL using tesseract.js.
 *
 * @param {string|Buffer} imageSource - Path to image, DataURL, or Buffer
 * @returns {Promise<string>} - Extracted text
 */
async function performOcr(imageSource) {
  if (!imageSource) return '';
  const { data } = await Tesseract.recognize(imageSource, 'eng');
  return data?.text || '';
}

/**
 * Extracts text from a document based on its file type and content layer.
 * Fallbacks to Tesseract OCR when extracted text is under ~100 characters or page text is sparse.
 *
 * @param {string} filePath - Absolute or relative path to file on disk
 * @param {string} mimeType - Document MIME type
 * @returns {Promise<{ text: string, pageCount: number, method: string }>}
 */
async function extractText(filePath, mimeType) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File does not exist at path: ${filePath}`);
  }

  const fileExt = path.extname(filePath).toLowerCase();
  const normalizedMime = (mimeType || '').toLowerCase();
  const fileBuffer = fs.readFileSync(filePath);

  if (fileBuffer.length === 0) {
    throw new Error('Uploaded document is empty (0 bytes).');
  }

  let rawText = '';
  let pageCount = 1;
  let method = 'pdf-parse';

  // 1. PDF Documents
  if (normalizedMime === 'application/pdf' || fileExt === '.pdf') {
    const pdfResult = await parsePdf(fileBuffer);
    pageCount = pdfResult.pageCount || 1;
    method = 'pdf-parse';

    const pages = pdfResult.pages || [];
    const totalDigitalChars = (pdfResult.text || '').trim().length;

    // Check if any pages or the document as a whole have insufficient digital text
    if (pdfResult.parserInstance && typeof pdfResult.parserInstance.getScreenshot === 'function') {
      try {
        const pagesNeedingOcr = pages.filter((p) => (p.text || '').trim().length < 50);

        if (pagesNeedingOcr.length > 0 || totalDigitalChars < 100) {
          const maxOcrPages = Math.min(pageCount, 15);
          const screenshotResult = await pdfResult.parserInstance.getScreenshot({ imageDataUrl: true });
          const screenshots = screenshotResult?.pages || [];

          const assembledPageTexts = [];
          let anyOcrUsed = false;

          for (let i = 1; i <= pageCount; i++) {
            const pageData = pages.find((p) => p.num === i);
            const digitalText = (pageData?.text || '').trim();

            if (digitalText.length >= 50 && totalDigitalChars >= 100) {
              assembledPageTexts.push(`--- Page ${i} ---\n${digitalText}`);
            } else if (i <= maxOcrPages) {
              const pageScreenshot = screenshots.find((s) => s.pageNumber === i);
              if (pageScreenshot && pageScreenshot.dataUrl) {
                const ocrText = await performOcr(pageScreenshot.dataUrl);
                const cleanOcr = (ocrText || '').trim();
                if (cleanOcr.length > 0) {
                  assembledPageTexts.push(`--- Page ${i} ---\n${cleanOcr}`);
                  anyOcrUsed = true;
                } else if (digitalText.length > 0) {
                  assembledPageTexts.push(`--- Page ${i} ---\n${digitalText}`);
                }
              } else if (digitalText.length > 0) {
                assembledPageTexts.push(`--- Page ${i} ---\n${digitalText}`);
              }
            } else if (digitalText.length > 0) {
              assembledPageTexts.push(`--- Page ${i} ---\n${digitalText}`);
            }
          }

          if (assembledPageTexts.length > 0) {
            rawText = assembledPageTexts.join('\n\n');
            if (anyOcrUsed) {
              method = totalDigitalChars < 100 ? 'tesseract.js (pdf ocr)' : 'pdf-parse + tesseract.js (mixed)';
            } else {
              rawText = pdfResult.text || '';
            }
          } else {
            rawText = pdfResult.text || '';
          }
        } else {
          rawText = pdfResult.text || '';
        }
      } catch (ocrErr) {
        console.warn('[extractionService] Warning during PDF page screenshot/OCR fallback:', ocrErr.message);
        rawText = pdfResult.text || '';
      } finally {
        if (pdfResult.parserInstance && typeof pdfResult.parserInstance.destroy === 'function') {
          try {
            await pdfResult.parserInstance.destroy();
          } catch (dErr) {
            /* ignore cleanup error */
          }
        }
      }
    } else {
      rawText = pdfResult.text || '';
    }
  }

  // 2. DOCX Documents
  else if (
    normalizedMime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    fileExt === '.docx'
  ) {
    const mammothResult = await mammoth.extractRawText({ path: filePath });
    rawText = mammothResult.value || '';
    method = 'mammoth';
    // Estimate page count: approx 2500 characters per standard page
    pageCount = Math.max(1, Math.ceil(rawText.length / 2500));
  }

  // 3. Image Documents (PNG, JPG, JPEG)
  else if (
    normalizedMime.startsWith('image/') ||
    ['.png', '.jpg', '.jpeg'].includes(fileExt)
  ) {
    rawText = await performOcr(filePath);
    pageCount = 1;
    method = 'tesseract.js';
  } else {
    throw new Error(`Unsupported MIME type: ${mimeType || fileExt}`);
  }

  // Normalize extracted text
  const cleanText = normalizeText(rawText);

  return {
    text: cleanText,
    pageCount,
    method
  };
}

module.exports = {
  extractText,
  normalizeText,
  parsePdf,
  performOcr
};
