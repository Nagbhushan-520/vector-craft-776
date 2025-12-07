const mongoose = require('mongoose');

const elementSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  type: {
    type: String,
    required: true,
    enum: ['text', 'image', 'shape', 'icon', 'background', 'sticker', 'frame', 'border']
  },
  category: {
    type: String,
    required: true,
    trim: true,
    enum: ['basic', 'decorative', 'business', 'social', 'nature', 'technology', 'sports', 'education', 'medical', 'food']
  },
  subcategory: {
    type: String,
    trim: true,
    maxlength: 50
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  thumbnail: {
    type: String,
    required: true
  },
  source: {
    url: {
      type: String,
      required: function() {
        return this.type === 'image' || this.type === 'icon';
      }
    },
    format: {
      type: String,
      enum: ['svg', 'png', 'jpg', 'webp', 'gif']
    },
    size: {
      width: Number,
      height: Number
    }
  },
  properties: {
    defaultWidth: {
      type: Number,
      default: 100
    },
    defaultHeight: {
      type: Number,
      default: 100
    },
    aspectRatio: {
      type: Number,
      default: 1
    },
    isResizable: {
      type: Boolean,
      default: true
    },
    isRotatable: {
      type: Boolean,
      default: true
    },
    maintainAspectRatio: {
      type: Boolean,
      default: false
    },
    minWidth: {
      type: Number,
      default: 10
    },
    minHeight: {
      type: Number,
      default: 10
    },
    maxWidth: {
      type: Number,
      default: 2000
    },
    maxHeight: {
      type: Number,
      default: 2000
    },
    customizable: {
      colors: {
        type: Boolean,
        default: false
      },
      text: {
        type: Boolean,
        default: false
      },
      opacity: {
        type: Boolean,
        default: true
      },
      filters: {
        type: Boolean,
        default: false
      }
    }
  },
  style: {
    defaultColor: {
      type: String,
      default: '#000000'
    },
    defaultOpacity: {
      type: Number,
      default: 1,
      min: 0,
      max: 1
    },
    colorVariants: [{
      name: String,
      color: String,
      thumbnail: String
    }]
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isPremium: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  usage: {
    downloadCount: {
      type: Number,
      default: 0
    },
    lastUsed: {
      type: Date,
      default: Date.now
    },
    popularity: {
      type: Number,
      default: 0
    }
  },
  metadata: {
    author: String,
    license: {
      type: String,
      enum: ['free', 'premium', 'commercial', 'attribution'],
      default: 'free'
    },
    attribution: String,
    keywords: [String],
    fileSize: Number
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  version: {
    type: String,
    default: '1.0.0'
  }
}, {
  timestamps: true
});

// Index for better performance
elementSchema.index({ type: 1, category: 1 });
elementSchema.index({ isActive: 1, isPremium: 1 });
elementSchema.index({ tags: 1 });
elementSchema.index({ 'usage.popularity': -1 });
elementSchema.index({ name: 'text', description: 'text', tags: 'text' });

// Virtual for full source URL
elementSchema.virtual('fullSourceUrl').get(function() {
  if (this.source && this.source.url) {
    return this.source.url.startsWith('http') ? this.source.url : `${process.env.CDN_BASE_URL || '/uploads'}/${this.source.url}`;
  }
  return null;
});

// Update popularity when element is used
elementSchema.methods.incrementUsage = function() {
  this.usage.downloadCount += 1;
  this.usage.lastUsed = new Date();
  this.usage.popularity = this.usage.downloadCount * 0.1 + (Date.now() - this.createdAt) * 0.000001;
  return this.save();
};

module.exports = mongoose.model('Element', elementSchema);