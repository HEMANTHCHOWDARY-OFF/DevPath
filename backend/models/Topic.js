const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  url: { type: String, required: true }
}, { _id: false });

const TopicSchema = new mongoose.Schema({
  technologyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technology', required: true },
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', default: null },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'Expert'], default: 'Medium' },
  estimatedHours: { type: Number, default: 1, min: 0 },
  notes: { type: String, default: '' },
  resources: [ResourceSchema],
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  completionDate: { type: Date, default: null },
  order: { type: Number, default: 0 }
}, { timestamps: true });

// Index for performance
TopicSchema.index({ technologyId: 1, parentId: 1 });

module.exports = mongoose.model('Topic', TopicSchema);
