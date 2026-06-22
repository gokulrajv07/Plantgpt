import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true, 
    trim: true 
  },
  filename: { 
    type: String, 
    required: true 
  },
  filepath: { 
    type: String, 
    required: true 
  },
  fileType: { 
    type: String, 
    required: true 
  },
  fileSize: { 
    type: Number, 
    required: true 
  },
  uploadedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  textLength: { 
    type: Number, 
    default: 0 
  },
  extractedEquipment: [
    { type: String, trim: true }
  ],
  extractedMaintenance: [
    { type: String, trim: true }
  ],
  extractedSafety: [
    { type: String, trim: true }
  ],
  category: { 
    type: String, 
    enum: ['Safety', 'Maintenance', 'Operations', 'Technical', 'General'],
    default: 'General'
  },
  summary: { 
    type: String, 
    default: '' 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

// Indexing for search performance
DocumentSchema.index({ title: 'text', extractedEquipment: 'text', extractedMaintenance: 'text', extractedSafety: 'text' });

const Document = mongoose.model('Document', DocumentSchema);
export default Document;
