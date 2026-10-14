/**
 * upload_tester.js - Full End-to-End Test Suite for LegalMitra
 * 
 * Pipeline verified:
 * 1. User Registration (POST /api/auth/register)
 * 2. User Login (POST /api/auth/login)
 * 3. Document Upload with real PDF (POST /api/documents/upload)
 * 4. Polling async status until completed (GET /api/documents/:id/status)
 * 5. Fetching structured analysis results (GET /api/documents/:id)
 * 6. Document-grounded chat question with citations (POST /api/chat)
 * 7. Report Export in PDF and Markdown (GET /api/documents/:id/export?format=...)
 * 8. Cascading deletion and cleanup verification (DELETE /api/documents/:id)
 */

const PDFDocument = require('pdfkit');

const BASE_URL = process.env.API_URL || 'http://localhost:5000/api';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};

function logStep(stepNum, title) {
  console.log(`\n${colors.cyan}${colors.bold}[Step ${stepNum}] ${title}${colors.reset}`);
}

function logSuccess(msg) {
  console.log(`  ${colors.green}✔ ${msg}${colors.reset}`);
}

function logError(msg) {
  console.log(`  ${colors.red}✖ ${msg}${colors.reset}`);
}

function generateSamplePdfBuffer() {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const buffers = [];
    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', reject);

    doc.fontSize(18).text('RESIDENTIAL LEASE AGREEMENT', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text('This Residential Lease Agreement is entered into between Landlord Apex Properties LLC and Tenant Alex Johnson on October 15, 2026.');
    doc.moveDown();
    doc.text('1. Term and Rent: The lease term commences on November 1, 2026. Monthly rent of $1,800 is due on the 1st day of each month.');
    doc.moveDown();
    doc.text('2. Late Fee Penalty: If rent is not received by the 5th calendar day, a late penalty fee of $75 shall be assessed immediately.');
    doc.moveDown();
    doc.text('3. Security Deposit: Tenant shall deposit $1,800 as security against damages, refundable within 30 days of lease expiration.');
    doc.moveDown();
    doc.text('4. Early Termination: Tenant may terminate early only by providing 60 days advance written notice and paying a termination fee of $3,600.');
    doc.moveDown();
    doc.text('5. Quiet Enjoyment and Maintenance: Landlord warrants peaceful enjoyment. Tenant must notify landlord within 48 hours of any water leakage.');
    doc.end();
  });
}

