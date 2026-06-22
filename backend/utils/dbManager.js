import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Document from '../models/Document.js';
import Chunk from '../models/Chunk.js';

const DATA_DIR = './data';
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const DOCUMENTS_FILE = path.join(DATA_DIR, 'documents.json');
const CHUNKS_FILE = path.join(DATA_DIR, 'chunks.json');

// Ensure data folder and backup files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]');
if (!fs.existsSync(DOCUMENTS_FILE)) fs.writeFileSync(DOCUMENTS_FILE, '[]');
if (!fs.existsSync(CHUNKS_FILE)) fs.writeFileSync(CHUNKS_FILE, '[]');

const readJson = (filePath) => {
  try {
    if (!fs.existsSync(filePath)) return [];
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error(`Error reading database file ${filePath}:`, err);
    return [];
  }
};

const writeJson = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing database file ${filePath}:`, err);
  }
};

const isMongoConnected = () => mongoose.connection.readyState === 1;

export const dbManager = {
  // Users
  findUserByEmailOrUsername: async (email, username) => {
    if (isMongoConnected()) {
      try {
        return await User.findOne({ 
          $or: [
            ...(email ? [{ email: email.toLowerCase() }] : []),
            ...(username ? [{ username }] : [])
          ]
        });
      } catch (err) {
        console.warn('MongoDB query failed, falling back to JSON storage.', err.message);
      }
    }
    
    const users = readJson(USERS_FILE);
    return users.find(u => 
      (email && u.email.toLowerCase() === email.toLowerCase()) || 
      (username && u.username === username)
    );
  },

  findUserById: async (id) => {
    if (isMongoConnected()) {
      try {
        return await User.findById(id).select('-password');
      } catch (err) {
        console.warn('MongoDB query failed, falling back to JSON storage.', err.message);
      }
    }
    
    const users = readJson(USERS_FILE);
    const user = users.find(u => u._id === id.toString());
    if (user) {
      const { password, ...rest } = user;
      return rest;
    }
    return null;
  },

  createUser: async (userData) => {
    if (isMongoConnected()) {
      try {
        return await User.create({
          username: userData.username,
          email: userData.email.toLowerCase(),
          password: userData.password
        });
      } catch (err) {
        console.warn('MongoDB create failed, falling back to JSON storage.', err.message);
      }
    }
    
    const users = readJson(USERS_FILE);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);
    
    const newUser = {
      _id: new mongoose.Types.ObjectId().toString(),
      username: userData.username,
      email: userData.email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    writeJson(USERS_FILE, users);
    return newUser;
  },

  verifyPassword: async (user, password) => {
    // If Mongoose model instance
    if (user && typeof user.comparePassword === 'function') {
      return await user.comparePassword(password);
    }
    // Else local JSON hashed check
    return await bcrypt.compare(password, user.password);
  },

  // Documents
  countDocuments: async (userId) => {
    if (isMongoConnected()) {
      try {
        return await Document.countDocuments({ uploadedBy: userId });
      } catch (err) {
        console.warn('MongoDB query failed, falling back to JSON storage.', err.message);
      }
    }
    
    const docs = readJson(DOCUMENTS_FILE);
    return docs.filter(d => d.uploadedBy === userId.toString()).length;
  },

  findDocumentsByUser: async (userId) => {
    if (isMongoConnected()) {
      try {
        return await Document.find({ uploadedBy: userId }).sort({ createdAt: -1 });
      } catch (err) {
        console.warn('MongoDB query failed, falling back to JSON storage.', err.message);
      }
    }
    
    const docs = readJson(DOCUMENTS_FILE);
    return docs
      .filter(d => d.uploadedBy === userId.toString())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  findDocumentById: async (id, userId) => {
    if (isMongoConnected()) {
      try {
        return await Document.findOne({ _id: id, uploadedBy: userId });
      } catch (err) {
        console.warn('MongoDB query failed, falling back to JSON storage.', err.message);
      }
    }
    
    const docs = readJson(DOCUMENTS_FILE);
    return docs.find(d => d._id === id.toString() && d.uploadedBy === userId.toString());
  },

  findDocumentByIdGlobal: async (id) => {
    if (isMongoConnected()) {
      try {
        return await Document.findById(id);
      } catch (err) {
        console.warn('MongoDB query failed, falling back to JSON storage.', err.message);
      }
    }
    
    const docs = readJson(DOCUMENTS_FILE);
    return docs.find(d => d._id === id.toString());
  },

  createDocument: async (docData) => {
    if (isMongoConnected()) {
      try {
        const doc = new Document(docData);
        return await doc.save();
      } catch (err) {
        console.warn('MongoDB save failed, falling back to JSON storage.', err.message);
      }
    }
    
    const docs = readJson(DOCUMENTS_FILE);
    const newDoc = {
      _id: new mongoose.Types.ObjectId().toString(),
      ...docData,
      uploadedBy: docData.uploadedBy.toString(),
      createdAt: new Date().toISOString()
    };
    
    docs.push(newDoc);
    writeJson(DOCUMENTS_FILE, docs);
    return newDoc;
  },

  deleteDocument: async (id, userId) => {
    if (isMongoConnected()) {
      try {
        return await Document.deleteOne({ _id: id, uploadedBy: userId });
      } catch (err) {
        console.warn('MongoDB delete failed, falling back to JSON storage.', err.message);
      }
    }
    
    const docs = readJson(DOCUMENTS_FILE);
    const filtered = docs.filter(d => !(d._id === id.toString() && d.uploadedBy === userId.toString()));
    writeJson(DOCUMENTS_FILE, filtered);
    return { deletedCount: docs.length - filtered.length };
  },

  // Chunks
  insertManyChunks: async (chunksArray) => {
    if (isMongoConnected()) {
      try {
        return await Chunk.insertMany(chunksArray);
      } catch (err) {
        console.warn('MongoDB insert failed, falling back to JSON storage.', err.message);
      }
    }
    
    const chunks = readJson(CHUNKS_FILE);
    const formatted = chunksArray.map(c => ({
      _id: new mongoose.Types.ObjectId().toString(),
      documentId: c.documentId.toString(),
      index: c.index,
      text: c.text,
      embedding: c.embedding,
      createdAt: new Date().toISOString()
    }));
    
    chunks.push(...formatted);
    writeJson(CHUNKS_FILE, chunks);
    return formatted;
  },

  deleteChunksByDocId: async (documentId) => {
    if (isMongoConnected()) {
      try {
        return await Chunk.deleteMany({ documentId });
      } catch (err) {
        console.warn('MongoDB delete failed, falling back to JSON storage.', err.message);
      }
    }
    
    const chunks = readJson(CHUNKS_FILE);
    const filtered = chunks.filter(c => c.documentId !== documentId.toString());
    writeJson(CHUNKS_FILE, filtered);
    return { deletedCount: chunks.length - filtered.length };
  },

  findChunksByFilter: async (filter) => {
    if (isMongoConnected()) {
      try {
        return await Chunk.find(filter).select('documentId index text embedding');
      } catch (err) {
        console.warn('MongoDB fetch failed, falling back to JSON storage.', err.message);
      }
    }
    
    const chunks = readJson(CHUNKS_FILE);
    if (filter.documentId) {
      return chunks.filter(c => c.documentId === filter.documentId.toString());
    }
    return chunks;
  }
};
