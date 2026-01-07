const { getModelMetrics } = require('../services/mlService');
const logger = require('../utils/logger').logger;

/**
 * Get ML model metrics
 */
async function getMetrics(req, res) {
  try {
    const metrics = await getModelMetrics();
    
    if (!metrics) {
      return res.status(503).json({
        error: 'ML service unavailable',
        message: 'Could not fetch model metrics'
      });
    }
    
    res.json(metrics);
  } catch (error) {
    logger.error('Get ML metrics error', {
      error: error.message
    });
    
    res.status(500).json({
      error: 'Failed to fetch metrics',
      message: 'Internal server error'
    });
  }
}

module.exports = {
  getMetrics
};



