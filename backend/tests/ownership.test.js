const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');
const Document = require('../src/models/Document');

describe('Document Ownership & Tenant Isolation', () => {
  let userA, userB;
  let tokenA, tokenB;
  let docA;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/legalmitra');

    const timestamp = Date.now();
    userA = await User.create({
      username: `ownerA_${timestamp}`,
      name: 'Owner A',
      email: `ownerA_${timestamp}@test.com`,
      password: 'Password123!'
    });

    userB = await User.create({
      username: `intruderB_${timestamp}`,
      name: 'Intruder B',
      email: `intruderB_${timestamp}@test.com`,
      password: 'Password123!'
    });

    tokenA = jwt.sign({ id: userA._id, email: userA.email }, process.env.JWT_SECRET || 'supersecretlegalmitrakey', { expiresIn: '1h' });
    tokenB = jwt.sign({ id: userB._id, email: userB.email }, process.env.JWT_SECRET || 'supersecretlegalmitrakey', { expiresIn: '1h' });

    docA = await Document.create({
      userId: userA._id,
      title: 'Confidential Patent License',
      originalFileName: 'patent_license.pdf',
      fileType: 'application/pdf',
      fileSize: 2048,
      status: 'completed',
      extractedText: 'Confidential patent terms between parties.'
    });
  });

  afterAll(async () => {
    if (docA) await Document.findByIdAndDelete(docA._id);
    if (userA) await User.findByIdAndDelete(userA._id);
    if (userB) await User.findByIdAndDelete(userB._id);
    await mongoose.disconnect();
  });

  it('GET /api/documents/:id - User A can access their own document', async () => {
    const res = await request(app)
      .get(`/api/documents/${docA._id}`)
      .set('Authorization', `Bearer ${tokenA}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('GET /api/documents/:id - User B CANNOT access User A document (404 Access Denied)', async () => {
    const res = await request(app)
      .get(`/api/documents/${docA._id}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('DELETE /api/documents/:id - User B CANNOT delete User A document', async () => {
    const res = await request(app)
      .delete(`/api/documents/${docA._id}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/documents/:id/export - User B CANNOT export User A document', async () => {
    const res = await request(app)
      .get(`/api/documents/${docA._id}/export?format=pdf`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(404);
  });

  it('GET /api/chat/history/:id - User B CANNOT access User A chat history', async () => {
    const res = await request(app)
      .get(`/api/chat/history/${docA._id}`)
      .set('Authorization', `Bearer ${tokenB}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
