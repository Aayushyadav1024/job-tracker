const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required.'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Role is required.'],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['Applied', 'Online Test', 'Interview', 'Offer', 'Rejected'],
        message: 'Status must be Applied, Online Test, Interview, Offer, or Rejected.',
      },
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    jobLink: {
      type: String,
      trim: true,
      validate: {
        validator(value) {
          if (!value) return true;

          try {
            const url = new URL(value);
            return url.protocol === 'http:' || url.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Job link must be a valid HTTP or HTTPS URL.',
      },
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters.'],
    },
  },
  { timestamps: true },
);

module.exports =
  mongoose.models.Application || mongoose.model('Application', applicationSchema);
