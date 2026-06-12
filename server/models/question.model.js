const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    options: {
      type: [String],
      required: true,
      set(value) {
        return Array.isArray(value) ? value.map((option) => String(option).trim()) : value;
      },
      validate: {
        validator: (value) =>
          Array.isArray(value) &&
          value.length >= 2 &&
          value.every((option) => option.length > 0),
        message: 'Question must have at least 2 non-empty options'
      }
    },
    keywords: {
      type: [String],
      default: [],
      set(value) {
        return Array.isArray(value)
          ? value.map((keyword) => String(keyword).trim()).filter(Boolean)
          : [];
      }
    },
    correctAnswerIndex: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator(value) {
          return Array.isArray(this.options) && value < this.options.length;
        },
        message: 'Correct answer index must point to an existing option'
      }
    }
  },
  { timestamps: true }
);

questionSchema.index({ text: 1 });

module.exports = mongoose.model('Question', questionSchema);
