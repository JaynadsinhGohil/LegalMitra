const mongoose = require('mongoose');
const Document = require('../src/models/Document');
const User = require('../src/models/User');
const { processingQueue, recoverInterruptedJobs } = require('../src/jobs/processingJob');

describe('Queue Lifecycle and Interrupted Job Recovery', () => {
  let user;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/legalmitra');
    user = await User.findOne();
    if (!user) {
      user = await User.create({
        username: 'QueueTester',
        name: 'Queue Tester',
        email: `queue_${Date.now()}@test.com`,
        password: 'Password123!'
      });
    }
  });

  afterAll(async () => {
    await processingQueue.drain(3000);
    await mongoose.disconnect();
  });

  it('prevents duplicate enqueueing of the same document ID', () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    processingQueue.clear();

    processingQueue.queue.push(fakeId);
    expect(processingQueue.isProcessing(fakeId)).toBe(true);

    const initialLen = processingQueue.queue.length;
    // Attempting to enqueue duplicate
    processingQueue.enqueue(fakeId);

    expect(processingQueue.queue.length).toBe(initialLen);
    processingQueue.clear();
  });

  it('recovers documents stuck in intermediate processing states', async () => {
    processingQueue.clear();

    const stuckDoc = await Document.create({
      userId: user._id,
      title: 'Interrupted Mortgage Notice',
      originalFileName: 'mortgage_notice.pdf',
      fileType: 'application/pdf',
      fileSize: 4096,
      status: 'extracting',
      processingStartedAt: new Date(Date.now() - 60000)
    });

    try {
      const recoveredCount = await recoverInterruptedJobs();
      expect(recoveredCount).toBeGreaterThanOrEqual(1);
      expect(processingQueue.isProcessing(stuckDoc._id)).toBe(true);
    } finally {
      processingQueue.clear();
      await Document.findByIdAndDelete(stuckDoc._id);
    }
  });

  it('drain() resolves cleanly when queue is drained', async () => {
    processingQueue.clear();
    const start = Date.now();
    await processingQueue.drain(1000);
    const duration = Date.now() - start;
    expect(duration).toBeLessThan(1000);
  });
});
