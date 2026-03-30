/**
 * Simple In-Memory Rate Limiter
 * For production, consider using Redis-based rate limiting
 */

const requestCounts = new Map();

/**
 * Rate Limiter Middleware
 * @param {number} maxRequests - Maximum requests allowed
 * @param {number} windowMs - Time window in milliseconds
 * @returns {Function} Express middleware
 */
const rateLimiter = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  return (req, res, next) => {
    const key = req.ip || req.connection.remoteAddress;
    const now = Date.now();

    // Get or create request record
    let record = requestCounts.get(key);
    if (!record) {
      record = { count: 0, resetTime: now + windowMs };
      requestCounts.set(key, record);
    }

    // Reset if window has passed
    if (now > record.resetTime) {
      record.count = 0;
      record.resetTime = now + windowMs;
    }

    // Check limit
    if (record.count >= maxRequests) {
      return res.status(429).json({
        success: false,
        message: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      });
    }

    // Increment count
    record.count++;

    // Add rate limit headers
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - record.count));
    res.setHeader('X-RateLimit-Reset', Math.ceil(record.resetTime / 1000));

    next();
  };
};

/**
 * Strict Rate Limiter for Auth Routes
 */
const authRateLimiter = rateLimiter(5, 15 * 60 * 1000); // 5 requests per 15 minutes

/**
 * API Rate Limiter for General Routes
 */
const apiRateLimiter = rateLimiter(100, 15 * 60 * 1000); // 100 requests per 15 minutes

module.exports = {
  rateLimiter,
  authRateLimiter,
  apiRateLimiter
};
