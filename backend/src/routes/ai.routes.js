const express = require('express');
const { generateStudyPlan, getStudyPlans } = require('../controllers/ai.controller');
const { protect } = require('../middlewares/auth.middleware');

const router = express.Router();

router.route('/')
  .get(protect, getStudyPlans)
  .post(protect, generateStudyPlan);

module.exports = router;
