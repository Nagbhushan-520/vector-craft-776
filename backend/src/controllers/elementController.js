const Element = require('../models/Element');

// Get all elements
const getAllElements = async (req, res) => {
  try {
    const {
      type,
      category,
      subcategory,
      isPremium,
      isActive = true,
      search,
      tags,
      sortBy = 'popularity',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;
    
    // Build filter object
    const filter = {};
    
    if (type) {
      const validTypes = ['text', 'image', 'shape', 'icon', 'background', 'sticker', 'frame', 'border'];
      if (validTypes.includes(type)) {
        filter.type = type;
      } else {
        return res.status(400).json({
          success: false,
          error: 'Invalid type',
          message: `Type must be one of: ${validTypes.join(', ')}`
        });
      }
    }
    
    if (category) {
      const validCategories = ['basic', 'decorative', 'business', 'social', 'nature', 'technology', 'sports', 'education', 'medical', 'food'];
      if (validCategories.includes(category)) {
        filter.category = category;
      } else {
        return res.status(400).json({
          success: false,
          error: 'Invalid category',
          message: `Category must be one of: ${validCategories.join(', ')}`
        });
      }
    }
    
    if (subcategory) {
      filter.subcategory = subcategory;
    }
    
    if (isPremium !== undefined) {
      filter.isPremium = isPremium === 'true';
    }
    
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    
    // Search functionality
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
        { 'metadata.keywords': { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Tags filter
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim());
      filter.tags = { $in: tagArray };
    }
    
    // Build sort object
    const sort = {};
    const validSortFields = ['popularity', 'createdAt', 'name', 'downloadCount', 'lastUsed'];
    
    if (validSortFields.includes(sortBy)) {
      if (sortBy === 'popularity' || sortBy === 'downloadCount') {
        sort[`usage.${sortBy === 'downloadCount' ? 'downloadCount' : 'popularity'}`] = sortOrder === 'desc' ? -1 : 1;
      } else if (sortBy === 'lastUsed') {
        sort['usage.lastUsed'] = sortOrder === 'desc' ? -1 : 1;
      } else {
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
      }
    } else {
      sort['usage.popularity'] = -1; // Default sort
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitNum = Math.min(parseInt(limit), 100); // Maximum 100 elements per request
    
    // Fetch elements with pagination
    const elements = await Element.find(filter)
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .lean();
    
    // Get total count for pagination
    const totalElements = await Element.countDocuments(filter);
    const totalPages = Math.ceil(totalElements / limitNum);
    
    // Get categories and types for filtering info
    const availableCategories = await Element.distinct('category', { isActive: true });
    const availableTypes = await Element.distinct('type', { isActive: true });
    const availableTags = await Element.distinct('tags', { isActive: true });
    
    // Transform elements to include full URLs
    const transformedElements = elements.map(element => ({
      ...element,
      thumbnail: element.thumbnail?.startsWith('http') ? element.thumbnail : `${process.env.CDN_BASE_URL || '/uploads'}/${element.thumbnail}`,
      fullSourceUrl: element.source?.url ? 
        (element.source.url.startsWith('http') ? element.source.url : `${process.env.CDN_BASE_URL || '/uploads'}/${element.source.url}`) : null
    }));
    
    res.status(200).json({
      success: true,
      data: {
        elements: transformedElements,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalElements,
          elementsPerPage: limitNum,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        },
        filters: {
          availableCategories: availableCategories.sort(),
          availableTypes: availableTypes.sort(),
          availableTags: availableTags.slice(0, 50).sort(), // Limit tags for performance
          appliedFilters: {
            type,
            category,
            subcategory,
            isPremium,
            isActive,
            search,
            tags,
            sortBy,
            sortOrder
          }
        }
      },
      message: 'Elements retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching elements:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to retrieve elements'
    });
  }
};

// Get elements by category
const getElementsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const {
      type,
      subcategory,
      isPremium,
      isActive = true,
      search,
      tags,
      sortBy = 'popularity',
      sortOrder = 'desc',
      page = 1,
      limit = 20
    } = req.query;
    
    // Validate category
    const validCategories = ['basic', 'decorative', 'business', 'social', 'nature', 'technology', 'sports', 'education', 'medical', 'food'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid category',
        message: `Category must be one of: ${validCategories.join(', ')}`
      });
    }
    
    // Build filter object
    const filter = { category };
    
    if (type) {
      const validTypes = ['text', 'image', 'shape', 'icon', 'background', 'sticker', 'frame', 'border'];
      if (validTypes.includes(type)) {
        filter.type = type;
      } else {
        return res.status(400).json({
          success: false,
          error: 'Invalid type',
          message: `Type must be one of: ${validTypes.join(', ')}`
        });
      }
    }
    
    if (subcategory) {
      filter.subcategory = subcategory;
    }
    
    if (isPremium !== undefined) {
      filter.isPremium = isPremium === 'true';
    }
    
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }
    
    // Search functionality within category
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
        { 'metadata.keywords': { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Tags filter
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : tags.split(',').map(tag => tag.trim());
      filter.tags = { $in: tagArray };
    }
    
    // Build sort object
    const sort = {};
    const validSortFields = ['popularity', 'createdAt', 'name', 'downloadCount', 'lastUsed'];
    
    if (validSortFields.includes(sortBy)) {
      if (sortBy === 'popularity' || sortBy === 'downloadCount') {
        sort[`usage.${sortBy === 'downloadCount' ? 'downloadCount' : 'popularity'}`] = sortOrder === 'desc' ? -1 : 1;
      } else if (sortBy === 'lastUsed') {
        sort['usage.lastUsed'] = sortOrder === 'desc' ? -1 : 1;
      } else {
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
      }
    } else {
      sort['usage.popularity'] = -1; // Default sort
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitNum = Math.min(parseInt(limit), 100); // Maximum 100 elements per request
    
    // Fetch elements with pagination
    const elements = await Element.find(filter)
      .populate('createdBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limitNum)
      .lean();
    
    // Get total count for pagination
    const totalElements = await Element.countDocuments(filter);
    const totalPages = Math.ceil(totalElements / limitNum);
    
    // Get subcategories and types within this category
    const availableSubcategories = await Element.distinct('subcategory', { category, isActive: true });
    const availableTypes = await Element.distinct('type', { category, isActive: true });
    const availableTags = await Element.distinct('tags', { category, isActive: true });
    
    // Get category statistics
    const categoryStats = {
      totalElements: await Element.countDocuments({ category, isActive: true }),
      premiumElements: await Element.countDocuments({ category, isActive: true, isPremium: true }),
      freeElements: await Element.countDocuments({ category, isActive: true, isPremium: false }),
      typeDistribution: {}
    };
    
    // Get type distribution for this category
    for (const type of availableTypes) {
      categoryStats.typeDistribution[type] = await Element.countDocuments({ 
        category, 
        type, 
        isActive: true 
      });
    }
    
    // Transform elements to include full URLs
    const transformedElements = elements.map(element => ({
      ...element,
      thumbnail: element.thumbnail?.startsWith('http') ? element.thumbnail : `${process.env.CDN_BASE_URL || '/uploads'}/${element.thumbnail}`,
      fullSourceUrl: element.source?.url ? 
        (element.source.url.startsWith('http') ? element.source.url : `${process.env.CDN_BASE_URL || '/uploads'}/${element.source.url}`) : null
    }));
    
    res.status(200).json({
      success: true,
      data: {
        category,
        elements: transformedElements,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalElements,
          elementsPerPage: limitNum,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1
        },
        categoryInfo: {
          name: category,
          description: getCategoryDescription(category),
          stats: categoryStats
        },
        filters: {
          availableSubcategories: availableSubcategories.filter(sub => sub).sort(),
          availableTypes: availableTypes.sort(),
          availableTags: availableTags.slice(0, 50).sort(), // Limit tags for performance
          appliedFilters: {
            category,
            type,
            subcategory,
            isPremium,
            isActive,
            search,
            tags,
            sortBy,
            sortOrder
          }
        }
      },
      message: `Elements in category '${category}' retrieved successfully`
    });
  } catch (error) {
    console.error('Error fetching elements by category:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Failed to retrieve elements by category'
    });
  }
};

// Helper function to get category descriptions
const getCategoryDescription = (category) => {
  const descriptions = {
    basic: 'Essential design elements for everyday use',
    decorative: 'Ornamental elements to enhance visual appeal',
    business: 'Professional elements for corporate designs',
    social: 'Elements for social media and networking',
    nature: 'Natural and organic design elements',
    technology: 'Tech-related icons and graphics',
    sports: 'Athletic and sports-themed elements',
    education: 'Educational and academic design elements',
    medical: 'Healthcare and medical-related graphics',
    food: 'Culinary and food-related design elements'
  };
  
  return descriptions[category] || 'Design elements collection';
};

module.exports = {
  getAllElements,
  getElementsByCategory
};