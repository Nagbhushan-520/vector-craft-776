const express = require('express');
const { createDesign, updateDesign, getDesignById, exportDesign } = require('../controllers/designController');

const router = express.Router();

// POST /api/designs - Create a new design
router.post('/', createDesign);

// PUT /api/designs/:id - Update an existing design
router.put('/:id', updateDesign);

// GET /api/designs/:id - Retrieve a design by ID
router.get('/:id', getDesignById);

// GET /api/designs/:id/export - Export a design to SVG/PDF
router.get('/:id/export', exportDesign);

module.exports = router;