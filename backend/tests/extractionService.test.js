const assert = require('assert');
const path = require('path');
const fs = require('fs');
const { extractText, normalizeText, parsePdf } = require('../src/services/extractionService');

async function runTests() {
  console.log('--- Running extractionService Unit Tests ---');

  // Test 1: Text Normalization - Page numbers & headers
  console.log('Test 1: normalizeText removes page markers');
  const rawWithPageNumbers = `
    Page 1 of 12
    This is the first clause of the agreement.
    -- 2 of 12 --
    This is the second clause.
    - 3 -
    This is the third clause.
  `;
  const normalized1 = normalizeText(rawWithPageNumbers);
  assert(!normalized1.includes('Page 1 of 12'), 'Page marker not removed');
  assert(!normalized1.includes('-- 2 of 12 --'), 'Page joiner not removed');
  assert(!normalized1.includes('- 3 -'), 'Dash page number not removed');
  console.log('✓ Test 1 passed');

  // Test 2: Text Normalization - Hyphenation across line breaks
  console.log('Test 2: normalizeText fixes hyphenation across line breaks');
  const rawHyphenated = 'The ten-\nant shall pay rent on the first busi-\nness day of each month.';
  const normalized2 = normalizeText(rawHyphenated);
  assert(normalized2.includes('tenant'), `Expected "tenant", got: "${normalized2}"`);
  assert(normalized2.includes('business'), `Expected "business", got: "${normalized2}"`);
  assert(!normalized2.includes('ten-'), 'Hyphenated word left in text');
  console.log('✓ Test 2 passed');

  // Test 3: Text Normalization - Soft line breaks in sentences & paragraphs
  console.log('Test 3: normalizeText joins broken sentences while preserving paragraphs');
  const rawBreaks = `
    This is a long sentence that broke
    in the middle of the line.

    This is a completely separate paragraph
    that also has a broken sentence.
  `;
  const normalized3 = normalizeText(rawBreaks);
  assert(normalized3.includes('sentence that broke in the middle'), 'Soft line break was not joined');
  assert(normalized3.includes('\n\n'), 'Paragraph break was not preserved');
  console.log('✓ Test 3 passed');

  // Test 4: Text Normalization - Whitespace collapsing
  console.log('Test 4: normalizeText collapses multiple spaces and tabs');
  const rawSpaces = 'This    has    excessive   \t  horizontal    spaces.';
  const normalized4 = normalizeText(rawSpaces);
  assert.strictEqual(normalized4, 'This has excessive horizontal spaces.');
  console.log('✓ Test 4 passed');

  // Test 5: Real PDF Extraction - property_tax_notice.pdf
  console.log('Test 5: extractText on property_tax_notice.pdf');
  const testPdfPath = path.join(__dirname, '../../property_tax_notice.pdf');
  if (fs.existsSync(testPdfPath)) {
    const result = await extractText(testPdfPath, 'application/pdf');
    assert(result !== null && typeof result === 'object', 'Result is not an object');
    assert('text' in result, 'Result missing "text" property');
    assert('pageCount' in result, 'Result missing "pageCount" property');
    assert('method' in result, 'Result missing "method" property');
    assert(result.pageCount >= 1, `Expected pageCount >= 1, got ${result.pageCount}`);
    console.log(`✓ Test 5 passed: extracted pageCount=${result.pageCount}, method=${result.method}, textLength=${result.text.length}`);
  } else {
    console.log('Skipping Test 5: property_tax_notice.pdf not found');
  }

  // Test 6: Nonexistent file error handling
  console.log('Test 6: extractText throws on nonexistent file');
  let threw = false;
  try {
    await extractText('/path/to/nonexistent/file.pdf', 'application/pdf');
  } catch (err) {
    threw = true;
    assert(err.message.includes('File does not exist'), 'Unexpected error message');
  }
  assert(threw, 'Expected extractText to throw on missing file');
  console.log('✓ Test 6 passed');

  console.log('=============================================');
  console.log('All extractionService tests passed cleanly!');
  console.log('=============================================');
}

runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
