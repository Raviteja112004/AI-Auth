const express = require('express');
const { authenticate } = require('../middleware/auth');
const { contextAwareAuth } = require('../middleware/rbac');
const { getMetrics } = require('../controllers/mlController');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// ML metrics route - require appropriate permissions
router.get(
  '/metrics',
  ...contextAwareAuth('read', '/ml/metrics'),
  getMetrics
);

module.exports = router;



