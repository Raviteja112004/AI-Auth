const express = require('express');
const { authenticate } = require('../middleware/auth');
const { contextAwareAuth } = require('../middleware/rbac');
const {
  getAccessLogs,
  getAccessLogStats,
  getHighRiskUsers
} = require('../controllers/logsController');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Access logs routes - require appropriate permissions
router.get(
  '/',
  ...contextAwareAuth('read', '/logs'),
  getAccessLogs
);

router.get(
  '/stats',
  ...contextAwareAuth('read', '/logs'),
  getAccessLogStats
);

router.get(
  '/high-risk-users',
  ...contextAwareAuth('read', '/logs'),
  getHighRiskUsers
);

module.exports = router;



