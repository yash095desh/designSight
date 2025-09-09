
// models/Image.ts
import mongoose from 'mongoose';


const ImageSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  url: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
  size: { type: Number, required: true },
  type: { type: String, required: true },
  analysisStatus: { 
    type: String, 
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
});


export const Image = mongoose.models.Image || mongoose.model('Image', ImageSchema);
