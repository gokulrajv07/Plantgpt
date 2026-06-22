import mongoose from 'mongoose';

const ChunkSchema = new mongoose.Schema({
  documentId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Document', 
    required: true 
  },
  index: { 
    type: Number, 
    required: true 
  },
  text: { 
    type: String, 
    required: true 
  },
  embedding: { 
    type: [Number], 
    required: true 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Compound index on documentId and index
ChunkSchema.index({ documentId: 1, index: 1 });

const Chunk = mongoose.model('Chunk', ChunkSchema);
export default Chunk;
