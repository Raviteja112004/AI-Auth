const express = require('express');
const { authenticate } = require('../middleware/auth');
const { contextAwareAuth } = require('../middleware/rbac');
const {
  getUsers,
  getUserById,
  updateUserRole,
  toggleUserStatus,
  getUserAccessLogs
} = require('../controllers/userController');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Admin routes - require ADMIN role and context-aware auth
router.get(
  '/',
  ...contextAwareAuth('read', '/admin/users'),
  getUsers
);

router.get(
  '/:id',
  ...contextAwareAuth('read', '/admin/users'),
  getUserById
);

router.patch(
  '/:id/role',
  ...contextAwareAuth('update', '/admin/users'),
  updateUserRole
);

router.patch(
  '/:id/status',
  ...contextAwareAuth('update', '/admin/users'),
  toggleUserStatus
);

router.get(
  '/:id/logs',
  ...contextAwareAuth('read', '/logs'),
  getUserAccessLogs
);

module.exports = router;



