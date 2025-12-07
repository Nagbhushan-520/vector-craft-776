const Design = require('../models/Design');
const mongoose = require('mongoose');

// Create a new design
const createDesign = async (req, res) => {
  try {
    const {
      title,
      description,
      templateId,
      sessionData,
      thumbnail,
      tags,
      isPublic,
      isTemplate,
      createdBy
    } = req.body;
    
    // Validate required fields
    if (!title) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Title is required'
      });
    }
    
    // Validate templateId if provided
    if (templateId && !mongoose.Types.ObjectId.isValid(templateId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid template ID',
        message: 'The provided template ID is not valid'
      });
    }
    
    // Validate createdBy if provided
    if (createdBy && !mongoose.Types.ObjectId.isValid(createdBy)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID',
        message: 'The provided user ID is not valid'
      });
    }
    
    // Validate sessionData structure
    if (sessionData) {
      if (sessionData.elements && !Array.isArray(sessionData.elements)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid session data',
          message: 'Elements must be an array'
        });
      }
      
      // Validate each element
      if (sessionData.elements) {
        for (const element of sessionData.elements) {
          if (!element.id || !element.type) {
            return res.status(400).json({
              success: false,
              error: 'Invalid element data',
              message: 'Each element must have an id and type'
            });
          }
          
          const validTypes = ['text', 'image', 'shape', 'background', 'icon'];
          if (!validTypes.includes(element.type)) {
            return res.status(400).json({
              success: false,
              error: 'Invalid element type',
              message: `Element type must be one of: ${validTypes.join(', ')}`
            });
          }
        }
      }
    }
    
    // Create new design
    const designData = {
      title: title.trim(),
      description: description ? description.trim() : undefined,
      templateId: templateId || undefined,
      sessionData: sessionData || {
        elements: [],
        canvas: {
          width: 800,
          height: 600,
          backgroundColor: '#ffffff'
        },
        settings: {},
        history: []
      },
      thumbnail,
      tags: tags || [],
      isPublic: isPublic || false,
      isTemplate: isTemplate || false,
      createdBy: createdBy || undefined
    };
    
    const design = new Design(designData);
    const savedDesign = await design.save();
    
    // Populate references for response
    const populatedDesign = await Design.findById(savedDesign._id)
      .populate('templateId', 'name category')
      .populate('createdBy', 'name email')
      .lean();
    
    res.status(201).json({
      success: true,
      data: {
        design: populatedDesign
      },
      message: 'Design created successfully'
    });
  } catch (error) {
    console.error('Error creating design:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Invalid input data',
        details: validationErrors
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to create design'
    });
  }
};

// Update an existing design
const updateDesign = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      templateId,
      sessionData,
      thumbnail,
      tags,
      isPublic,
      isTemplate
    } = req.body;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid design ID',
        message: 'The provided design ID is not valid'
      });
    }
    
    // Check if design exists
    const existingDesign = await Design.findById(id);
    if (!existingDesign) {
      return res.status(404).json({
        success: false,
        error: 'Design not found',
        message: `Design with ID '${id}' does not exist`
      });
    }
    
    // Validate templateId if provided
    if (templateId && !mongoose.Types.ObjectId.isValid(templateId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid template ID',
        message: 'The provided template ID is not valid'
      });
    }
    
    // Validate sessionData structure if provided
    if (sessionData) {
      if (sessionData.elements && !Array.isArray(sessionData.elements)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid session data',
          message: 'Elements must be an array'
        });
      }
      
      // Validate each element if elements are provided
      if (sessionData.elements) {
        for (const element of sessionData.elements) {
          if (!element.id || !element.type) {
            return res.status(400).json({
              success: false,
              error: 'Invalid element data',
              message: 'Each element must have an id and type'
            });
          }
          
          const validTypes = ['text', 'image', 'shape', 'background', 'icon'];
          if (!validTypes.includes(element.type)) {
            return res.status(400).json({
              success: false,
              error: 'Invalid element type',
              message: `Element type must be one of: ${validTypes.join(', ')}`
            });
          }
        }
      }
    }
    
    // Build update object with only provided fields
    const updateData = {};
    
    if (title !== undefined) {
      updateData.title = title.trim();
    }
    
    if (description !== undefined) {
      updateData.description = description ? description.trim() : '';
    }
    
    if (templateId !== undefined) {
      updateData.templateId = templateId;
    }
    
    if (sessionData !== undefined) {
      updateData.sessionData = {
        ...existingDesign.sessionData.toObject(),
        ...sessionData
      };
      
      // Add to history if sessionData is being updated
      if (!updateData.sessionData.history) {
        updateData.sessionData.history = [];
      }
      updateData.sessionData.history.push({
        action: 'update',
        timestamp: new Date(),
        data: {
          previousSessionData: existingDesign.sessionData,
          newSessionData: sessionData
        }
      });
    }
    
    if (thumbnail !== undefined) {
      updateData.thumbnail = thumbnail;
    }
    
    if (tags !== undefined) {
      updateData.tags = tags;
    }
    
    if (isPublic !== undefined) {
      updateData.isPublic = isPublic;
    }
    
    if (isTemplate !== undefined) {
      updateData.isTemplate = isTemplate;
    }
    
    // Update the design
    const updatedDesign = await Design.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    )
    .populate('templateId', 'name category')
    .populate('createdBy', 'name email')
    .lean();
    
    res.status(200).json({
      success: true,
      data: {
        design: updatedDesign
      },
      message: 'Design updated successfully'
    });
  } catch (error) {
    console.error('Error updating design:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Invalid input data',
        details: validationErrors
      });
    }
    
    // Handle cast errors (invalid ObjectId)
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid data format',
        message: 'One or more fields have invalid format'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to update design'
    });
  }
};

