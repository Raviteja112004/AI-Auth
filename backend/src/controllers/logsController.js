const { AccessLog, User } = require('../models');
const { Op } = require('sequelize');
const logger = require('../utils/logger').logger;

/**
 * Get all access logs with filters
 */
async function getAccessLogs(req, res) {
  try {
    const {
      page = 1,
      limit = 50,
      userId,
      role,
      decision,
      startDate,
      endDate,
      minRiskScore,
      maxRiskScore,
      resource,
      action
    } = req.query;
    
    const offset = (page - 1) * limit;
    const where = {};
    
    if (userId) {
      where.user_id = userId;
    }
    
    if (decision) {
      where.decision = decision;
    }
    
    if (resource) {
      where.resource = { [Op.iLike]: `%${resource}%` };
    }
    
    if (action) {
      where.action = action;
    }
    
    if (minRiskScore || maxRiskScore) {
      where.risk_score = {};
      if (minRiskScore) {
        where.risk_score[Op.gte] = parseFloat(minRiskScore);
      }
      if (maxRiskScore) {
        where.risk_score[Op.lte] = parseFloat(maxRiskScore);
      }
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
    
    // If filtering by role, need to join with users
    const include = [];
    if (role) {
      include.push({
        model: User,
        as: 'user',
        where: { role },
        attributes: ['id', 'name', 'email', 'role']
      });
    } else {
      include.push({
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'role'],
        required: false
      });
    }
    
    const { count, rows } = await AccessLog.findAndCountAll({
      where,
      include,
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
    logger.error('Get access logs error', {
      error: error.message,
      stack: error.stack
    });
    
    res.status(500).json({
      error: 'Failed to fetch access logs',
      message: 'Internal server error'
    });
  }
}

/**
 * Get access log statistics
 */
async function getAccessLogStats(req, res) {
  try {
    const { startDate, endDate } = req.query;
    
    const where = {};
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) {
        where.timestamp[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        where.timestamp[Op.lte] = new Date(endDate);
      }
    }
    
    // Get total count
    const total = await AccessLog.count({ where });
    
    // Get counts by decision
    const byDecision = await AccessLog.findAll({
      where,
      attributes: [
        'decision',
        [require('sequelize').fn('COUNT', require('sequelize').col('id')), 'count']
      ],
      group: ['decision'],
      raw: true
    });
    
    // Get counts by role
    const byRole = await AccessLog.findAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['role']
      }],
      attributes: [
        [require('sequelize').fn('COUNT', require('sequelize').col('AccessLog.id')), 'count']
      ],
      group: ['user.role'],
      raw: true
    });
    
    // Get average risk score
    const avgRiskScore = await AccessLog.findOne({
      where: {
        ...where,
        risk_score: { [Op.ne]: null }
      },
      attributes: [
        [require('sequelize').fn('AVG', require('sequelize').col('risk_score')), 'avg']
      ],
      raw: true
    });
    
    // Get MFA required vs total attempts
    const mfaRequired = await AccessLog.count({
      where: {
        ...where,
        decision: 'MFA_REQUIRED'
      }
    });
    
    res.json({
      total,
      byDecision: byDecision.reduce((acc, item) => {
        acc[item.decision] = parseInt(item.count);
        return acc;
      }, {}),
      byRole: byRole.reduce((acc, item) => {
        acc[item['user.role']] = parseInt(item.count);
        return acc;
      }, {}),
      averageRiskScore: avgRiskScore ? parseFloat(avgRiskScore.avg) : 0,
      mfaRequired,
      mfaRate: total > 0 ? (mfaRequired / total) * 100 : 0
    });
  } catch (error) {
    logger.error('Get access log stats error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to fetch statistics',
      message: 'Internal server error'
    });
  }
}

/**
 * Get users with most high-risk attempts
 */
async function getHighRiskUsers(req, res) {
  try {
    const { limit = 10, startDate, endDate } = req.query;
    
    const where = {
      decision: 'DENY',
      risk_score: { [Op.gte]: 0.7 }
    };
    
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) {
        where.timestamp[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        where.timestamp[Op.lte] = new Date(endDate);
      }
    }
    
    const highRiskUsers = await AccessLog.findAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'role']
      }],
      attributes: [
        'user_id',
        [require('sequelize').fn('COUNT', require('sequelize').col('AccessLog.id')), 'deny_count'],
        [require('sequelize').fn('AVG', require('sequelize').col('risk_score')), 'avg_risk_score']
      ],
      group: ['user_id', 'user.id'],
      order: [[require('sequelize').literal('deny_count'), 'DESC']],
      limit: parseInt(limit),
      having: require('sequelize').where(
        require('sequelize').fn('COUNT', require('sequelize').col('AccessLog.id')),
        Op.gte,
        1
      )
    });
    
    res.json({
      users: highRiskUsers.map(item => ({
        user: item.user,
        deny_count: parseInt(item.dataValues.deny_count),
        avg_risk_score: parseFloat(item.dataValues.avg_risk_score)
      }))
    });
  } catch (error) {
    logger.error('Get high risk users error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to fetch high risk users',
      message: 'Internal server error'
    });
  }
}

module.exports = {
  getAccessLogs,
  getAccessLogStats,
  getHighRiskUsers
};



