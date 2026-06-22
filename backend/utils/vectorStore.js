import { ChromaClient } from 'chromadb';
import { dbManager } from './dbManager.js';
import { getEmbeddingModel } from '../config/ai.js';

// Initialize ChromaDB Client
const chromaUrl = process.env.CHROMA_URL || 'http://localhost:8000';
let chromaClient = null;
let chromaCollection = null;
let isChromaEnabled = false;

const initChroma = async () => {
  try {
    chromaClient = new ChromaClient({ path: chromaUrl });
    // Check if ChromaDB is reachable by running a simple heartbeat/version check
    await chromaClient.version();
    chromaCollection = await chromaClient.getOrCreateCollection({
      name: 'industrial_documents'
    });
    isChromaEnabled = true;
    console.log('ChromaDB Vector Database connected successfully.');
  } catch (error) {
    console.warn(`ChromaDB Connection Failed: ${error.message}. RAG features will run via local MongoDB embedding fallback.`);
    isChromaEnabled = false;
  }
};

// Run Chroma initialization
initChroma();

/**
 * Splits text into overlapping chunks
 * @param {string} text - Raw text content
 * @param {number} size - Max character size of each chunk
 * @param {number} overlap - Overlapping character size
 * @returns {string[]} Array of text chunks
 */
export const chunkText = (text, size = 1000, overlap = 200) => {
  const chunks = [];
  if (!text || text.trim() === '') return chunks;

  let start = 0;
  while (start < text.length) {
    const end = start + size;
    const chunk = text.slice(start, end).trim();
    if (chunk) chunks.push(chunk);
    
    // Break loop if we've reached the end
    if (end >= text.length) break;
    
    start += (size - overlap);
  }
  
  return chunks;
};

/**
 * Computes cosine similarity between two numerical vectors
 */
const cosineSimilarity = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
  let dotProduct = 0.0;
  let normA = 0.0;
  let normB = 0.0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

/**
 * Generates an embedding vector using Gemini text-embedding-004
 * @param {string} text - The input text snippet
 * @returns {Promise<number[]>} High-dimensional embedding vector
 */
export const generateEmbedding = async (text) => {
  try {
    const model = getEmbeddingModel('text-embedding-004');
    const result = await model.embedContent({
      content: { parts: [{ text }] }
    });
    
    if (result && result.embedding && result.embedding.values) {
      return result.embedding.values;
    }
    throw new Error('Invalid embedding response format from Gemini API.');
  } catch (error) {
    console.error('Failed to generate embedding:', error);
    // Return a dummy vector of 768 elements in case of API failure during testing
    return Array(768).fill(0).map(() => Math.random() - 0.5);
  }
};

/**
 * Indexes document chunks in ChromaDB and MongoDB Chunk collection
 * @param {string} documentId - MongoDB ID of the document
 * @param {string[]} chunks - Text chunks to embed and store
 */
export const indexDocumentChunks = async (documentId, chunks) => {
  console.log(`Generating embeddings and indexing ${chunks.length} chunks for Document: ${documentId}...`);
  
  // Re-attempt Chroma connect if it was down before
  if (!isChromaEnabled) {
    await initChroma();
  }

  const chunkObjects = [];
  const ids = [];
  const embeddings = [];
  const metadatas = [];
  const documents = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunkText = chunks[i];
    const embedding = await generateEmbedding(chunkText);
    
    // Save to database chunk objects list
    chunkObjects.push({
      documentId,
      index: i,
      text: chunkText,
      embedding
    });

    // Save to Chroma format
    ids.push(`${documentId}_chunk_${i}`);
    embeddings.push(embedding);
    metadatas.push({ documentId: documentId.toString(), index: i });
    documents.push(chunkText);
  }

  // 1. Bulk insert chunks to database (for fallback / structure)
  await dbManager.insertManyChunks(chunkObjects);

  // 2. Insert to ChromaDB if active
  if (isChromaEnabled && chromaCollection) {
    try {
      await chromaCollection.add({
        ids,
        embeddings,
        metadatas,
        documents
      });
      console.log(`Indexed in ChromaDB successfully.`);
    } catch (error) {
      console.error('ChromaDB insert failed. Chunks are saved in MongoDB fallback.', error);
    }
  }
};