// Get design by ID
const getDesignById = async (req, res) => {
  try {
    const { id } = req.params;
    const { includeHistory = false, userId } = req.query;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid design ID',
        message: 'The provided design ID is not valid'
      });
    }
    
    // Find design by ID
    const design = await Design.findById(id)
      .populate('templateId', 'name category description')
      .populate('createdBy', 'name email')
      .populate('sharedWith.user', 'name email')
      .lean();
    
    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found',
        message: `Design with ID '${id}' does not exist`
      });
    }
    
    // Check if user has access to the design
    const hasAccess = (
      design.isPublic ||
      (userId && design.createdBy && design.createdBy._id.toString() === userId) ||
      (userId && design.sharedWith && design.sharedWith.some(share => share.user._id.toString() === userId))
    );
    
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
        message: 'You do not have permission to access this design'
      });
    }
    
    // Remove history from session data if not requested
    if (!includeHistory && design.sessionData && design.sessionData.history) {
      design.sessionData = {
        ...design.sessionData,
        history: undefined
      };
    }
    
    // Get user permission level if user is provided
    let userPermission = null;
    if (userId) {
      if (design.createdBy && design.createdBy._id.toString() === userId) {
        userPermission = 'owner';
      } else if (design.sharedWith) {
        const sharedEntry = design.sharedWith.find(share => share.user._id.toString() === userId);
        if (sharedEntry) {
          userPermission = sharedEntry.permission;
        }
      } else if (design.isPublic) {
        userPermission = 'view';
      }
    }
    
    res.status(200).json({
      success: true,
      data: {
        design,
        userPermission
      },
      message: 'Design retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching design by ID:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to retrieve design'
    });
  }
};

