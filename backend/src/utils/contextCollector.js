/**
 * Context Collector Utility
 * 
 * Collects contextual features for AI risk evaluation:
 * - User role and account age
 * - IP address and location
 * - Device fingerprint
 * - Time-based features
 * - Historical access patterns
 * - Failed attempt counts
 */

const { AccessLog, User } = require('../models');

/**
 * Extract device fingerprint from request headers
 */
function getDeviceFingerprint(req) {
  const userAgent = req.headers['user-agent'] || '';
  const acceptLanguage = req.headers['accept-language'] || '';
  const acceptEncoding = req.headers['accept-encoding'] || '';
  
  // Simple fingerprint (in production, use more sophisticated methods)
  return `${userAgent}|${acceptLanguage}|${acceptEncoding}`;
}

/**
 * Get approximate location from IP (stub - in production use GeoIP service)
 */
function getLocationFromIP(ip) {
  // Stub implementation - in production, use MaxMind GeoIP2 or similar
  // For demo purposes, return mock location data
  return {
    country: 'US',
    region: 'CA',
    city: 'San Francisco',
    latitude: 37.7749,
    longitude: -122.4194,
    timezone: 'America/Los_Angeles'
  };
}

/**
 * Calculate time-based features
 */
function getTimeFeatures() {
  const now = new Date();
  const hour = now.getHours();
  const dayOfWeek = now.getDay();
  
  return {
    hour,
    dayOfWeek,
    isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
    isBusinessHours: hour >= 9 && hour <= 17 && dayOfWeek >= 1 && dayOfWeek <= 5,
    // Cyclic encoding for ML model
    hour_sin: Math.sin(2 * Math.PI * hour / 24),
    hour_cos: Math.cos(2 * Math.PI * hour / 24),
    day_sin: Math.sin(2 * Math.PI * dayOfWeek / 7),
    day_cos: Math.cos(2 * Math.PI * dayOfWeek / 7)
  };
}

/**
 * Get resource sensitivity level
 */
function getResourceSensitivity(resource) {
  // Define sensitivity levels for different resources
  const sensitiveResources = {
    '/admin': 'HIGH',
    '/admin/users': 'HIGH',
    '/admin/roles': 'HIGH',
    '/admin/permissions': 'HIGH',
    '/reports': 'MEDIUM',
    '/user/profile': 'LOW',
    '/logs': 'MEDIUM'
  };
  
  // Check for exact match or prefix match
  for (const [pattern, level] of Object.entries(sensitiveResources)) {
    if (resource.startsWith(pattern)) {
      return level;
    }
  }
  
  return 'LOW';
}

/**
 * Check for impossible travel (sudden location change)
 */
async function checkImpossibleTravel(userId, currentLocation, lastLocation) {
  if (!lastLocation || !currentLocation) {
    return false;
  }
  
  // Calculate distance (Haversine formula stub)
  // In production, use proper geolocation distance calculation
  const lat1 = lastLocation.latitude;
  const lon1 = lastLocation.longitude;
  const lat2 = currentLocation.latitude;
  const lon2 = currentLocation.longitude;
  
  // Simple check: if countries differ and last login was < 1 hour ago
  if (lastLocation.country !== currentLocation.country) {
    const user = await User.findByPk(userId);
    if (user && user.last_login_at) {
      const timeDiff = (Date.now() - new Date(user.last_login_at)) / (1000 * 60 * 60);
      if (timeDiff < 1) {
        return true; // Impossible travel detected
      }
    }
  }
  
  return false;
}

/**
 * Get failed attempts count in last X minutes
 */
async function getRecentFailedAttempts(userId, minutes = 15) {
  const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
  
  const count = await AccessLog.count({
    where: {
      user_id: userId,
      decision: 'DENY',
      timestamp: {
        [require('sequelize').Op.gte]: cutoffTime
      }
    }
  });
  
  return count;
}

/**
 * Get account age in days
 */
async function getAccountAge(userId) {
  const user = await User.findByPk(userId);
  if (!user) return 0;
  
  const ageMs = Date.now() - new Date(user.created_at).getTime();
  return Math.floor(ageMs / (1000 * 60 * 60 * 24));
}

/**
 * Main function to collect all context features
 */
async function collectContext(req, user, resource, action) {
  const ip = req.ip || req.connection.remoteAddress || 'unknown';
  const deviceFingerprint = getDeviceFingerprint(req);
  const location = getLocationFromIP(ip);
  const timeFeatures = getTimeFeatures();
  const resourceSensitivity = getResourceSensitivity(resource);
  
  // Get user's last location for impossible travel detection
  const lastLocation = user.last_location;
  const impossibleTravel = await checkImpossibleTravel(user.id, location, lastLocation);
  
  // Get recent failed attempts
  const recentFailedAttempts = await getRecentFailedAttempts(user.id);
  
  // Get account age
  const accountAge = await getAccountAge(user.id);
  
  // Check if this is a new device
  const isNewDevice = user.last_device !== deviceFingerprint;
  
  // Check if this is a new IP
  const isNewIP = user.last_ip !== ip;
  
  // Build context object for ML model
  const context = {
    // User features
    user_role: user.role,
    account_age_days: accountAge,
    
    // Location features
    ip_address: ip,
    location_country: location.country,
    location_region: location.region,
    is_new_ip: isNewIP ? 1 : 0,
    impossible_travel: impossibleTravel ? 1 : 0,
    
    // Device features
    device_fingerprint: deviceFingerprint,
    is_new_device: isNewDevice ? 1 : 0,
    
    // Time features
    hour: timeFeatures.hour,
    day_of_week: timeFeatures.dayOfWeek,
    is_weekend: timeFeatures.isWeekend ? 1 : 0,
    is_business_hours: timeFeatures.isBusinessHours ? 1 : 0,
    hour_sin: timeFeatures.hour_sin,
    hour_cos: timeFeatures.hour_cos,
    day_sin: timeFeatures.day_sin,
    day_cos: timeFeatures.day_cos,
    
    // Security features
    recent_failed_attempts: recentFailedAttempts,
    failed_attempts: user.failed_attempts || 0,
    
    // Resource features
    resource: resource,
    action: action,
    resource_sensitivity: resourceSensitivity
  };
  
  return {
    context,
    location,
    deviceFingerprint,
    ip
  };
}

module.exports = {
  collectContext,
  getDeviceFingerprint,
  getLocationFromIP,
  getTimeFeatures,
  getResourceSensitivity
};



