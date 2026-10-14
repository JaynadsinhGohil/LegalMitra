const analysisService = require('../src/services/analysisService');
const { aiService } = require('../src/services/aiService');

describe('Document Analysis Pipeline (LLM Mocked)', () => {
  const sampleContractText = `
    RESIDENTIAL LEASE AGREEMENT
    This agreement is entered into between Landlord Properties LLC and Tenant John Doe.
    1. Rent Payment: Tenant agrees to pay $1,800 monthly rent on or before the 1st of each month.
    2. Late Fee: A late charge of $150 will be assessed if rent is not received by 5:00 PM on the 5th day of the month.
    3. Expiration: The lease expires on December 31, 2026.
  `;

  let generateJSONSpy;

  beforeEach(() => {
    // Mock the underlying AI call
    generateJSONSpy = jest.spyOn(aiService, 'generateStructuredJson').mockResolvedValue({
      documentType: 'Residential Lease Agreement',
      plainSummary: 'A standard residential rental agreement establishing monthly rent obligations and late fee rules.',
      parties: ['Landlord Properties LLC', 'John Doe'],
      keyDates: [
        { label: 'Rent Due Date', date: '2026-01-01', note: 'Due by 1st of each month' },
        { label: 'Lease Expiration', date: '2026-12-31', note: 'Final tenancy date' }
      ],
      keyTakeaways: [
        'Monthly rent is $1,800 due on the 1st.',
        'Late fee penalty of $150 applies after the 5th.'
      ],
      risks: [
        {
          title: 'Steep Late Penalty',
          severity: 'medium',
          explanation: 'A $150 late fee will be charged if payment is delayed past the 5th.',
          sourceQuote: 'A late charge of $150 will be assessed if rent is not received by 5:00 PM on the 5th day of the month.'
        },
        {
          title: 'Fake Hallucinated Risk',
          severity: 'high',
          explanation: 'Landlord can seize tenant furniture without notice.',
          sourceQuote: 'This sentence does not exist anywhere in the contract.'
        }
      ],
      actionItems: [
        { task: 'Set up recurring monthly bank transfer before the 1st', dueDate: '2026-01-01', priority: 'high' }
      ]
    });
  });

  afterEach(() => {
    generateJSONSpy.mockRestore();
  });

  it('analyzeDocument - should validate structured output and filter out ungrounded risks', async () => {
    const result = await analysisService.analyzeDocument(sampleContractText);

    expect(result).toBeDefined();
    expect(result.documentType).toBe('Residential Lease Agreement');
    expect(result.parties).toContain('John Doe');
    expect(result.keyDates.length).toBe(2);

    // The valid quote MUST be kept
    expect(result.risks.some((r) => r.title === 'Steep Late Penalty')).toBe(true);

    // The fake hallucinated risk whose quote does NOT exist in the document MUST be dropped
    expect(result.risks.some((r) => r.title === 'Fake Hallucinated Risk')).toBe(false);

    expect(result.actionItems.length).toBe(1);
    expect(result.actionItems[0].priority).toBe('high');
  });
});
