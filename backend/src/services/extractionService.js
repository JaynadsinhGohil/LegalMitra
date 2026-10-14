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

  // 6. Clean leading/trailing whitespace per line and overall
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
 * @returns {Promise<{ text: string, pageCount: number, parserInstance?: any }>}
 */
async function parsePdf(buffer) {
  const pdfParseModule = require('pdf-parse');

  if (typeof pdfParseModule === 'function') {
    const data = await pdfParseModule(buffer);
    return {
      text: data.text || '',
      pageCount: data.numpages || 1
    };
  }

  if (pdfParseModule.PDFParse) {
    const parser = new pdfParseModule.PDFParse({ data: buffer });
    const data = await parser.getText();
    return {
      text: data.text || '',
      pageCount: data.total || (data.pages && data.pages.length) || 1,
      parserInstance: parser
    };
  }

  throw new Error('Unsupported pdf-parse module exports');
}

/**
 * Performs OCR on an image file path or buffer using tesseract.js.
 *
 * @param {string|Buffer} imageSource - Path to image or Buffer
 * @returns {Promise<string>} - Extracted text
 */
async function performOcr(imageSource) {
  const { data } = await Tesseract.recognize(imageSource, 'eng');
  return data?.text || '';
}

/**
 * Extracts text from a document based on its file type and content layer.
 * Fallbacks to Tesseract OCR when extracted text is under ~100 characters.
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

  let rawText = '';
  let pageCount = 1;
  let method = 'pdf-parse';

  // 1. PDF Documents
  if (normalizedMime === 'application/pdf' || fileExt === '.pdf') {
    const pdfResult = await parsePdf(fileBuffer);
    rawText = pdfResult.text;
    pageCount = pdfResult.pageCount;
    method = 'pdf-parse';

    // OCR Fallback for scanned / image-only PDFs when extracted text is < 100 characters
    if (rawText.trim().length < 100) {
      let ocrCombinedText = '';
      if (pdfResult.parserInstance && typeof pdfResult.parserInstance.getImage === 'function') {
        try {
          const imageResult = await pdfResult.parserInstance.getImage({ imageBuffer: true });
          if (imageResult && imageResult.pages) {
            for (const page of imageResult.pages) {
              if (page.images && page.images.length > 0) {
                for (const img of page.images) {
                  if (img.data && img.data.length > 0) {
                    const ocrChunk = await performOcr(Buffer.from(img.data));
                    if (ocrChunk) ocrCombinedText += ocrChunk + '\n\n';
                  }
                }
              }
            }
          }
        } catch (ocrPdfErr) {
          // Fall back gracefully if embedded image extraction fails
        }
      }

      if (ocrCombinedText.trim().length > 0) {
        rawText = ocrCombinedText;
        method = 'tesseract.js (pdf ocr fallback)';
      }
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