// Helper function to generate SVG from design data
const generateSVG = (design) => {
  const { canvas, elements } = design.sessionData;
  const { width = 800, height = 600, backgroundColor = '#ffffff' } = canvas;
  
  let svgContent = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
  
  // Add background
  svgContent += `<rect width="${width}" height="${height}" fill="${backgroundColor}"/>`;
  
  // Sort elements by zIndex
  const sortedElements = [...(elements || [])].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
  
  // Add elements
  sortedElements.forEach(element => {
    const { type, position, size, properties, rotation, opacity } = element;
    const x = position?.x || 0;
    const y = position?.y || 0;
    const w = size?.width || 100;
    const h = size?.height || 100;
    const transform = rotation ? `rotate(${rotation} ${x + w/2} ${y + h/2})` : '';
    const opacityAttr = opacity !== undefined ? `opacity="${opacity}"` : '';
    
    switch (type) {
      case 'text':
        const fontSize = properties?.fontSize || 14;
        const fontFamily = properties?.fontFamily || 'Arial';
        const color = properties?.color || '#000000';
        const text = properties?.text || 'Sample Text';
        svgContent += `<text x="${x}" y="${y + fontSize}" font-size="${fontSize}" font-family="${fontFamily}" fill="${color}" transform="${transform}" ${opacityAttr}>${text}</text>`;
        break;
        
      case 'shape':
        const shape = properties?.shape || 'rectangle';
        const fillColor = properties?.fill || '#cccccc';
        const strokeColor = properties?.stroke || '#000000';
        const strokeWidth = properties?.strokeWidth || 1;
        
        if (shape === 'rectangle') {
          svgContent += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" transform="${transform}" ${opacityAttr}/>`;
        } else if (shape === 'circle') {
          const cx = x + w/2;
          const cy = y + h/2;
          const r = Math.min(w, h) / 2;
          svgContent += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${strokeWidth}" transform="${transform}" ${opacityAttr}/>`;
        }
        break;
        
      case 'image':
        const src = properties?.src || '';
        if (src) {
          svgContent += `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${src}" transform="${transform}" ${opacityAttr}/>`;
        }
        break;
        
      default:
        // Placeholder for unsupported elements
        svgContent += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f0f0f0" stroke="#cccccc" stroke-dasharray="5,5" transform="${transform}" ${opacityAttr}/>`;
    }
  });
  
  svgContent += '</svg>';
  return svgContent;
};

// Export design to SVG/PDF
const exportDesign = async (req, res) => {
  try {
    const { id } = req.params;
    const { format = 'svg', quality = 'high', userId } = req.query;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid design ID',
        message: 'The provided design ID is not valid'
      });
    }
    
    // Validate format
    const validFormats = ['svg', 'pdf', 'png', 'jpg'];
    if (!validFormats.includes(format.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'Invalid format',
        message: `Format must be one of: ${validFormats.join(', ')}`
      });
    }
    
    // Find design by ID
    const design = await Design.findById(id)
      .populate('createdBy', 'name email')
      .lean();
    
    if (!design) {
      return res.status(404).json({
        success: false,
        error: 'Design not found',
        message: `Design with ID '${id}' does not exist`
      });
    }
    
    // Check if user has access to the design
    const hasAccess = (
      design.isPublic ||
      (userId && design.createdBy && design.createdBy._id.toString() === userId) ||
      (userId && design.sharedWith && design.sharedWith.some(share => share.user._id.toString() === userId))
    );
    
    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
        message: 'You do not have permission to export this design'
      });
    }
    
    // Check if design has session data
    if (!design.sessionData || !design.sessionData.canvas) {
      return res.status(400).json({
        success: false,
        error: 'Invalid design data',
        message: 'Design does not contain exportable data'
      });
    }
    
    const filename = `${design.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_${Date.now()}`;
    
    if (format.toLowerCase() === 'svg') {
      // Generate SVG
      const svgContent = generateSVG(design);
      
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}.svg"`);
      res.setHeader('Content-Length', Buffer.byteLength(svgContent));
      
      res.send(svgContent);
    } else {
      // For other formats (PDF, PNG, JPG), return a JSON response with export data
      // In a real implementation, you would use libraries like puppeteer, canvas, or pdf-lib
      const exportData = {
        designId: design._id,
        title: design.title,
        format: format.toLowerCase(),
        quality,
        canvas: design.sessionData.canvas,
        elements: design.sessionData.elements,
        exportUrl: `/api/designs/${id}/export?format=${format}&quality=${quality}`,
        downloadUrl: `https://example.com/exports/${filename}.${format}`,
        estimatedSize: '2.5MB', // Placeholder
        processingTime: '5-10 seconds' // Placeholder
      };
      
      res.status(200).json({
        success: true,
        data: {
          export: exportData,
          message: `Export to ${format.toUpperCase()} format initiated. In a production environment, this would generate the actual file.`
        },
        message: `Design export to ${format.toUpperCase()} format prepared successfully`
      });
    }
  } catch (error) {
    console.error('Error exporting design:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to export design'
    });
  }
};

module.exports = {
  createDesign,
  updateDesign,
  getDesignById,
  exportDesign
};