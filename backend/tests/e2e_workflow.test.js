const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs');
const app = require('../src/app');
const User = require('../src/models/User');
const Document = require('../src/models/Document');
const { processingQueue } = require('../src/jobs/processingJob');

describe('Full End-to-End User-Facing Workflow', () => {
  let userA, userB;
  let tokenA, tokenB;
  let uploadedDocId;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/legalmitra');
    }

    const timestamp = Date.now();
    userA = await User.create({
      username: `e2e_userA_${timestamp}`,
      name: 'E2E User A',
      email: `e2e_userA_${timestamp}@test.com`,
      password: 'Password123!'
    });

    userB = await User.create({
      username: `e2e_userB_${timestamp}`,
      name: 'E2E User B',
      email: `e2e_userB_${timestamp}@test.com`,
      password: 'Password123!'
    });

    tokenA = jwt.sign({ id: userA._id, email: userA.email }, process.env.JWT_SECRET || 'supersecretlegalmitrakey', { expiresIn: '1h' });
    tokenB = jwt.sign({ id: userB._id, email: userB.email }, process.env.JWT_SECRET || 'supersecretlegalmitrakey', { expiresIn: '1h' });
  });

  afterAll(async () => {
    await processingQueue.drain(4000);
    if (uploadedDocId) {
      await Document.findByIdAndDelete(uploadedDocId);
    }
    if (userA) await User.findByIdAndDelete(userA._id);
    if (userB) await User.findByIdAndDelete(userB._id);
    await mongoose.disconnect();
  });

  it('1. Uploads valid PDF document successfully', async () => {
    const fixturePath = path.join(__dirname, 'fixtures', 'genuine_scanned_notice.pdf');
    let fileBuffer;
    if (fs.existsSync(fixturePath)) {
      fileBuffer = fs.readFileSync(fixturePath);
    } else {
      fileBuffer = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF');
    }

    const res = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${tokenA}`)
      .attach('file', fileBuffer, 'e2e_notice.pdf')
      .field('documentType', 'property_tax_notice')
      .field('language', 'English');

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.documentId).toBeDefined();

    uploadedDocId = res.body.documentId;
  });

  it('2. Processing completes and status updates to terminal state', async () => {
    // Wait for in-process queue to complete
    await processingQueue.drain(15000);

    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}/status`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(['completed', 'failed']).toContain(res.body.status);
  });

  it('3. Results are saved in MongoDB and accessible via GET /api/documents/:id', async () => {
    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const doc = res.body.data.document;
    expect(doc.id).toBe(uploadedDocId);
    expect(doc.status).toBeDefined();

    if (doc.status === 'completed') {
      expect(doc.analysis).toBeDefined();
      expect(doc.analysis.plainSummary).toBeDefined();
      expect(Array.isArray(doc.analysis.risks)).toBe(true);
    }
  });

  it('4. Refreshing document results returns saved data without re-triggering analysis', async () => {
    const resFirst = await request(app)
      .get(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${tokenA}`);

    const resSecond = await request(app)
      .get(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(resFirst.status).toBe(200);
    expect(resSecond.status).toBe(200);
    expect(resSecond.body.data.document.updatedAt).toBe(resFirst.body.data.document.updatedAt);
  });

  it('5. Tenant isolation: User B cannot access User A document', async () => {
    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('6. Exporting report works for authorized user', async () => {
    const res = await request(app)
      .get(`/api/documents/${uploadedDocId}/export?format=md`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/markdown');
  });
});
