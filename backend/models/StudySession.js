const mongoose = require('mongoose');

const StudySessionSchema = new mongoose.Schema({
  topicId: { type: mongoose.Schema.Types.ObjectId, ref: 'Topic', default: null },
  technologyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Technology', default: null },
  durationMinutes: { type: Number, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('StudySession', StudySessionSchema);
