import fs from 'fs';
import path from 'path';
import { dbManager } from '../utils/dbManager.js';
import { extractTextFromFile, extractMetadata } from '../utils/parser.js';
import { chunkText, indexDocumentChunks, deleteDocumentChunks } from '../utils/vectorStore.js';

/**
 * @desc    Upload and process an industrial document
 * @route   POST /api/documents/upload
 * @access  Private (Auth required)
 */
export const uploadDocument = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded. Please select a valid document.' });
  }

  const { filename, path: filepath, size: fileSize } = req.file;
  const fileExt = path.extname(filename).slice(1);
  const title = req.body.title || path.basename(req.file.originalname, path.extname(req.file.originalname));

  try {
    // 1. Parse text from file based on format
    console.log(`Parsing document file: ${filename} (${fileExt})...`);
    const extractedText = await extractTextFromFile(filepath, fileExt);

    if (!extractedText || extractedText.trim() === '') {
      // Remove local file since it's empty / unparseable
      if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
      return res.status(400).json({ message: 'The uploaded file is empty or contains no parseable text.' });
    }

    // 2. Extract metadata and tags using Gemini API (or rule-based fallback)
    console.log('Extracting industrial categories, equipment names, maintenance plans, and safety warnings...');
    const metadata = await extractMetadata(extractedText);

    // 3. Create document record in database
    const document = await dbManager.createDocument({
      title,
      filename,
      filepath,
      fileType: fileExt,
      fileSize,
      uploadedBy: req.user._id,
      textLength: extractedText.length,
      category: metadata.category,
      summary: metadata.summary,
      extractedEquipment: metadata.extractedEquipment,
      extractedMaintenance: metadata.extractedMaintenance,
      extractedSafety: metadata.extractedSafety
    });

    // 4. Chunk text and generate vector embeddings
    console.log('Chunking text content and generating vector embeddings...');
    const chunks = chunkText(extractedText, 1000, 200);
    
    if (chunks.length > 0) {
      await indexDocumentChunks(document._id, chunks);
    }

    return res.status(201).json({
      message: 'Document uploaded and indexed successfully.',
      document
    });
  } catch (error) {
    console.error('Failed to upload and index document:', error);
    
    // Clean up uploaded file from local filesystem on failure
    if (fs.existsSync(filepath)) {
      try {
        fs.unlinkSync(filepath);
      } catch (err) {
        console.error('File cleanup error:', err.message);
      }
    }

    return res.status(500).json({ message: `Failed to process document: ${error.message}` });
  }
};

/**
 * @desc    Get all user documents
 * @route   GET /api/documents
 * @access  Private (Auth required)
 */
export const getDocuments = async (req, res) => {
  try {
    const documents = await dbManager.findDocumentsByUser(req.user._id);
    return res.json(documents);
  } catch (error) {
    console.error('Fetch documents error:', error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Get document details by ID
 * @route   GET /api/documents/:id
 * @access  Private (Auth required)
 */
export const getDocumentById = async (req, res) => {
  try {
    const document = await dbManager.findDocumentById(req.params.id, req.user._id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found or access denied.' });
    }
    
    return res.json(document);
  } catch (error) {
    console.error('Fetch document detail error:', error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
};

/**
 * @desc    Delete a document
 * @route   DELETE /api/documents/:id
 * @access  Private (Auth required)
 */
export const deleteDocument = async (req, res) => {
  try {
    const document = await dbManager.findDocumentById(req.params.id, req.user._id);
    
    if (!document) {
      return res.status(404).json({ message: 'Document not found or access denied.' });
    }

    // 1. Delete associated chunks from ChromaDB and MongoDB
    console.log(`Deleting vector embeddings for Document ID: ${document._id}...`);
    await deleteDocumentChunks(document._id);

    // 2. Delete physical file from disk
    if (fs.existsSync(document.filepath)) {
      try {
        fs.unlinkSync(document.filepath);
        console.log(`Deleted local file from disk: ${document.filepath}`);
      } catch (err) {
        console.error('Disk file deletion failed:', err.message);
      }
    }

    // 3. Delete Document record from database
    await dbManager.deleteDocument(document._id, req.user._id);

    return res.json({ message: 'Document and its embeddings deleted successfully.' });
  } catch (error) {
    console.error('Deletion error:', error);
    return res.status(500).json({ message: `Server error: ${error.message}` });
  }
};
