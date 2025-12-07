const Template = require('../models/Template');
const mongoose = require('mongoose');

// Get all templates
const getAllTemplates = async (req, res) => {
  try {
    const { category, isActive, page = 1, limit = 10, search } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (category) {
      filter.category = category;
    }
    
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Fetch templates with pagination
    const templates = await Template.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    
    // Get total count for pagination
    const totalTemplates = await Template.countDocuments(filter);
    const totalPages = Math.ceil(totalTemplates / parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: {
        templates,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalTemplates,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      },
      message: 'Templates retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to retrieve templates'
    });
  }
};

// Get templates by category
const getTemplatesByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const { isActive, page = 1, limit = 10, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    // Validate category
    const validCategories = ['web', 'mobile', 'email', 'document', 'presentation'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid category',
        message: `Category must be one of: ${validCategories.join(', ')}`
      });
    }
    
    // Build filter object
    const filter = { category };
    
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
    
    // Fetch templates with pagination
    const templates = await Template.find(filter)
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    
    // Get total count for pagination
    const totalTemplates = await Template.countDocuments(filter);
    const totalPages = Math.ceil(totalTemplates / parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: {
        category,
        templates,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalTemplates,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        }
      },
      message: `Templates in category '${category}' retrieved successfully`
    });
  } catch (error) {
    console.error('Error fetching templates by category:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to retrieve templates by category'
    });
  }
};

// Get template by ID
const getTemplateById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid template ID',
        message: 'The provided template ID is not valid'
      });
    }
    
    // Find template by ID
    const template = await Template.findById(id)
      .populate('createdBy', 'name email')
      .lean();
    
    if (!template) {
      return res.status(404).json({
        success: false,
        error: 'Template not found',
        message: `Template with ID '${id}' does not exist`
      });
    }
    
    // Check if template is active
    if (!template.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Template not available',
        message: 'The requested template is not currently active'
      });
    }
    
    res.status(200).json({
      success: true,
      data: {
        template
      },
      message: 'Template retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching template by ID:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to retrieve template'
    });
  }
};

module.exports = {
  getAllTemplates,
  getTemplatesByCategory,
  getTemplateById
};