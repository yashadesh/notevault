const express = require('express');
const protect = require('../middleware/protect');
const { search } = require('../controllers/searchController');

const router = express.Router();
router.get('/', protect, search);

module.exports = router;
