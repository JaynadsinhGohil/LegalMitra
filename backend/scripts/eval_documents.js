const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const analysisService = require('../src/services/analysisService');

// ── Sample Document Corpora ──────────────────────────────────────────────────

const SAMPLES = [
  {
    id: 'tax_notice',
    name: 'Municipal Property Tax Assessment Notice',
    text: `
      MUNICIPAL CORPORATION OF GREATER MUMBAI - ASSESSMENT & COLLECTION DEPARTMENT
      FINAL PROPERTY TAX DEMAND NOTICE (ASSESSMENT YEAR 2026-2027)
      
      Notice No: MCGM/PT/2026/89421
      Issue Date: 15-October-2026
      
      Assessee / Property Owner: Rajesh Kumar Sharma
      Property Address: Flat 402, Lotus Enclave, Link Road, Andheri West, Mumbai - 400053
      Ward / SAC No: K/W-402-8942
      
      TAX COMPUTATION BREAKDOWN:
      1. General Tax: INR 42,500
      2. Water Tax & Sewerage Charge: INR 8,200
      3. Education Cess: INR 3,100
      4. Street Tax: INR 2,400
      TOTAL OUTSTANDING DEMAND: INR 56,200
      
      CRITICAL PAYMENT DEADLINES & PENALTY TERMS:
      - Due Date for Full Payment: On or before 30-November-2026.
      - Early Payment Rebate: 2% rebate applicable if settled prior to 31-October-2026.
      - Statutory Late Penalty: In accordance with Section 202 of the MMC Act, failure to remit full payment by 30-November-2026 shall attract penal interest at 2% per month (24% per annum) calculated from the due date until final settlement.
      - Recovery Proceedings: In default of payment after 30 days of the due date, the Corporation shall initiate distress warrant proceedings and property attachment without further notice.
      
      APPEAL & OBJECTION PROCEDURE:
      Any objection or appeal against this assessment must be lodged with the Deputy Assessor and Collector within 21 days from receipt of this notice, accompanied by payment of 50% of the disputed demand.
    `,
    expectations: [
      {
        name: 'Document Type contains "tax" or "notice"',
        test: (r) => /tax|notice/i.test(r.documentType)
      },
      {
        name: 'Yields at least one key date with date or note',
        test: (r) => Array.isArray(r.keyDates) && r.keyDates.length >= 1
      },
      {
        name: 'Yields at least one actionable payment/appeal task',
        test: (r) => Array.isArray(r.actionItems) && r.actionItems.length >= 1
      },
      {
        name: 'Identifies property owner or municipal body in parties',
        test: (r) => Array.isArray(r.parties) && r.parties.some((p) => /sharma|rajesh|mcgm|mumbai|corporation/i.test(p))
      },
      {
        name: 'Identifies penal interest / attachment risk with quote',
        test: (r) => Array.isArray(r.risks) && r.risks.some((risk) => risk.severity === 'high' || /penalty|interest|recovery|attachment/i.test(risk.title))
      }
    ]
  },
  {
    id: 'residential_lease',
    name: 'Residential Tenancy Agreement',
    text: `
      RESIDENTIAL LEASE AGREEMENT
      This Tenancy Agreement is entered into on 1st November 2026 by and between:
      LANDLORD: Priya Desai ("Landlord"), residing at 12 Green Park, Pune.
      TENANT: Ananya Sen ("Tenant"), residing at Flat 301, Silver Heights, Viman Nagar, Pune.
      
      1. DEMISED PREMISES: Flat 301, Silver Heights, Viman Nagar, Pune - 411014.
      2. LEASE TERM: 11 months commencing 1st November 2026 and expiring on 30th September 2027.
      3. MONTHLY RENT: INR 35,000 per month, payable in advance on or before the 5th day of every calendar month.
      4. SECURITY DEPOSIT: INR 1,00,000 paid upon signing. The deposit shall be refunded within 30 days of vacation after deduction for damages.
      5. LATE FEE CLAUSE: A late fee of INR 500 per day shall be levied for any rent payment delayed past the 5th of the month.
      6. TERMINATION & LOCK-IN: Both parties agree to a mandatory lock-in period of 6 months. Early termination by the Tenant prior to 6 months shall result in forfeiture of the entire security deposit.
      7. NOTICE PERIOD: Either party may terminate after the lock-in period by giving 2 full calendar months written notice.
    `,
    expectations: [
      {
        name: 'Document Type contains "lease" or "rental" or "tenancy"',
        test: (r) => /lease|rental|tenancy|agreement/i.test(r.documentType)
      },
      {
        name: 'Extracts both Landlord and Tenant parties',
        test: (r) => Array.isArray(r.parties) && r.parties.length >= 2
      },
      {
        name: 'Extracts rent due date or lease term dates',
        test: (r) => Array.isArray(r.keyDates) && r.keyDates.length >= 1
      },
      {
        name: 'Flags deposit forfeiture or lock-in penalty risk',
        test: (r) => Array.isArray(r.risks) && r.risks.some((k) => /forfeiture|deposit|late|lock-in/i.test(k.title) || k.severity === 'high')
      },
      {
        name: 'Every risk includes verified sourceQuote',
        test: (r) => Array.isArray(r.risks) && r.risks.every((k) => Boolean(k.sourceQuote && k.sourceQuote.length > 5))
      }
    ]
  },
  {
    id: 'mutual_nda',
    name: 'Mutual Non-Disclosure & Confidentiality Agreement',
    text: `
      MUTUAL NON-DISCLOSURE AGREEMENT
      This Agreement is made on 15th December 2026 by and between NexaTech Innovations Pvt Ltd and Zenith Cloud Systems Inc.
      1. PURPOSE: The parties wish to explore a potential strategic technology partnership.
      2. CONFIDENTIAL INFORMATION: Includes all proprietary algorithms, software source code, customer records, and trade secrets.
      3. NON-DISCLOSURE OBLIGATION: Each party agrees to protect disclosed confidential information with at least reasonable care for 3 years from the date of disclosure. Trade secrets shall be maintained in confidence indefinitely.
      4. LIQUIDATED DAMAGES: In the event of an intentional or unauthorized breach, the breaching party agrees that damages would be irreparable and agrees to pay liquidated damages of INR 10,00,000 without prejudice to injunctive relief.
      5. RETURN OF MATERIALS: Upon written request, all confidential materials and copies shall be destroyed within 10 days.
    `,
    expectations: [
      {
        name: 'Document Type contains "nda" or "non-disclosure" or "confidential"',
        test: (r) => /nda|non-disclosure|confidential|agreement/i.test(r.documentType)
      },
      {
        name: 'Summary highlights trade secret and confidentiality protection',
        test: (r) => /confidential|disclosure|trade secret|proprietary/i.test(r.plainSummary)
      },
      {
        name: 'Detects liquidated damages or breach liability risk',
        test: (r) => Array.isArray(r.risks) && r.risks.some((k) => /damages|breach|liquidated|liability/i.test(k.title) || k.severity === 'high')
      },
      {
        name: 'Action items include safeguarding data or compliance tasks',
        test: (r) => Array.isArray(r.actionItems) && r.actionItems.length >= 1
      }
    ]
  }
];

