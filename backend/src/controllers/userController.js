const { User, AccessLog } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger').logger;

/**
 * Get all users (Admin only)
 */
async function getUsers(req, res) {
  try {
    const { page = 1, limit = 10, role, search } = req.query;
    const offset = (page - 1) * limit;
    
    const where = {};
    if (role) {
      where.role = role;
    }
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    const { count, rows } = await User.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      attributes: { exclude: ['password_hash'] },
      order: [['created_at', 'DESC']]
    });
    
    res.json({
      users: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    logger.error('Get users error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to fetch users',
      message: 'Internal server error'
    });
  }
}

/**
 * Get user by ID
 */
async function getUserById(req, res) {
  try {
    const { id } = req.params;
    
    const user = await User.findByPk(id, {
      attributes: { exclude: ['password_hash'] }
    });
    
    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }
    
    res.json({ user });
  } catch (error) {
    logger.error('Get user error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to fetch user',
      message: 'Internal server error'
    });
  }
}

/**
 * Update user role
 */
async function updateUserRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    const validRoles = ['ADMIN', 'MANAGER', 'USER', 'GUEST'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        error: 'Invalid role',
        message: `Role must be one of: ${validRoles.join(', ')}`
      });
    }
    
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }
    
    await user.update({ role });
    
    logger.info('User role updated', {
      userId: id,
      newRole: role,
      updatedBy: req.user.id
    });
    
    res.json({
      message: 'User role updated successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Update user role error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to update user role',
      message: 'Internal server error'
    });
  }
}

/**
 * Toggle user active status
 */
async function toggleUserStatus(req, res) {
  try {
    const { id } = req.params;
    
    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }
    
    await user.update({ is_active: !user.is_active });
    
    logger.info('User status toggled', {
      userId: id,
      is_active: user.is_active,
      updatedBy: req.user.id
    });
    
    res.json({
      message: 'User status updated successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        is_active: user.is_active
      }
    });
  } catch (error) {
    logger.error('Toggle user status error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to update user status',
      message: 'Internal server error'
    });
  }
}

/**
 * Get user access logs
 */
async function getUserAccessLogs(req, res) {
  try {
    const { id } = req.params;
    const { page = 1, limit = 50, decision, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;
    
    const where = { user_id: id };
    
    if (decision) {
      where.decision = decision;
    }
    
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) {
        where.timestamp[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        where.timestamp[Op.lte] = new Date(endDate);
      }
    }
    
    const { count, rows } = await AccessLog.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['timestamp', 'DESC']]
    });
    
    res.json({
      logs: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    logger.error('Get user access logs error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to fetch access logs',
      message: 'Internal server error'
    });
  }
}

module.exports = {
  getUsers,
  getUserById,
  updateUserRole,
  toggleUserStatus,
  getUserAccessLogs
};



