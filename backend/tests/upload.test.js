const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');

describe('Document Upload Validation', () => {
  let token;
  let user;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/legalmitra');
    user = await User.findOne();
    if (!user) {
      user = await User.create({
        username: 'UploadTester',
        name: 'Upload Tester',
        email: `upload_${Date.now()}@test.com`,
        password: 'Password123!'
      });
    }
    token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET || 'supersecretlegalmitrakey',
      { expiresIn: '1h' }
    );
  });

  afterAll(async () => {
    const { processingQueue } = require('../src/jobs/processingJob');
    await processingQueue.drain(4000);
    await mongoose.disconnect();
  });

  it('POST /api/documents/upload - should reject request without a file', async () => {
    const res = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/documents/upload - should reject disallowed file formats (e.g. executable/script)', async () => {
    const res = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', Buffer.from('console.log("bad");'), 'malicious.js');

    expect([400, 415]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/documents/upload - should successfully upload valid PDF document', async () => {
    const dummyPdfContent = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF');
    const res = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${token}`)
      .attach('file', dummyPdfContent, 'sample_agreement.pdf')
      .field('documentType', 'rental_agreement')
      .field('language', 'English');

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.document.id).toBeDefined();
    expect(res.body.data.document.status).toBe('uploaded');
  });
});
