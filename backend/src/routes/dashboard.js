const express = require('express');
const { authenticate } = require('../middleware/auth');
const { requirePermission } = require('../middleware/rbac');
const { User, AccessLog } = require('../models');
const { Op } = require('sequelize');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

/**
 * Get dashboard data
 */
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Get user's recent access logs
    const recentLogs = await AccessLog.findAll({
      where: { user_id: userId },
      limit: 10,
      order: [['timestamp', 'DESC']],
      attributes: ['id', 'resource', 'action', 'decision', 'risk_score', 'timestamp']
    });
    
    // Get user's accessible resources based on role
    const accessibleResources = getAccessibleResources(req.user.role);
    
    res.json({
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        last_login_at: req.user.last_login_at
      },
      recentLogs,
      accessibleResources
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to fetch dashboard data',
      message: 'Internal server error'
    });
  }
});

/**
 * Get accessible resources based on role
 */
function getAccessibleResources(role) {
  const resources = {
    ADMIN: [
      { path: '/admin/users', action: 'read,update,delete', description: 'User Management' },
      { path: '/admin/roles', action: 'read,update,delete', description: 'Role Management' },
      { path: '/reports', action: 'read', description: 'Reports' },
      { path: '/logs', action: 'read', description: 'Access Logs' },
      { path: '/ml/metrics', action: 'read', description: 'ML Metrics' }
    ],
    MANAGER: [
      { path: '/reports', action: 'read', description: 'Reports' },
      { path: '/logs', action: 'read', description: 'Access Logs' },
      { path: '/user/profile', action: 'read,update', description: 'User Profile' }
    ],
    USER: [
      { path: '/user/profile', action: 'read,update', description: 'User Profile' }
    ],
    GUEST: [
      { path: '/public', action: 'read', description: 'Public Resources' }
    ]
  };
  
  return resources[role] || [];
}

module.exports = router;



