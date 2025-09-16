const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    photoUrl: { type: String, required: [true, 'Photo is required'] }, // path or remote URL
    location: {
      address: { type: String, required: [true, 'Address is required'] },
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true }
      }
    },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'in-progress'],
      default: 'pending'
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rejectionReason: { type: String }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Report', reportSchema);
