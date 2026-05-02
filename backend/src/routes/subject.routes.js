const express = require('express');
const { getSubjects, createSubject, deleteSubject } = require('../controllers/subject.controller');
const { protect } = require('../middlewares/auth.middleware');

const router = express.Router();

router.route('/')
  .get(protect, getSubjects)
  .post(protect, createSubject);

router.route('/:id')
  .delete(protect, deleteSubject);

module.exports = router;
