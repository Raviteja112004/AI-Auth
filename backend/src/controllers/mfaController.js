const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { MFAToken, User, Session, AccessLog } = require('../models');
const logger = require('../utils/logger').logger;

/**
 * Generate 6-digit OTP
 */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Request MFA (generate and send OTP)
 */
async function requestMFA(req, res) {
  try {
    const userId = req.user.id;
    
    // Generate OTP
    const otp = generateOTP();
    const otpHash = await bcrypt.hash(otp, 10);
    
    // Set expiry (5 minutes)
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 5);
    
    // Create MFA token
    const mfaToken = await MFAToken.create({
      user_id: userId,
      otp_hash: otpHash,
      expires_at: expiresAt,
      session_id: req.session?.id
    });
    
    // In production, send via email/SMS
    // For demo, log to console and store in DB (admin can view)
    logger.info('MFA OTP generated', {
      userId,
      mfaTokenId: mfaToken.id,
      // DO NOT log actual OTP in production
      otp: otp // Only for demo purposes
    });
    
    // Log access attempt
    await AccessLog.create({
      user_id: userId,
      resource: '/auth/request-mfa',
      action: 'mfa_request',
      ip_address: req.ip,
      decision: 'MFA_REQUIRED',
      reason: 'OTP generated for medium-risk access'
    });
    
    // In production, return success without OTP
    // For demo, include OTP in response (remove in production)
    res.json({
      message: 'MFA OTP generated',
      mfa_token_id: mfaToken.id,
      expires_at: expiresAt,
      // DEMO ONLY - Remove in production
      otp: process.env.NODE_ENV === 'development' ? otp : undefined
    });
  } catch (error) {
    logger.error('MFA request error', {
      error: error.message,
      stack: error.stack
    });
    
    res.status(500).json({
      error: 'MFA request failed',
      message: 'Internal server error'
    });
  }
}

/**
 * Verify MFA OTP
 */
