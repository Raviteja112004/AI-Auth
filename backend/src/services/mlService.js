/**
 * ML Service Client
 * 
 * Communicates with the Python ML service to evaluate risk scores
 * and get authorization decisions.
 */

const axios = require('axios');
const logger = require('../utils/logger').logger;

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Evaluate risk for an access request
 * 
 * @param {Object} context - Contextual features collected from the request
 * @returns {Promise<Object>} - { risk_score, decision, reason }
 */
async function evaluateRisk(context) {
  try {
    const response = await axios.post(
      `${ML_SERVICE_URL}/risk-evaluate`,
      { context },
      {
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    
    return {
      risk_score: response.data.risk_score,
      decision: response.data.decision,
      reason: response.data.reason || 'AI risk evaluation'
    };
  } catch (error) {
    logger.error('ML service error', {
      error: error.message,
      context: context
    });
    
    // Fallback: if ML service is unavailable, use conservative default
    // In production, you might want to fail closed (deny) or fail open (allow with MFA)
    return {
      risk_score: 0.5, // Medium risk as fallback
      decision: 'MFA_REQUIRED',
      reason: 'ML service unavailable - requiring MFA as precaution'
    };
  }
}

/**
 * Get ML model metrics
 */
async function getModelMetrics() {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/ml/metrics`, {
      timeout: 5000
    });
    
    return response.data;
  } catch (error) {
    logger.error('Failed to fetch ML metrics', { error: error.message });
    return null;
  }
}

module.exports = {
  evaluateRisk,
  getModelMetrics
};