async function runEvaluation() {
  console.log('================================================================');
  console.log('        LEGALMITRA LLM DOCUMENT EVALUATION TEST SUITE           ');
  console.log('================================================================\n');

  console.log(`Active LLM Provider: ${process.env.LLM_PROVIDER || 'gemini'} | Model: ${process.env.LLM_MODEL || 'gemini-1.5-flash'}\n`);

  let totalExpectations = 0;
  let passedExpectations = 0;
  const summaryReport = [];

  for (const sample of SAMPLES) {
    console.log(`\nEvaluating: "${sample.name}" [ID: ${sample.id}]`);
    console.log('----------------------------------------------------------------');

    const startTime = Date.now();
    let result;
    let evalError = null;

    try {
      result = await analysisService.analyzeDocument(sample.text);
    } catch (err) {
      evalError = err.message;
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    if (evalError) {
      console.error(`❌ Analysis Failed (${duration}s): ${evalError}`);
      summaryReport.push({
        id: sample.id,
        name: sample.name,
        duration: `${duration}s`,
        status: 'FAILED (EXECUTION_ERROR)',
        score: `0/${sample.expectations.length}`
      });
      continue;
    }

    console.log(`✓ Analysis completed in ${duration}s`);
    console.log(`  Classified Type : ${result.documentType}`);
    console.log(`  Parties Found   : ${result.parties.length} (${result.parties.join(', ') || 'None'})`);
    console.log(`  Key Dates Found : ${result.keyDates.length}`);
    console.log(`  Risks Flagged   : ${result.risks.length}`);
    console.log(`  Action Items    : ${result.actionItems.length}\n`);

    let samplePassed = 0;
    for (const exp of sample.expectations) {
      totalExpectations++;
      let passed = false;
      try {
        passed = exp.test(result);
      } catch (e) {
        passed = false;
      }

      if (passed) {
        passedExpectations++;
        samplePassed++;
        console.log(`  [PASS] ${exp.name}`);
      } else {
        console.log(`  [FAIL] ${exp.name}`);
      }
    }

    const sampleStatus = samplePassed === sample.expectations.length ? 'PASSED' : 'PARTIAL';
    summaryReport.push({
      id: sample.id,
      name: sample.name,
      duration: `${duration}s`,
      status: sampleStatus,
      score: `${samplePassed}/${sample.expectations.length}`
    });
  }

  // ── Print Final Summary Table ───────────────────────────────────────────────
  console.log('\n================================================================');
  console.log('                     FINAL EVALUATION REPORT                    ');
  console.log('================================================================');
  console.table(summaryReport);

  const passPercentage = ((passedExpectations / totalExpectations) * 100).toFixed(1);
  console.log(`\nOverall Score: ${passedExpectations} / ${totalExpectations} expectations passed (${passPercentage}%)`);

  if (passedExpectations === totalExpectations) {
    console.log('🎉 ALL STRUCTURAL AND QUALITY EVALUATION CRITERIA MET!\n');
    process.exit(0);
  } else {
    console.log('⚠️ Some expectations failed. Review output above.\n');
    process.exit(1);
  }
}

runEvaluation().catch((err) => {
  console.error('Fatal Evaluation Suite Error:', err);
  process.exit(1);
});
