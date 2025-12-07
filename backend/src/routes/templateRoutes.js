const express = require('express');
const { getAllTemplates, getTemplatesByCategory, getTemplateById } = require('../controllers/templateController');

const router = express.Router();

// GET /api/templates - Retrieve all templates
router.get('/', getAllTemplates);

// GET /api/templates/:category - Retrieve templates by category (only if category is not a valid ObjectId)
router.get('/:category([a-zA-Z]+)', getTemplatesByCategory);

// GET /api/templates/:id - Retrieve a specific template by ID
router.get('/:id', getTemplateById);

module.exports = router;