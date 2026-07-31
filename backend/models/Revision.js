const mongoose = require('mongoose');

const RevisionSchema = new mongoose.Schema({
  topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', required: true },
  scheduledDate: { type: String, required: true }, // YYYY-MM-DD
  intervalDays: { type: Number, default: 1 },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Revision', RevisionSchema);
