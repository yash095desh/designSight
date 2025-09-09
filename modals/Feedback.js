import mongoose from 'mongoose';

const FeedbackSchema = new mongoose.Schema({
  imageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Image', required: true },
  category: { type: String, required: true },
  severity: { type: String, enum: ['high', 'medium', 'low'], required: true },
  coordinates: {
    x: { type: Number, required: true },
    y: { type: Number, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true }
  },
  message: { type: String, required: true },
  roles: [{ type: String, required: true }],
  createdAt: { type: Date, default: Date.now }
});


export const Feedback = mongoose.models.Feedback || mongoose.model('Feedback', FeedbackSchema);