async function runE2ETest() {
  console.log(`${colors.bold}${colors.blue}════════════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bold}${colors.blue}        LegalMitra Full End-to-End System Test Suite           ${colors.reset}`);
  console.log(`${colors.bold}${colors.blue}════════════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`Target API: ${BASE_URL}\n`);

  const uniqueId = Date.now();
  const testUser = {
    name: `E2E Tester ${uniqueId}`,
    email: `e2e_user_${uniqueId}@legalmitra.local`,
    password: 'SecurePassword123!',
  };

  let token = null;
  let documentId = null;

  try {
    // ── 1. Register User ──
    logStep(1, 'Registering new user');
    const registerRes = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser),
    });

    const registerData = await registerRes.json();
    if (!registerRes.ok && registerRes.status !== 409) {
      throw new Error(`Registration failed (${registerRes.status}): ${JSON.stringify(registerData)}`);
    }
    logSuccess(`User registered: ${testUser.email}`);

    // ── 2. Login User ──
    logStep(2, 'Authenticating user login');
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testUser.email, password: testUser.password }),
    });

    const loginData = await loginRes.json();
    if (!loginRes.ok) {
      throw new Error(`Login failed (${loginRes.status}): ${JSON.stringify(loginData)}`);
    }

    token = loginData.token || loginData.data?.token;
    if (!token) throw new Error('JWT token not returned in login response');
    logSuccess(`JWT token acquired (${token.substring(0, 16)}...)`);

    // ── 3. Upload Sample PDF ──
    logStep(3, 'Uploading valid sample legal agreement PDF');
    const pdfBuffer = await generateSamplePdfBuffer();
    const pdfBlob = new Blob([pdfBuffer], { type: 'application/pdf' });

    const formData = new FormData();
    formData.append('document', pdfBlob, 'Sample_Lease_Agreement.pdf');
    formData.append('documentType', 'rental_agreement');
    formData.append('title', 'Residential Tenancy Agreement');

    const uploadRes = await fetch(`${BASE_URL}/documents/upload`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const uploadData = await uploadRes.json();
    if (!uploadRes.ok) {
      throw new Error(`Upload failed (${uploadRes.status}): ${JSON.stringify(uploadData)}`);
    }

    documentId = uploadData.data?.document?.id || 
                 uploadData.data?.document?._id || 
                 uploadData.data?.id || 
                 uploadData.id || 
                 uploadData.documentId;

    if (!documentId) throw new Error(`Document ID not returned: ${JSON.stringify(uploadData)}`);
    logSuccess(`Document uploaded successfully. Document ID: ${documentId}`);

    // ── 4. Poll Status Until Completed ──
    logStep(4, 'Polling asynchronous processing pipeline');
    const maxPollAttempts = 30;
    let pollCount = 0;
    let status = 'uploaded';

    while (pollCount < maxPollAttempts) {
      pollCount++;
      await new Promise((r) => setTimeout(r, 1500));

      const statusRes = await fetch(`${BASE_URL}/documents/${documentId}/status`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!statusRes.ok) {
        throw new Error(`Status check failed with code ${statusRes.status}`);
      }

      const statusData = await statusRes.json();
      status = statusData.status || statusData.data?.status;
      process.stdout.write(`  ... poll attempt ${pollCount}/${maxPollAttempts}: current status = "${status}"\r`);

      if (status === 'completed') {
        console.log('');
        logSuccess(`Processing complete! Document status transitioned to "${status}"`);
        break;
      }
      if (status === 'failed') {
        console.log('');
        throw new Error(`Document processing failed: ${statusData.failureReason || 'Unknown error'}`);
      }
    }

    if (status !== 'completed') {
      throw new Error(`Timed out waiting for document processing. Final status: ${status}`);
    }

    // ── 5. Fetch Analysis Results ──
    logStep(5, 'Fetching structured analysis report');
    const docRes = await fetch(`${BASE_URL}/documents/${documentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!docRes.ok) throw new Error(`Fetching document failed: ${docRes.status}`);
    const docData = await docRes.json();
    const doc = docData.data?.document || docData.document || docData;
    const analysis = doc.analysis || doc.analysisResults;

    if (!analysis) throw new Error('Analysis report missing from document data');
    if (!analysis.plainSummary) throw new Error('Plain language summary is missing');
    if (!Array.isArray(analysis.risks)) throw new Error('Risk assessment list is missing');

    logSuccess(`Analysis retrieved: Document Type = "${analysis.documentType || doc.documentType}"`);
    logSuccess(`Summary preview: "${analysis.plainSummary.substring(0, 80)}..."`);
    logSuccess(`Identified risks count: ${analysis.risks.length}`);
    logSuccess(`Identified action items count: ${analysis.actionItems?.length || 0}`);

    // ── 6. Ask Chat Question (Grounded RAG) ──
    logStep(6, 'Asking document-grounded question via AI chat');
    const chatQuestion = 'What is the late penalty fee and when is rent due?';
    const chatRes = await fetch(`${BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        documentId,
        message: chatQuestion,
        question: chatQuestion,
      }),
    });

    if (!chatRes.ok) {
      throw new Error(`Chat query failed (${chatRes.status}): ${await chatRes.text()}`);
    }

    const chatData = await chatRes.json();
    const reply = chatData.reply || chatData.answer || chatData.data?.reply;
    if (!reply) throw new Error('AI answer text missing from chat response');

    logSuccess(`Q: "${chatQuestion}"`);
    logSuccess(`A: "${reply.substring(0, 90)}..."`);
    logSuccess(`Citations provided: ${chatData.citations?.length || 0} chunks cited`);

    // ── 7. Export Document (PDF & Markdown) ──
    logStep(7, 'Testing document export endpoints (PDF & Markdown)');

    // PDF Export
    const pdfExportRes = await fetch(`${BASE_URL}/documents/${documentId}/export?format=pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!pdfExportRes.ok) throw new Error(`PDF export failed with status ${pdfExportRes.status}`);
    const pdfBufferOut = await pdfExportRes.arrayBuffer();
    if (pdfBufferOut.byteLength < 500) throw new Error('Exported PDF buffer is unexpectedly empty or tiny');
    logSuccess(`PDF export verified: received ${pdfBufferOut.byteLength} bytes`);

    // Markdown Export
    const mdExportRes = await fetch(`${BASE_URL}/documents/${documentId}/export?format=md`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!mdExportRes.ok) throw new Error(`Markdown export failed with status ${mdExportRes.status}`);
    const mdText = await mdExportRes.text();
    if (!mdText.includes('# ') && !mdText.includes('Analysis Report')) {
      throw new Error('Exported Markdown missing title header');
    }
    logSuccess(`Markdown export verified: received ${mdText.length} characters`);

    // ── 8. Cascade Deletion ──
    logStep(8, 'Verifying cascade deletion');
    const deleteRes = await fetch(`${BASE_URL}/documents/${documentId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!deleteRes.ok) throw new Error(`Delete failed with status ${deleteRes.status}`);
    logSuccess(`Document ${documentId} deleted successfully`);

    // Confirm 404 upon re-request
    const verifyRes = await fetch(`${BASE_URL}/documents/${documentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (verifyRes.status !== 404) {
      throw new Error(`Expected HTTP 404 for deleted document, got ${verifyRes.status}`);
    }
    logSuccess('Re-request returned HTTP 404 (document permanently removed)');

    console.log(`\n${colors.bold}${colors.green}════════════════════════════════════════════════════════════════${colors.reset}`);
    console.log(`${colors.bold}${colors.green}        ALL E2E INTEGRATION TESTS PASSED PERFECTLY!            ${colors.reset}`);
    console.log(`${colors.bold}${colors.green}════════════════════════════════════════════════════════════════${colors.reset}\n`);

  } catch (err) {
    console.error(`\n${colors.bold}${colors.red}E2E TEST FAILURE:${colors.reset}`, err.message);
    process.exit(1);
  }
}

// Auto-run if executed directly
if (require.main === module) {
  runE2ETest();
}

module.exports = { runE2ETest };
