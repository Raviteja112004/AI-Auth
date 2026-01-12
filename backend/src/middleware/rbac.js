/**
 * Role-Based Access Control (RBAC) Middleware
 * 
 * Checks if user's role has permission to access a resource/action.
 * 
 * This middleware combines with AI risk evaluation:
 * - RBAC denies → immediate denial (no AI check needed)
 * - RBAC allows → proceed to AI risk evaluation
 */

const { Role, Permission } = require('../models');
const logger = require('../utils/logger').logger;

// Permission mapping: role -> [permissions]
// Format: { role: [{ action, resource }] }
const rolePermissions = {
  ADMIN: [
    { action: '*', resource: '*' }, // Admin has all permissions
  ],
  MANAGER: [
    { action: 'read', resource: '/reports' },
    { action: 'read', resource: '/logs' },
    { action: 'read', resource: '/user/profile' },
    { action: 'update', resource: '/user/profile' },
  ],
  USER: [
    { action: 'read', resource: '/user/profile' },
    { action: 'update', resource: '/user/profile' },
  ],
  GUEST: [
    { action: 'read', resource: '/public' },
  ]
};

/**
 * Check if role has permission for action on resource
 */
function hasPermission(role, action, resource) {
  const permissions = rolePermissions[role] || [];
  
  for (const perm of permissions) {
    // Check for wildcard permissions
    if (perm.action === '*' && perm.resource === '*') {
      return true;
    }
    
    // Check for exact match
    if (perm.action === action && perm.resource === resource) {
      return true;
    }
    
    // Check for resource prefix match (e.g., /admin/* matches /admin/users)
    if (perm.action === action && resource.startsWith(perm.resource.replace('*', ''))) {
      return true;
    }
  }
  
  return false;
}

/**
 * RBAC middleware factory
 * Creates middleware that checks permission for specific action/resource
 */
function requirePermission(action, resource) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          error: 'Authentication required',
          message: 'User not authenticated'
        });
      }
      
      const userRole = req.user.role;
      const hasAccess = hasPermission(userRole, action, resource);
      
      if (!hasAccess) {
        logger.warn('RBAC denial', {
          userId: req.user.id,
          role: userRole,
          action,
          resource,
          requestId: req.requestId
        });
        
        return res.status(403).json({
          error: 'Access denied',
          message: `Role ${userRole} does not have permission to ${action} ${resource}`,
          reason: 'RBAC_DENY'
        });
      }
      
      // Permission granted - attach to request for logging
      req.rbacDecision = 'ALLOW';
      req.requiredAction = action;
      req.requiredResource = resource;
      
      next();
    } catch (error) {
      logger.error('RBAC middleware error', {
        error: error.message,
        stack: error.stack
      });
      
      return res.status(500).json({
        error: 'Authorization check failed',
        message: 'Internal server error'
      });
    }
  };
}

/**
 * Context-aware authorization middleware
 * 
 * This middleware:
 * 1. Checks RBAC (via requirePermission)
 * 2. Collects context
 * 3. Calls AI service for risk evaluation
 * 4. Makes final decision: ALLOW, MFA_REQUIRED, or DENY
 * 5. Logs the decision
 */
const { collectContext } = require('../utils/contextCollector');
const { evaluateRisk } = require('../services/mlService');
const { AccessLog } = require('../models');

function contextAwareAuth(action, resource) {
  // First apply RBAC check
  const rbacCheck = requirePermission(action, resource);
  return [
    rbacCheck, // RBAC check runs first
    async (req, res, next) => {
      try {
        // If we reach here, RBAC allowed the request
        // ADMIN role bypasses AI risk evaluation for admin operations
        // This ensures admins can always perform admin tasks without AI blocking
        const isAdminOperation = resource.startsWith('/admin') || 
                                 resource === '/admin/users' ||
                                 resource.startsWith('/logs') || 
                                 resource.startsWith('/ml/metrics');
        
        if (req.user && req.user.role === 'ADMIN' && isAdminOperation) {
          // Admin operations bypass AI risk evaluation
          // Collect context for logging only (not for risk evaluation)
          const contextData = await collectContext(req, req.user, resource, action);
          
          // Log the access attempt with ADMIN bypass reason
          await AccessLog.create({
            user_id: req.user.id,
            resource,
            action,
            ip_address: contextData.ip,
            device_fingerprint: contextData.deviceFingerprint,
            location: contextData.location,
            risk_score: 0.0,
            decision: 'ALLOW',
            reason: 'ADMIN bypass - admin operations always allowed',
            context_snapshot: contextData.context
          });
          
          // Attach decision info to request
          req.authDecision = 'ALLOW';
          req.riskScore = 0.0;
          req.authReason = 'ADMIN bypass - full admin access';
          
          // Continue to route handler without AI risk check
          return next();
        }
        
        // For non-admin operations or non-admin users, proceed with AI risk evaluation
        const contextData = await collectContext(
          req,
          req.user,
          resource,
          action
        );
        
        // Evaluate risk using AI service
        const riskEvaluation = await evaluateRisk(contextData.context);
        
        // Decision engine: Combine RBAC + AI risk
        let finalDecision = 'ALLOW';
        let reason = 'Access granted';
        
        // RBAC already allowed, now check AI decision
        if (riskEvaluation.decision === 'DENY') {
          finalDecision = 'DENY';
          reason = `AI_DENY: ${riskEvaluation.reason}`;
        } else if (riskEvaluation.decision === 'MFA_REQUIRED') {
          finalDecision = 'MFA_REQUIRED';
          reason = `AI_MFA_REQUIRED: ${riskEvaluation.reason}`;
          
          // For MFA, we'll handle it in the route handler
          // For now, attach info to request
          req.requiresMFA = true;
          req.riskScore = riskEvaluation.risk_score;
        } else {
          finalDecision = 'ALLOW';
          reason = `RBAC_ALLOW + AI_ALLOW: ${riskEvaluation.reason || 'Low risk'}`;
        }
        
        // Log the access attempt
        await AccessLog.create({
          user_id: req.user.id,
          resource,
          action,
          ip_address: contextData.ip,
          device_fingerprint: contextData.deviceFingerprint,
          location: contextData.location,
          risk_score: riskEvaluation.risk_score,
          decision: finalDecision,
          reason,
          context_snapshot: contextData.context
        });
        
        // Attach decision info to request
        req.authDecision = finalDecision;
        req.riskScore = riskEvaluation.risk_score;
        req.authReason = reason;
        
        // If denied, return error
        if (finalDecision === 'DENY') {
          logger.warn('Access denied by AI', {
            userId: req.user.id,
            resource,
            action,
            riskScore: riskEvaluation.risk_score,
            reason,
            requestId: req.requestId
          });
          
          return res.status(403).json({
            error: 'Access denied',
            message: 'Request flagged as high risk',
            reason,
            risk_score: riskEvaluation.risk_score
          });
        }
        
        // If MFA required, the route handler will check req.requiresMFA
        // For now, continue to next middleware
        next();
      } catch (error) {
        logger.error('Context-aware auth error', {
          error: error.message,
          stack: error.stack,
          requestId: req.requestId
        });
        
        return res.status(500).json({
          error: 'Authorization check failed',
          message: 'Internal server error'
        });
      }
    }
  ];
}

module.exports = {
  requirePermission,
  contextAwareAuth,
  hasPermission
};



