import { getGeminiModel } from '../config/ai.js';
import { queryVectorStore } from '../utils/vectorStore.js';
import { dbManager } from '../utils/dbManager.js';

/**
 * @desc    Ask a question using RAG (Retrieval-Augmented Generation) over document embeddings
 * @route   POST /api/chat
 * @access  Private (Auth required)
 */
export const queryRAG = async (req, res) => {
  const { message, documentId } = req.body;

  if (!message || message.trim() === '') {
    return res.status(400).json({ message: 'Question prompt cannot be empty.' });
  }

  try {
    // 1. Check if user has uploaded any documents
    const totalDocs = await dbManager.countDocuments(req.user._id);
    if (totalDocs === 0) {
      return res.json({
        answer: "Welcome! To start asking questions, please upload some industrial documents (PDFs, Word files, Excel spreadsheets, or TXT manuals) using the **Documents** tab. Since no files have been uploaded yet, I don't have local documents to reference.",
        citations: []
      });
    }

    // 2. Perform vector search (via Chroma or local similarity fallback)
    // If documentId filter is supplied, scope search to that file only
    const matchedChunks = await queryVectorStore(message, 5, documentId);

    // 3. Construct Context for Prompt
    let contextText = '';
    const citations = [];

    matchedChunks.forEach((chunk, index) => {
      contextText += `[Source #${index + 1}] Document: "${chunk.documentTitle}", Chunk: #${chunk.chunkIndex}\nExcerpt: ${chunk.text}\n\n`;
      citations.push({
        id: `${chunk.documentId}_${chunk.chunkIndex}`,
        documentId: chunk.documentId,
        documentTitle: chunk.documentTitle,
        chunkIndex: chunk.chunkIndex,
        text: chunk.text,
        score: chunk.score
      });
    });

    // 4. Construct System instructions + context + user prompt
    const model = getGeminiModel('gemini-1.5-flash');

    const prompt = `You are "Antigravity-IKIP", a highly specialized Industrial Knowledge AI assistant. Your goal is to help operators, engineers, and safety officers query industrial documentation.

Answer the User's Question based strictly on the provided Context Excerpts.

INSTRUCTIONS:
1. Ground your answer in the Context Excerpts. Use the [Source #X] tag (e.g. [Source #1]) immediately after a fact to cite which document it came from.
2. If the context does not contain enough information to answer the question, state: "Based on your uploaded documentation, I could not find a specific answer to this question." Then, provide a general industrial best-practices response, clearly stating that this is general advice and NOT retrieved from their files.
3. Be professional, clear, and format your response in readable markdown. Use bolding, bullet points, or numbering for procedural steps.
4. Always prioritize safety. If the question asks about safety or hazardous processes (LOTO, high pressure, high voltage), emphasize safety precautions.

--------------------
CONTEXT EXCERPTS:
${contextText || 'No relevant documentation found.'}
--------------------
USER'S QUESTION:
${message}

ASSISTANT RESPONSE (Remember to write citations inline as [Source #X]):`;

    // 5. Generate content
    console.log('Sending RAG prompt to Gemini API...');
    const result = await model.generateContent(prompt);
    const answer = result.response.text();

    return res.json({
      answer,
      citations
    });
  } catch (error) {
    console.error('RAG query failed:', error);
    return res.status(500).json({ message: `Failed to generate answer: ${error.message}` });
  }
};

/**
 * @desc    Perform semantic vector search for document chunks
 * @route   POST /api/chat/search
 * @access  Private (Auth required)
 */
export const searchChunks = async (req, res) => {
  const { query, documentId, limit } = req.body;

  if (!query || query.trim() === '') {
    return res.status(400).json({ message: 'Search query cannot be empty.' });
  }

  try {
    const results = await queryVectorStore(query, limit || 10, documentId);
    return res.json(results);
  } catch (error) {
    console.error('Semantic search failed:', error);
    return res.status(500).json({ message: `Search failed: ${error.message}` });
  }
};

