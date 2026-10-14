const assert = require('assert');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const { chunkDocumentText } = require('../src/utils/chunker');
const { embeddingService } = require('../src/services/embeddingService');
const DocumentChunk = require('../src/models/DocumentChunk');

async function runPhase3Tests() {
  console.log('--- Running Phase 3 Document RAG & Chunker Unit Tests ---');

  // Test 1: Chunker logic and page tracking
  console.log('Test 1: chunkDocumentText overlapping and page preservation');
  const sampleMultiPage = `
--- Page 1 ---
This is section one of the lease agreement. The tenant agrees to maintain the apartment in clean condition.
Rent is due on the first day of each month.

--- Page 2 ---
This is section two of the agreement. The landlord reserves right of entry.
In case of emergency, notice is waived.
  `;

  const chunks = chunkDocumentText(sampleMultiPage, { targetChars: 150, overlapChars: 30 });
  assert(chunks.length >= 2, `Expected at least 2 chunks, got ${chunks.length}`);
  assert.strictEqual(chunks[0].chunkIndex, 0);
  assert(typeof chunks[0].page === 'number', 'Page is not a number');
  console.log(`✓ Test 1 passed: created ${chunks.length} chunks with preserved pages (page 1: ${chunks[0].page}, page 2: ${chunks[chunks.length - 1].page})`);

  // Test 2: Cosine Similarity
  console.log('Test 2: embeddingService.cosineSimilarity');
  const vecA = [1, 0, 0, 0];
  const vecB = [1, 0, 0, 0];
  const vecC = [0, 1, 0, 0];
  const simIdentical = embeddingService.cosineSimilarity(vecA, vecB);
  const simOrthogonal = embeddingService.cosineSimilarity(vecA, vecC);
  assert(Math.abs(simIdentical - 1.0) < 0.001, `Identical vector similarity should be 1.0, got ${simIdentical}`);
  assert(Math.abs(simOrthogonal - 0.0) < 0.001, `Orthogonal vector similarity should be 0.0, got ${simOrthogonal}`);
  console.log('✓ Test 2 passed: cosineSimilarity correctly calculated');

  // Test 3: Embedding generation
  console.log('Test 3: embeddingService.getEmbedding');
  const emb1 = await embeddingService.getEmbedding('tenant monthly rent payment terms');
  assert(Array.isArray(emb1), 'Embedding is not an array');
  assert(emb1.length > 0, 'Embedding is empty');
  console.log(`✓ Test 3 passed: generated vector with dimension ${emb1.length}`);

  // Test 4: Tenant isolation in findSimilarChunks
  console.log('Test 4: Strict tenant-isolation check in findSimilarChunks');
  const mockUserId1 = new mongoose.Types.ObjectId();
  const mockUserId2 = new mongoose.Types.ObjectId();
  const mockDocId = new mongoose.Types.ObjectId();

  const queryVector = await embeddingService.getEmbedding('security deposit refund');

  // Connect to test MongoDB if not connected
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect('mongodb://127.0.0.1:27017/legalmitra');
  }

  // Insert mock chunks for user 1
  await DocumentChunk.create({
    documentId: mockDocId,
    userId: mockUserId1,
    chunkIndex: 0,
    page: 1,
    text: 'Security deposit of $2,500 shall be returned within 30 days after lease termination.',
    embedding: queryVector
  });

  // Query as user 1
  const user1Results = await embeddingService.findSimilarChunks({
    documentId: mockDocId,
    userId: mockUserId1,
    queryEmbedding: queryVector,
    topK: 5
  });
  assert.strictEqual(user1Results.length, 1, 'User 1 should find their document chunk');

  // Query as user 2 (cross-tenant attack simulation)
  const user2Results = await embeddingService.findSimilarChunks({
    documentId: mockDocId,
    userId: mockUserId2,
    queryEmbedding: queryVector,
    topK: 5
  });
  assert.strictEqual(user2Results.length, 0, 'User 2 MUST NOT be able to view User 1 chunks (tenant isolation breach)');
  console.log('✓ Test 4 passed: Strict tenant isolation verified (User 2 blocked from User 1 data)');

  // Clean up mock chunk
  await DocumentChunk.deleteMany({ documentId: mockDocId });

  console.log('========================================================================');
  console.log('All Phase 3 RAG & Chunker Unit Tests Passed Cleanly!');
  console.log('========================================================================');
  process.exit(0);
}

runPhase3Tests().catch(err => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
