/**
 * Chunker utility for legal documents.
 * Splits text into overlapping chunks (~600 tokens / ~2400 chars, ~100 tokens / ~400 chars overlap)
 * while preserving page numbers and paragraph/sentence boundaries.
 */

const TARGET_CHUNK_CHARS = 2400; // ~600 tokens
const OVERLAP_CHARS = 400;        // ~100 tokens

/**
 * Splits extractedText into overlapping chunks, tracking page numbers where available.
 *
 * @param {string} text - Extracted document text
 * @param {Object} [options]
 * @param {number} [options.targetChars=2400]
 * @param {number} [options.overlapChars=400]
 * @returns {Array<{ text: string, page: number, chunkIndex: number }>}
 */
function chunkDocumentText(text, options = {}) {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return [];
  }

  const targetChars = options.targetChars || TARGET_CHUNK_CHARS;
  const overlapChars = options.overlapChars || OVERLAP_CHARS;

  // Split into page blocks if page markers or form-feeds exist
  // Matches: \f, "--- Page X ---", "Page X of Y", "Page X", "[Page X]"
  const pageRegex = /(?:\f|\n---\s*Page\s*(\d+)\s*---|\n\s*\[Page\s*(\d+)\]|\n\s*Page\s*(\d+)(?:\s*(?:of|\/)\s*\d+)?\n)/gi;

  const pageMatches = [];
  let match;
  while ((match = pageRegex.exec(text)) !== null) {
    const pageNum = parseInt(match[1] || match[2] || match[3] || '1', 10);
    pageMatches.push({ index: match.index, pageNum });
  }

  const getPageForOffset = (charOffset) => {
    if (pageMatches.length === 0) {
      // Estimate based on ~2500 chars per standard printed page
      return Math.max(1, Math.floor(charOffset / 2500) + 1);
    }
    let currentPage = 1;
    for (const pm of pageMatches) {
      if (charOffset >= pm.index) {
        currentPage = pm.pageNum;
      } else {
        break;
      }
    }
    return currentPage;
  };

  // Split text into paragraphs first to avoid awkward mid-sentence breaks
  const paragraphs = text.split(/\n\s*\n/);
  const chunks = [];
  let currentChunk = '';
  let chunkStartIndex = 0;
  let currentOffset = 0;
  let chunkIndex = 0;

  for (const para of paragraphs) {
    const trimmedPara = para.trim();
    if (!trimmedPara) {
      currentOffset += para.length + 2;
      continue;
    }

    if ((currentChunk.length + trimmedPara.length) > targetChars && currentChunk.length > 0) {
      const page = getPageForOffset(chunkStartIndex);
      chunks.push({
        text: currentChunk.trim(),
        page,
        chunkIndex: chunkIndex++
      });

      // Maintain overlap from previous chunk
      const overlapStart = Math.max(0, currentChunk.length - overlapChars);
      const overlapText = currentChunk.substring(overlapStart);
      currentChunk = overlapText + '\n\n' + trimmedPara;
      chunkStartIndex = currentOffset - overlapText.length;
    } else {
      if (!currentChunk) {
        chunkStartIndex = currentOffset;
      }
      currentChunk += (currentChunk.length ? '\n\n' : '') + trimmedPara;
    }

    currentOffset += para.length + 2;
  }

  if (currentChunk.trim().length > 0) {
    chunks.push({
      text: currentChunk.trim(),
      page: getPageForOffset(chunkStartIndex),
      chunkIndex: chunkIndex++
    });
  }

  return chunks;
}

module.exports = {
  chunkDocumentText,
  TARGET_CHUNK_CHARS,
  OVERLAP_CHARS
};