async function verifyMFA(req, res) {
  try {
    const { otp, mfa_token_id } = req.body;
    const userId = req.user.id;
    const jwt = require('jsonwebtoken');
    const { v4: uuidv4 } = require('uuid');
    const { Session, User } = require('../models');
    
    if (!otp || !mfa_token_id) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'OTP and mfa_token_id are required'
      });
    }
    
    // Ensure OTP is a string and trim whitespace
    const otpString = String(otp).trim();
    
    // Validate OTP format (should be 6 digits)
    if (!/^\d{6}$/.test(otpString)) {
      return res.status(400).json({
        error: 'Invalid OTP format',
        message: 'OTP must be exactly 6 digits'
      });
    }
    
    // Find MFA token
    const mfaToken = await MFAToken.findOne({
      where: {
        id: mfa_token_id,
        user_id: userId,
        used: false,
        expires_at: {
          [require('sequelize').Op.gt]: new Date()
        }
      },
      include: [{
        model: Session,
        as: 'session'
      }]
    });
    
    if (!mfaToken) {
      // Log failed attempt
      await AccessLog.create({
        user_id: userId,
        resource: '/auth/verify-mfa',
        action: 'mfa_verify',
        ip_address: req.ip,
        decision: 'DENY',
        reason: 'Invalid or expired MFA token'
      });
      
      return res.status(400).json({
        error: 'Invalid or expired OTP',
        message: 'Please request a new OTP'
      });
    }
    
    // Verify OTP (ensure it's a string for bcrypt comparison)
    // Log for debugging (development only)
    if (process.env.NODE_ENV === 'development') {
      logger.info('Verifying OTP', {
        otpReceived: otp,
        otpType: typeof otp,
        otpString: otpString,
        otpLength: otpString.length,
        mfaTokenId: mfa_token_id,
        mfaTokenCreated: mfaToken.created_at
      });
    }
    
    const otpValid = await bcrypt.compare(otpString, mfaToken.otp_hash);
    
    if (!otpValid) {
      // Log failed attempt with debugging info (development only)
      logger.warn('MFA OTP verification failed', {
        userId,
        mfaTokenId: mfa_token_id,
        otpReceived: otp,
        otpType: typeof otp,
        otpString: otpString,
        otpLength: otpString.length,
        mfaTokenExists: !!mfaToken,
        mfaTokenExpired: mfaToken ? new Date() > mfaToken.expires_at : null,
        mfaTokenCreated: mfaToken ? mfaToken.created_at : null
      });
      
      await AccessLog.create({
        user_id: userId,
        resource: '/auth/verify-mfa',
        action: 'mfa_verify',
        ip_address: req.ip,
        decision: 'DENY',
        reason: 'Invalid OTP'
      });
      
      return res.status(401).json({
        error: 'Invalid OTP',
        message: 'The OTP you entered is incorrect'
      });
    }
    
    // Mark OTP as used
    await mfaToken.update({
      used: true,
      used_at: new Date()
    });
    
    // Get user for token generation
    const user = await User.findByPk(userId);
    
    // If this is from login flow (temp session exists), create proper session and tokens
    if (req.session && req.session.device_info?.mfaPending) {
      // Revoke temporary session
      await req.session.update({
        revoked: true,
        revoked_at: new Date()
      });
      
      // Generate proper tokens
      const jti = uuidv4();
      const { generateTokens } = require('./authController');
      const { accessToken, refreshToken } = generateTokens(user, jti);
      
      // Create new session
      const expiresAt = new Date();
      expiresAt.setMinutes(expiresAt.getMinutes() + 15);
      
      const newSession = await Session.create({
        user_id: userId,
        jwt_id: jti,
        expires_at: expiresAt,
        device_info: {
          ...req.session.device_info,
          mfa_verified: true,
          mfa_verified_at: new Date(),
          mfaPending: false
        },
        ip_address: req.ip
      });
      
      // Update last login
      await user.update({
        last_login_at: new Date()
      });
      
      // Log successful MFA verification
      await AccessLog.create({
        user_id: userId,
        resource: '/auth/verify-mfa',
        action: 'mfa_verify',
        ip_address: req.ip,
        decision: 'ALLOW',
        reason: 'MFA verified successfully - login completed'
      });
      
      return res.json({
        message: 'MFA verified successfully',
        verified: true,
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        elevated_until: new Date(Date.now() + 10 * 60 * 1000)
      });
    }
    
    // If this is for an existing session (elevating permissions)
    if (req.session && !req.session.device_info?.mfaPending) {
      const deviceInfo = req.session.device_info || {};
      await req.session.update({
        device_info: {
          ...deviceInfo,
          mfa_verified: true,
          mfa_verified_at: new Date()
        }
      });
    }
    
    // Log successful MFA verification
    await AccessLog.create({
      user_id: userId,
      resource: '/auth/verify-mfa',
      action: 'mfa_verify',
      ip_address: req.ip,
      decision: 'ALLOW',
      reason: 'MFA verified successfully'
    });
    
    res.json({
      message: 'MFA verified successfully',
      verified: true,
      elevated_until: new Date(Date.now() + 10 * 60 * 1000)
    });
  } catch (error) {
    logger.error('MFA verify error', {
      error: error.message,
      stack: error.stack
    });
    
    res.status(500).json({
      error: 'MFA verification failed',
      message: 'Internal server error'
    });
  }
}

/**
 * Check if session has elevated (MFA-verified) access
 */
async function isElevated(session) {
  if (!session || !session.device_info) {
    return false;
  }
  
  const mfaVerified = session.device_info.mfa_verified;
  const mfaVerifiedAt = session.device_info.mfa_verified_at;
  
  if (!mfaVerified || !mfaVerifiedAt) {
    return false;
  }
  
  // Check if elevation is still valid (10 minutes)
  const elevationExpiry = new Date(mfaVerifiedAt);
  elevationExpiry.setMinutes(elevationExpiry.getMinutes() + 10);
  
  return new Date() < elevationExpiry;
}

module.exports = {
  requestMFA,
  verifyMFA,
  isElevated
};



