const mongoose = require('mongoose');

const TechnologySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  color: { type: String, default: '#6366f1' },
  icon: { type: String, default: 'Code2' },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Technology', TechnologySchema);
