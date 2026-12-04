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

  it('analyzeDocument - preserves evidence after character 4,000 in long documents and restores altered quotes', async () => {
    // Construct a document > 16,000 characters with evidence deep in page 2 (>10,000 chars in)
    const fillerParagraph = 'This section provides general administrative guidelines, standard boilerplates, definitions of non-material terms, and informational notices.\n\n';
    const page1 = `--- Page 1 ---\nCOMMERCIAL FINANCING AGREEMENT\n` + fillerParagraph.repeat(35); // ~5,000 chars
    const deepQuote = 'SECTION 18. ACCELERATION AND FORFEITURE: If the borrower defaults on any single installment by more than 15 calendar days, the entire remaining loan principal shall immediately become due and payable without demand.';
    const page2 = `\n\n--- Page 2 ---\n` + fillerParagraph.repeat(40) + `\n\n` + deepQuote + `\n\n` + fillerParagraph.repeat(35); // ~11,000 chars
    const longDocumentText = page1 + page2; // > 16,000 characters

    expect(longDocumentText.length).toBeGreaterThan(16000);
    const quoteIndex = longDocumentText.indexOf(deepQuote);
    expect(quoteIndex).toBeGreaterThan(4000);

    generateJSONSpy.mockRestore();

    // Mock AI service to handle Map phase and Reduce phase
    jest.spyOn(aiService, 'generateStructuredJson').mockImplementation(async ({ prompt }) => {
      // If it's a map phase section prompt:
      if (prompt.includes('Section 1 of') || prompt.includes('Section 2 of') || prompt.includes('candidateRisks')) {
        if (prompt.includes(deepQuote)) {
          return {
            summary: 'Section 2 covers default remedies and loan acceleration.',
            parties: ['Commercial Lender Corp', 'Borrower LLC'],
            keyDates: [],
            keyTakeaways: ['Loan can be accelerated upon 15 days default.'],
            candidateRisks: [
              {
                title: 'Immediate Loan Acceleration Default Penalty',
                severity: 'high',
                explanation: 'Lender can demand entire principal immediately after 15 days default.',
                sourceQuote: deepQuote
              }
            ],
            actionItems: []
          };
        }
        return {
          summary: 'Section 1 contains administrative terms and introductory definitions.',
          parties: ['Commercial Lender Corp', 'Borrower LLC'],
          keyDates: [],
          keyTakeaways: ['Standard commercial finance definitions.'],
          candidateRisks: [],
          actionItems: []
        };
      }

      // If it's the final Reduce pass:
      // Model attempts to slightly alter the quote during reduction
      return {
        documentType: 'Commercial Financing Agreement',
        plainSummary: 'A multi-part commercial loan contract with strict default and acceleration penalties.',
        parties: ['Commercial Lender Corp', 'Borrower LLC'],
        keyDates: [],
        keyTakeaways: ['Severe acceleration penalty on late payment.'],
        risks: [
          {
            title: 'Immediate Loan Acceleration Default Penalty',
            severity: 'high',
            explanation: 'Entire loan balance becomes payable immediately upon missing payment.',
            // Altered / paraphrased quote by reduction LLM
            sourceQuote: 'If the borrower defaults on any installment by 15 days, the remaining loan principal becomes due without demand.'
          }
        ],
        actionItems: [
          {
            task: 'Consult a finance attorney regarding acceleration terms',
            dueDate: null,
            priority: 'high'
          }
        ]
      };
    });

    const result = await analysisService.analyzeDocument(longDocumentText);

    expect(result).toBeDefined();
    expect(result.risks.length).toBe(1);

    const accelerationRisk = result.risks[0];
    expect(accelerationRisk.title).toBe('Immediate Loan Acceleration Default Penalty');
    expect(accelerationRisk.severity).toBe('high');
    // The altered quote MUST be restored to the exact verbatim quote from the candidate bank
    expect(accelerationRisk.sourceQuote).toBe(deepQuote);
    // The page number MUST match Page 2 where the clause is located
    expect(accelerationRisk.page).toBe(2);
  });

  it('verifyAndFilterRisks - does not falsely attach quotes to unrelated risks', () => {
    const documentText = `
      --- Page 1 ---
      SECTION 1. CONFIDENTIALITY: The receiving party shall maintain all trade secrets in strict confidence.
      --- Page 2 ---
      SECTION 2. ENVIRONMENTAL INDEMNITY: Tenant shall indemnify landlord against hazardous chemical waste spills.
    `;

    const candidateBank = [
      {
        title: 'Environmental Waste Indemnity Liability',
        severity: 'high',
        explanation: 'Tenant must pay for hazardous waste cleanup.',
        sourceQuote: 'SECTION 2. ENVIRONMENTAL INDEMNITY: Tenant shall indemnify landlord against hazardous chemical waste spills.',
        page: 2
      }
    ];

    // An unrelated hallucinated risk about intellectual property patent infringement
    const unrelatedRisks = [
      {
        title: 'Patent Infringement Lawsuit Risk',
        severity: 'high',
        explanation: 'Infringement of third-party patent designs.',
        sourceQuote: 'The party shall be liable for patent infringement under federal law.'
      }
    ];

    const verified = analysisService.verifyAndFilterRisks(unrelatedRisks, documentText, candidateBank);

    // The unrelated patent risk MUST NOT steal the environmental quote!
    expect(verified.some((r) => r.title === 'Patent Infringement Lawsuit Risk')).toBe(false);
    expect(verified.some((r) => r.sourceQuote.includes('hazardous'))).toBe(false);
  });
});
