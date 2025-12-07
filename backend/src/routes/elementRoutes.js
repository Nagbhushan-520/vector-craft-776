const express = require('express');
const { getAllElements, getElementsByCategory } = require('../controllers/elementController');

const router = express.Router();

// GET /api/elements - Retrieve all available design elements
router.get('/', getAllElements);

// GET /api/elements/:category - Retrieve elements by category
router.get('/:category', getElementsByCategory);

module.exports = router;