const mongoose = require('mongoose');

const designSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Template',
    required: false
  },
  sessionData: {
    elements: [{
      id: String,
      type: {
        type: String,
        enum: ['text', 'image', 'shape', 'background', 'icon']
      },
      properties: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
      },
      position: {
        x: { type: Number, default: 0 },
        y: { type: Number, default: 0 }
      },
      size: {
        width: { type: Number, default: 100 },
        height: { type: Number, default: 100 }
      },
      rotation: { type: Number, default: 0 },
      opacity: { type: Number, default: 1, min: 0, max: 1 },
      zIndex: { type: Number, default: 0 }
    }],
    canvas: {
      width: { type: Number, default: 800 },
      height: { type: Number, default: 600 },
      backgroundColor: { type: String, default: '#ffffff' },
      backgroundImage: String
    },
    settings: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    history: [{
      action: String,
      timestamp: { type: Date, default: Date.now },
      data: mongoose.Schema.Types.Mixed
    }]
  },
  thumbnail: {
    type: String,
    required: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  isTemplate: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  sharedWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  version: {
    type: String,
    default: '1.0.0'
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Update lastModified on save
designSchema.pre('save', function(next) {
  this.lastModified = new Date();
  next();
});

// Index for better performance
designSchema.index({ createdBy: 1, createdAt: -1 });
designSchema.index({ title: 'text', description: 'text' });
designSchema.index({ isPublic: 1 });
designSchema.index({ tags: 1 });

module.exports = mongoose.model('Design', designSchema);