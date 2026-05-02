const express = require('express');
const { createTopic, updateTopicStatus } = require('../controllers/topic.controller');
const { protect } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/', protect, createTopic);
router.patch('/:id/status', protect, updateTopicStatus);

module.exports = router;