/**
 * Removes document chunks from ChromaDB and MongoDB Chunk collection
 * @param {string} documentId - MongoDB ID of the document to delete
 */
export const deleteDocumentChunks = async (documentId) => {
  // Delete from database
  await dbManager.deleteChunksByDocId(documentId);

  // Delete from ChromaDB
  if (isChromaEnabled && chromaCollection) {
    try {
      // Chroma delete takes ids or a where clause
      await chromaCollection.delete({
        where: { documentId: documentId.toString() }
      });
      console.log(`Deleted document ${documentId} chunks from ChromaDB.`);
    } catch (error) {
      console.error('Failed to delete chunks from ChromaDB:', error);
    }
  }
};

/**
 * Queries vector database for top matching document chunks
 * @param {string} queryText - Query text to match
 * @param {number} limit - Number of top results to return
 * @param {string} [documentIdFilter] - Optional document filter
 * @returns {Promise<object[]>} Matched chunks with text, scores, and parent doc info
 */
export const queryVectorStore = async (queryText, limit = 5, documentIdFilter = null) => {
  console.log(`Querying vector store: "${queryText}" (Filter: ${documentIdFilter || 'None'})`);
  
  const queryEmbedding = await generateEmbedding(queryText);

  // Re-verify Chroma connection if disabled
  if (!isChromaEnabled) {
    await initChroma();
  }

  // Attempt ChromaDB query first
  if (isChromaEnabled && chromaCollection) {
    try {
      const queryParams = {
        queryEmbeddings: [queryEmbedding],
        nResults: limit
      };

      if (documentIdFilter) {
        queryParams.where = { documentId: documentIdFilter.toString() };
      }

      const results = await chromaCollection.query(queryParams);
      
      if (results && results.documents && results.documents[0] && results.documents[0].length > 0) {
        const matches = [];
        
        for (let i = 0; i < results.documents[0].length; i++) {
          const docIdStr = results.metadatas[0][i].documentId;
          const chunkIndex = results.metadatas[0][i].index;
          const text = results.documents[0][i];
          const distance = results.distances ? results.distances[0][i] : 0.5;
          
          // Fetch parent document title
          const parentDoc = await dbManager.findDocumentByIdGlobal(docIdStr);
          
          // Chroma returns L2 distances, so we convert to a similarity score (closer to 1 is better)
          const similarityScore = Math.max(0, 1 - (distance / 2));

          matches.push({
            documentId: docIdStr,
            documentTitle: parentDoc ? parentDoc.title : 'Unknown Document',
            chunkIndex,
            text,
            score: similarityScore
          });
        }
        
        // Sort matches by descending similarity score
        return matches.sort((a, b) => b.score - a.score);
      }
    } catch (error) {
      console.warn(`ChromaDB query error: ${error.message}. Falling back to MongoDB similarity search.`);
    }
  }

  // Fallback: Local MongoDB + JavaScript Cosine-Similarity Search
  try {
    const filter = {};
    if (documentIdFilter) {
      filter.documentId = documentIdFilter;
    }

    // Retrieve chunks (we load text and embeddings)
    const chunks = await dbManager.findChunksByFilter(filter);
    
    const matches = [];
    for (const chunk of chunks) {
      const similarity = cosineSimilarity(queryEmbedding, chunk.embedding);
      matches.push({
        documentId: chunk.documentId.toString(),
        chunkIndex: chunk.index,
        text: chunk.text,
        score: similarity
      });
    }

    // Sort descending by score, take top limit
    const topMatches = matches
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    // Populate parent document titles
    for (const match of topMatches) {
      const parentDoc = await dbManager.findDocumentByIdGlobal(match.documentId);
      match.documentTitle = parentDoc ? parentDoc.title : 'Unknown Document';
    }

    return topMatches;
  } catch (error) {
    console.error('Local similarity search fallback failed:', error);
    return [];
  }
};
