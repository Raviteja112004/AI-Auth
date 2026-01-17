const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { User, Session, AccessLog, MFAToken } = require('../models');
const { collectContext } = require('../utils/contextCollector');
const { evaluateRisk } = require('../services/mlService');
const logger = require('../utils/logger').logger;

/**
 * Password validation
 */
function validatePassword(password) {
  // At least 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 special char
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  
  if (password.length < minLength) {
    return { valid: false, message: 'Password must be at least 8 characters long' };
  }
  if (!hasUpperCase) {
    return { valid: false, message: 'Password must contain at least one uppercase letter' };
  }
  if (!hasLowerCase) {
    return { valid: false, message: 'Password must contain at least one lowercase letter' };
  }
  if (!hasNumber) {
    return { valid: false, message: 'Password must contain at least one number' };
  }
  if (!hasSpecialChar) {
    return { valid: false, message: 'Password must contain at least one special character' };
  }
  
  return { valid: true };
}

/**
 * Generate JWT tokens
 */
function generateTokens(user, jti) {
  const accessToken = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m',
      jwtid: jti
    }
  );
  
  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
      jwtid: jti
    }
  );
  
  return { accessToken, refreshToken };
}

/**
 * Register new user
 */
async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    
    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return res.status(400).json({
        error: 'Invalid password',
        message: passwordValidation.message
      });
    }
    
    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'Email is already registered'
      });
    }
    
    // Hash password
    const saltRounds = 12;
    const password_hash = await bcrypt.hash(password, saltRounds);
    
    // Create user
    const user = await User.create({
      name,
      email,
      password_hash,
      role: 'USER', // Default role
      email_verification_token: uuidv4() // Stub for email verification
    });
    
    logger.info('User registered', {
      userId: user.id,
      email: user.email
    });
    
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Registration error', {
      error: error.message,
      stack: error.stack
    });
    
    res.status(500).json({
      error: 'Registration failed',
      message: 'Internal server error'
    });
  }
}

/**
 * Login
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Log failed attempt
      await AccessLog.create({
        user_id: null,
        resource: '/auth/login',
        action: 'login',
        ip_address: req.ip,
        decision: 'DENY',
        reason: 'User not found'
      });
      
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }
    
    // Check if account is active
    if (!user.is_active) {
      return res.status(403).json({
        error: 'Account disabled',
        message: 'Your account has been disabled'
      });
    }
    
    // Verify password
    const passwordValid = await bcrypt.compare(password, user.password_hash);
    if (!passwordValid) {
      // Increment failed attempts
      await user.update({
        failed_attempts: (user.failed_attempts || 0) + 1
      });
      
      // Log failed attempt
      await AccessLog.create({
        user_id: user.id,
        resource: '/auth/login',
        action: 'login',
        ip_address: req.ip,
        decision: 'DENY',
        reason: 'Invalid password'
      });
      
      return res.status(401).json({
        error: 'Invalid credentials',
        message: 'Email or password is incorrect'
      });
    }
    
    // Collect context for risk evaluation
    const contextData = await collectContext(req, user, '/auth/login', 'login');
    
    // Evaluate risk
    const riskEvaluation = await evaluateRisk(contextData.context);
    
    // Update user last login info
    await user.update({
      last_ip: contextData.ip,
      last_device: contextData.deviceFingerprint,
      last_location: contextData.location,
      failed_attempts: 0 // Reset on successful login
    });
    
    // Log access attempt
    await AccessLog.create({
      user_id: user.id,
      resource: '/auth/login',
      action: 'login',
      ip_address: contextData.ip,
      device_fingerprint: contextData.deviceFingerprint,
      location: contextData.location,
      risk_score: riskEvaluation.risk_score,
      decision: riskEvaluation.decision,
      reason: riskEvaluation.reason,
      context_snapshot: contextData.context
    });
    
    // If high risk, deny login
    if (riskEvaluation.decision === 'DENY') {
      return res.status(403).json({
        error: 'Login denied',
        message: 'Login attempt flagged as high risk',
        reason: riskEvaluation.reason,
        risk_score: riskEvaluation.risk_score
      });
    }
    
    // If medium risk, require MFA - Generate temporary token for MFA flow
    if (riskEvaluation.decision === 'MFA_REQUIRED') {
      // Generate temporary token (short-lived, just for MFA request)
      const tempJti = uuidv4();
      const tempToken = jwt.sign(
        {
          userId: user.id,
          email: user.email,
          role: user.role,
          mfaPending: true
        },
        process.env.JWT_SECRET,
        {
          expiresIn: '5m', // 5 minutes for MFA completion
          jwtid: tempJti
        }
      );
      
      // Create temporary session for MFA
      const tempExpiresAt = new Date();
      tempExpiresAt.setMinutes(tempExpiresAt.getMinutes() + 5);
      
      const tempSession = await Session.create({
        user_id: user.id,
        jwt_id: tempJti,
        expires_at: tempExpiresAt,
        device_info: {
          userAgent: req.headers['user-agent'],
          fingerprint: contextData.deviceFingerprint,
          mfaPending: true
        },
        ip_address: contextData.ip
      });
      
      // Generate OTP directly here for better UX
      const bcrypt = require('bcrypt');
      const { MFAToken } = require('../models');
      
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpHash = await bcrypt.hash(otp, 10);
      const otpExpiresAt = new Date();
      otpExpiresAt.setMinutes(otpExpiresAt.getMinutes() + 5);
      
      const mfaToken = await MFAToken.create({
        user_id: user.id,
        otp_hash: otpHash,
        expires_at: otpExpiresAt,
        session_id: tempSession.id
      });
      
      // Log OTP generation (for demo, include in response)
      logger.info('MFA OTP generated during login', {
        userId: user.id,
        mfaTokenId: mfaToken.id,
        otp: otp // Demo only
      });
      
      return res.status(200).json({
        message: 'MFA required',
        requires_mfa: true,
        temp_token: tempToken, // Temporary token for MFA request/verify
        mfa_token_id: mfaToken.id,
        risk_score: riskEvaluation.risk_score,
        reason: riskEvaluation.reason,
        otp: process.env.NODE_ENV === 'development' ? otp : undefined // Demo only
      });
    }
    
    // Low risk - allow login
    // Generate tokens for successful login
    const jti = uuidv4();
    const { accessToken, refreshToken } = generateTokens(user, jti);
    
    // Create session
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15); // Match JWT expiry
    
    await Session.create({
      user_id: user.id,
      jwt_id: jti,
      expires_at: expiresAt,
      device_info: {
        userAgent: req.headers['user-agent'],
        fingerprint: contextData.deviceFingerprint
      },
      ip_address: contextData.ip
    });
    
    // Update last login time only on successful login
    await user.update({
      last_login_at: new Date()
    });
    
    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('Login error', {
      error: error.message,
      stack: error.stack
    });
    
    res.status(500).json({
      error: 'Login failed',
      message: 'Internal server error'
    });
  }
}

/**
 * Logout
 */
