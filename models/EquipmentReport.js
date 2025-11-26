const mongoose = require('mongoose');

const equipmentReportSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  photo: {
    type: String, // Base64 string
    default: null
  },
  reportDateTime: {
    type: Date,
    required: true
  },
  laboratory: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('EquipmentReport', equipmentReportSchema);