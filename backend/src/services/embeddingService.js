const { GoogleGenAI } = require('@google/genai');
const OpenAI = require('openai');
const DocumentChunk = require('../models/DocumentChunk');
const { chunkDocumentText } = require('../utils/chunker');

class EmbeddingService {
  constructor() {
    this.provider = (process.env.LLM_PROVIDER || 'gemini').toLowerCase();
    this.geminiApiKey = process.env.GEMINI_API_KEY || '';
    this.openaiApiKey = process.env.OPENAI_API_KEY || '';
    this.geminiModel = process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001';
    this.openaiModel = 'text-embedding-3-small';

    this.geminiClient = null;
    this.openaiClient = null;

    if (this.geminiApiKey) {
      try {
        this.geminiClient = new GoogleGenAI({ apiKey: this.geminiApiKey });
      } catch (err) {
        console.warn('[EmbeddingService] Gemini client initialization error:', err.message);
      }
    }

    if (this.openaiApiKey) {
      try {
        this.openaiClient = new OpenAI({ apiKey: this.openaiApiKey });
      } catch (err) {
        console.warn('[EmbeddingService] OpenAI client initialization error:', err.message);
      }
    }
  }

  /**
   * Deterministic Term-Frequency / Hash embedding generator for offline/test environments
   * when external API keys are not configured. Produces a 64-dimensional unit vector.
   */
  generateDeterministicEmbedding(text, dimensions = 64) {
    const vector = new Array(dimensions).fill(0);
    const words = (text || '').toLowerCase().match(/[a-z0-9]+/g) || [];

    for (const word of words) {
      let hash = 0;
      for (let i = 0; i < word.length; i++) {
        hash = (hash << 5) - hash + word.charCodeAt(i);
        hash |= 0;
      }
      const idx = Math.abs(hash) % dimensions;
      vector[idx] += 1;
    }

    const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0)) || 1;
    return vector.map((v) => Number((v / norm).toFixed(6)));
  }

  /**
   * Generates vector embedding for input text.
   *
   * @param {string} text - Input text string
   * @returns {Promise<number[]>} - Float vector embedding
   */
  async getEmbedding(text) {
    const cleanText = (text || '').trim();
    if (!cleanText) {
      return new Array(64).fill(0);
    }

    const hasLiveKey = Boolean(
      (this.provider === 'openai' && this.openaiApiKey) ||
      (this.provider === 'gemini' && this.geminiApiKey)
    );

    if (!hasLiveKey && process.env.NODE_ENV === 'production') {
      const requiredKey = this.provider === 'openai' ? 'OPENAI_API_KEY' : 'GEMINI_API_KEY';
      throw new Error(`Production requires live vector embeddings, but missing credentials for '${this.provider}'. Set ${requiredKey} in environment variables.`);
    }

    // Fallback if no API key is provided in dev/test
    if (!hasLiveKey) {
      return this.generateDeterministicEmbedding(cleanText);
    }

    try {
      if (this.provider === 'openai' && this.openaiClient) {
        const response = await this.openaiClient.embeddings.create({
          model: this.openaiModel,
          input: cleanText
        });
        return response.data[0].embedding;
      }

      if (this.geminiClient) {
        const response = await this.geminiClient.models.embedContent({
          model: this.geminiModel,
          contents: cleanText
        });
        const values = response.embeddings?.[0]?.values || response.embedding?.values;
        if (values) {
          return values;
        }
      }

      if (this.openaiClient) {
        const response = await this.openaiClient.embeddings.create({
          model: this.openaiModel,
          input: cleanText
        });
        return response.data[0].embedding;
      }

      return this.generateDeterministicEmbedding(cleanText);
    } catch (err) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error(`Live embedding call failed: ${err.message}`);
      }
      console.warn(`[EmbeddingService] External embedding call failed (${err.message}). Using deterministic fallback.`);
      return this.generateDeterministicEmbedding(cleanText);
    }
  }

  /**
   * Computes cosine similarity between two equal-length numerical vectors.
   */
  cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length || vecA.length === 0) {
      return 0;
    }
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    const denominator = Math.sqrt(normA) * Math.sqrt(normB);
    return denominator === 0 ? 0 : dot / denominator;
  }

  /**
   * Chunks extracted text, embeds each chunk, and saves into DocumentChunk collection.
   *
   * @param {Object} params
   * @param {string|mongoose.Types.ObjectId} params.documentId
   * @param {string|mongoose.Types.ObjectId} params.userId
   * @param {string} params.text
   * @returns {Promise<DocumentChunk[]>}
   */
  async embedAndStoreDocumentChunks({ documentId, userId, text }) {
    if (!text || text.trim().length === 0) return [];

    const chunks = chunkDocumentText(text);
    if (chunks.length === 0) return [];

    // Idempotent clean: remove existing chunks for this document
    await DocumentChunk.deleteMany({ documentId, userId });

    const records = [];
    for (const chunk of chunks) {
      const embedding = await this.getEmbedding(chunk.text);
      records.push({
        documentId,
        userId,
        chunkIndex: chunk.chunkIndex,
        page: chunk.page,
        text: chunk.text,
        embedding
      });
    }

    const inserted = await DocumentChunk.insertMany(records);
    console.log(`[EmbeddingService] Stored ${inserted.length} embedded chunks for doc ${documentId}`);
    return inserted;
  }

  /**
   * Retrieves the top-K most relevant chunks using cosine similarity.
   * Always filters by userId and documentId for absolute tenant isolation.
   *
   * Note: Structured behind this interface so it can be swapped with
   * MongoDB Atlas $vectorSearch in production without changing callers.
   *
   * @param {Object} params
   * @param {string|mongoose.Types.ObjectId} params.documentId
   * @param {string|mongoose.Types.ObjectId} params.userId
   * @param {number[]} params.queryEmbedding
   * @param {number} [params.topK=5]
   * @returns {Promise<Array<{ chunkId: string, text: string, page: number, score: number }>>}
   */
  async findSimilarChunks({ documentId, userId, queryEmbedding, topK = 5 }) {
    // Strict tenant isolation: only retrieve chunks belonging to this user and document
    const chunks = await DocumentChunk.find({ documentId, userId }).lean();
    if (!chunks || chunks.length === 0) {
      return [];
    }

    const scored = chunks.map((chunk) => ({
      chunkId: chunk._id.toString(),
      text: chunk.text,
      page: chunk.page,
      chunkIndex: chunk.chunkIndex,
      score: this.cosineSimilarity(queryEmbedding, chunk.embedding)
    }));

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topK);
  }
}

const embeddingService = new EmbeddingService();

module.exports = {
  embeddingService,
  EmbeddingService
};