async function logout(req, res) {
  try {
    // Revoke session
    if (req.session) {
      await req.session.update({
        revoked: true,
        revoked_at: new Date()
      });
    }
    
    res.json({
      message: 'Logged out successfully'
    });
  } catch (error) {
    logger.error('Logout error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Logout failed',
      message: 'Internal server error'
    });
  }
}

/**
 * Refresh token
 */
async function refreshToken(req, res) {
  try {
    const { refreshToken: token } = req.body;
    
    if (!token) {
      return res.status(400).json({
        error: 'Refresh token required'
      });
    }
    
    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
      return res.status(401).json({
        error: 'Invalid refresh token'
      });
    }
    
    // Check session
    const session = await Session.findOne({
      where: {
        jwt_id: decoded.jti,
        revoked: false
      }
    });
    
    if (!session) {
      return res.status(401).json({
        error: 'Session not found or revoked'
      });
    }
    
    // Get user
    const user = await User.findByPk(decoded.userId);
    if (!user || !user.is_active) {
      return res.status(401).json({
        error: 'User not found or inactive'
      });
    }
    
    // Generate new tokens
    const jti = uuidv4();
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user, jti);
    
    // Revoke old session and create new one
    await session.update({ revoked: true, revoked_at: new Date() });
    
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);
    
    await Session.create({
      user_id: user.id,
      jwt_id: jti,
      expires_at: expiresAt,
      device_info: session.device_info,
      ip_address: req.ip
    });
    
    res.json({
      accessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    logger.error('Refresh token error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Token refresh failed',
      message: 'Internal server error'
    });
  }
}

/**
 * Get current user
 */
async function getCurrentUser(req, res) {
  try {
    res.json({
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        last_login_at: req.user.last_login_at,
        created_at: req.user.created_at
      }
    });
  } catch (error) {
    logger.error('Get current user error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to get user',
      message: 'Internal server error'
    });
  }
}

module.exports = {
  register,
  login,
  logout,
  refreshToken,
  getCurrentUser,
  generateTokens // Export for use in mfaController
};



