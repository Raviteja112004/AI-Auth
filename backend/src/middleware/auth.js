/**
 * Authentication Middleware
 * 
 * Validates JWT tokens and attaches user to request object
 */

const jwt = require('jsonwebtoken');
const { User, Session } = require('../models');
const logger = require('../utils/logger').logger;

/**
 * Verify JWT token and load user
 */
async function authenticate(req, res, next) {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'No token provided'
      });
    }
    
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({
          error: 'Token expired',
          message: 'Please login again'
        });
      }
      throw error;
    }
    
    // Check if session is revoked
    const session = await Session.findOne({
      where: {
        jwt_id: decoded.jti,
        revoked: false,
        expires_at: {
          [require('sequelize').Op.gt]: new Date()
        }
      }
    });
    
    if (!session) {
      return res.status(401).json({
        error: 'Invalid session',
        message: 'Session has been revoked or expired'
      });
    }
    
    // Load user
    const user = await User.findByPk(decoded.userId);
    
    if (!user || !user.is_active) {
      return res.status(401).json({
        error: 'User not found or inactive',
        message: 'Account is disabled'
      });
    }
    
    // Attach user and session to request
    req.user = user;
    req.session = session;
    req.token = token;
    
    next();
  } catch (error) {
    logger.error('Authentication error', {
      error: error.message,
      stack: error.stack
    });
    
    return res.status(500).json({
      error: 'Authentication failed',
      message: 'Internal server error'
    });
  }
}

module.exports = { authenticate };



