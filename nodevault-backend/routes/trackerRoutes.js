const express = require('express');
const { getLiveTracker, getHistory } = require('../controllers/trackerController');

const router = express.Router();
router.get('/live', getLiveTracker);
router.get('/history/:subjectCode', getHistory);

module.exports = router;
