const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const User = require('../src/models/User');
const Document = require('../src/models/Document');
const { embeddingService } = require('../src/services/embeddingService');
const { aiService } = require('../src/services/aiService');

describe('Grounded Chat API (Retrieval & LLM Mocked)', () => {
  let user, token, doc;
  let getEmbeddingSpy, findSimilarSpy, generateTextSpy;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/legalmitra');

    const timestamp = Date.now();
    user = await User.create({
      username: `chatUser_${timestamp}`,
      name: 'Chat Tester',
      email: `chat_${timestamp}@test.com`,
      password: 'Password123!'
    });

    token = jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET || 'supersecretlegalmitrakey', { expiresIn: '1h' });

    doc = await Document.create({
      userId: user._id,
      title: 'Commercial Lease Agreement',
      originalFileName: 'lease.pdf',
      fileType: 'application/pdf',
      fileSize: 4096,
      status: 'completed',
      extractedText: 'Tenant agrees to pay $2,500 monthly rent. Early termination penalty is $5,000.'
    });
  });

  afterAll(async () => {
    if (doc) await Document.findByIdAndDelete(doc._id);
    if (user) await User.findByIdAndDelete(user._id);
    await mongoose.disconnect();
  });

  beforeEach(() => {
    // Mock Vector Embedding & Similarity Retrieval
    getEmbeddingSpy = jest.spyOn(embeddingService, 'getEmbedding').mockResolvedValue(new Array(768).fill(0.01));
    findSimilarSpy = jest.spyOn(embeddingService, 'findSimilarChunks').mockResolvedValue([
      {
        chunkId: new mongoose.Types.ObjectId(),
        page: 1,
        text: 'Early termination penalty is $5,000 as liquidated damages.',
        score: 0.95
      }
    ]);

    // Mock LLM Response
    generateTextSpy = jest.spyOn(aiService, 'generateText').mockResolvedValue(
      'According to Section 4 [Page 1, Chunk 1], the early termination penalty is $5,000 in liquidated damages.'
    );
  });

  afterEach(() => {
    getEmbeddingSpy.mockRestore();
    findSimilarSpy.mockRestore();
    generateTextSpy.mockRestore();
  });

  it('POST /api/chat - should return grounded answer with source citations', async () => {
    const res = await request(app)
      .post('/api/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({
        documentId: doc._id.toString(),
        message: 'What is the penalty for breaking this lease early?'
      });

    if (res.status !== 200) {
      console.log('Chat Test Error Details:', res.status, res.body);
    }
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.reply || res.body.message).toContain('$5,000');
    expect(res.body.citations).toBeDefined();
    expect(res.body.citations.length).toBeGreaterThan(0);
    expect(res.body.citations[0].page).toBe(1);
  });

  it('POST /api/chat - should reject request without message content', async () => {
    const res = await request(app)
      .post('/api/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({
        documentId: doc._id.toString(),
        message: ''
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
