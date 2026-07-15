const express = require('express');
const { body } = require('express-validator');
const { createTask, listTasks, getTask } = require('../controllers/taskController');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/auth');
const { OPERATIONS } = require('../models/Task');

const router = express.Router();

router.use(requireAuth);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('inputText').notEmpty().withMessage('Input text is required'),
    body('operation').isIn(OPERATIONS).withMessage(`Operation must be one of: ${OPERATIONS.join(', ')}`)
  ],
  validate,
  createTask
);

router.get('/', listTasks);
router.get('/:id', getTask);

module.exports = router;
