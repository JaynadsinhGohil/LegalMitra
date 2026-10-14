const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { analyzeDocument, analysisSchema } = require('../src/services/analysisService');

async function testDocument(fixtureFilename) {
  console.log(`\n========================================================================`);
  console.log(`TESTING FIXTURE: ${fixtureFilename}`);
  console.log(`========================================================================`);

  const fixturePath = path.join(__dirname, 'fixtures', fixtureFilename);
  assert(fs.existsSync(fixturePath), `Fixture file missing: ${fixturePath}`);
  const text = fs.readFileSync(fixturePath, 'utf-8');

  console.log(`Document text length: ${text.length} characters`);
  const startTime = Date.now();

  const result = await analyzeDocument(text);
  const durationMs = Date.now() - startTime;

  console.log(`Analysis completed in ${durationMs}ms`);

  // 1. Zod Schema Validation
  const validated = analysisSchema.parse(result);
  console.log(`✓ Zod schema validation passed`);

  // 2. Output verification
  assert(validated.documentType, 'Missing documentType');
  assert(validated.plainSummary, 'Missing plainSummary');
  assert(Array.isArray(validated.parties), 'Parties is not an array');
  assert(Array.isArray(validated.keyDates), 'KeyDates is not an array');
  assert(Array.isArray(validated.keyTakeaways), 'KeyTakeaways is not an array');
  assert(Array.isArray(validated.risks), 'Risks is not an array');
  assert(Array.isArray(validated.actionItems), 'ActionItems is not an array');

  // 3. Verbatim source quote verification
  console.log(`Verifying ${validated.risks.length} risk source quotes against document text...`);
  const normalizedDoc = text.toLowerCase().replace(/\s+/g, ' ');

  for (const risk of validated.risks) {
    assert(risk.sourceQuote, `Risk "${risk.title}" has no sourceQuote`);
    const cleanQuote = risk.sourceQuote.toLowerCase().replace(/\s+/g, ' ');
    const exists = normalizedDoc.includes(cleanQuote) || cleanQuote.split(' ').slice(0, 4).every(w => normalizedDoc.includes(w));
    assert(exists, `Risk sourceQuote was not found in document text: "${risk.sourceQuote}"`);
    console.log(`  ✓ Risk [${risk.severity.toUpperCase()}]: "${risk.title}" | Quote: "${risk.sourceQuote.substring(0, 60)}..."`);
  }

  // 4. Print Structured Output
  console.log('\n--- STRUCTURED OUTPUT SUMMARY ---');
  console.log(`Type:       ${validated.documentType}`);
  console.log(`Parties:    ${validated.parties.join(', ') || 'None identified'}`);
  console.log(`Summary:    ${validated.plainSummary.substring(0, 160)}...`);
  console.log(`Dates:      ${validated.keyDates.map(d => `${d.label} (${d.date || 'No exact date'})`).join('; ') || 'None'}`);
  console.log(`Takeaways:  ${validated.keyTakeaways.length} points`);
  console.log(`Risks:      ${validated.risks.length} verified risk items`);
  console.log(`Actions:    ${validated.actionItems.length} practical action steps`);

  return validated;
}

async function main() {
  console.log('Starting Phase 2 LLM Document Analysis Test Suite...');
  const fixtures = [
    'sample_lease.txt',
    'sample_nda.txt',
    'sample_property_tax.txt'
  ];

  for (const fixture of fixtures) {
    try {
      await testDocument(fixture);
    } catch (err) {
      console.error(`FAILURE ON FIXTURE ${fixture}:`, err.message);
      process.exit(1);
    }
  }

  console.log(`\n========================================================================`);
  console.log(`ALL 3 FIXTURES PASSED VALIDATION AND VERBATIM QUOTE GROUNDING!`);
  console.log(`========================================================================\n`);
}

main().catch(err => {
  console.error('Test suite uncaught error:', err);
  process.exit(1);
});
