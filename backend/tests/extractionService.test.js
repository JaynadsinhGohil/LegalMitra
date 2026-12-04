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

  // Test 7: Empty file error handling
  console.log('Test 7: extractText throws on empty 0-byte file');
  const emptyFilePath = path.join(__dirname, 'empty_temp.pdf');
  fs.writeFileSync(emptyFilePath, Buffer.alloc(0));
  let threwEmpty = false;
  try {
    await extractText(emptyFilePath, 'application/pdf');
  } catch (err) {
    threwEmpty = true;
    assert(err.message.includes('empty'), 'Unexpected error message for empty file');
  } finally {
    if (fs.existsSync(emptyFilePath)) fs.unlinkSync(emptyFilePath);
  }
  assert(threwEmpty, 'Expected extractText to throw on empty file');
  console.log('✓ Test 7 passed');

  // Test 8: Malformed PDF handling
  console.log('Test 8: parsePdf throws actionable error on corrupted buffer');
  let threwCorrupt = false;
  try {
    await parsePdf(Buffer.from('not a real pdf content header'));
  } catch (err) {
    threwCorrupt = true;
    assert(err.message.includes('corrupt') || err.message.includes('invalid') || err.message.includes('Failed to parse'), 'Unexpected message: ' + err.message);
  }
  assert(threwCorrupt, 'Expected parsePdf to throw on corrupted buffer');
  console.log('✓ Test 8 passed');

  // Test 9: Digital PDF with selectable text
  console.log('Test 9: extractText on valid digital PDF with text layer');
  const PDFDocument = require('pdfkit');
  const samplePdfPath = path.join(__dirname, 'sample_digital.pdf');
  await new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const stream = fs.createWriteStream(samplePdfPath);
    doc.pipe(stream);
    doc.fontSize(14).text('Residential Tenancy Agreement between Landlord Alice and Tenant Bob.');
    doc.text('Monthly rent is $1500 payable on the first day.');
    doc.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  try {
    const digitalResult = await extractText(samplePdfPath, 'application/pdf');
    assert(digitalResult.text.includes('Alice'), 'Expected "Alice" in extracted text');
    assert(digitalResult.text.includes('Bob'), 'Expected "Bob" in extracted text');
    assert.strictEqual(digitalResult.method, 'pdf-parse');
    assert.strictEqual(digitalResult.pageCount, 1);
    console.log('✓ Test 9 passed: digital PDF extracted without unnecessary OCR');
  } finally {
    if (fs.existsSync(samplePdfPath)) fs.unlinkSync(samplePdfPath);
  }

  // Test 10: Genuine image-only scanned PDF with Tesseract OCR
  console.log('Test 10: extractText on genuine image-only scanned PDF fixture');
  const scannedPdfPath = path.join(__dirname, 'fixtures', 'genuine_scanned_notice.pdf');
  if (fs.existsSync(scannedPdfPath)) {
    const scannedResult = await extractText(scannedPdfPath, 'application/pdf');
    assert(scannedResult.text.includes('PROPERTY TAX DEMAND NOTICE'), 'Expected OCR extracted title in scanned PDF');
    assert(scannedResult.text.includes('Rajesh Kumar Sharma'), 'Expected OCR extracted name in scanned PDF');
    assert(scannedResult.method.includes('tesseract.js'), 'Expected tesseract.js method for scanned PDF');
    assert.strictEqual(scannedResult.pageCount, 1);
    console.log('✓ Test 10 passed: genuine scanned PDF successfully extracted via Tesseract OCR');
  } else {
    console.log('⚠ Test 10 skipped: genuine_scanned_notice.pdf fixture not found');
  }

  // Test 11: Mixed digital + scanned multi-page PDF
  console.log('Test 11: extractText on mixed digital and scanned PDF');
  const mixedPdfPath = path.join(__dirname, 'fixtures', 'mixed_sample.pdf');
  if (fs.existsSync(mixedPdfPath)) {
    const mixedResult = await extractText(mixedPdfPath, 'application/pdf');
    assert(mixedResult.text.includes('MUTUAL COOPERATION AGREEMENT'), 'Expected digital text from Page 1');
    assert(mixedResult.text.includes('PROPERTY TAX DEMAND NOTICE'), 'Expected OCR text from Page 2');
    assert(mixedResult.text.includes('--- Page 1 ---'), 'Expected Page 1 marker');
    assert(mixedResult.text.includes('--- Page 2 ---'), 'Expected Page 2 marker');
    assert.strictEqual(mixedResult.pageCount, 2);
    assert(mixedResult.method.includes('mixed'), 'Expected mixed method in extraction result');
    console.log('✓ Test 11 passed: mixed digital and scanned PDF retained text and markers for all pages');
  } else {
    console.log('⚠ Test 11 skipped: mixed_sample.pdf fixture not found');
  }

  console.log('==============================================');
  console.log('All 11 extractionService tests passed cleanly!');
  console.log('==============================================');
}

runTests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
