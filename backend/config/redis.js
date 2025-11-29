// backend/config/redis.js
const redis = require('redis');

class RedisConfig {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.connectionOptions = {
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        connectTimeout: 10000,
        lazyConnect: true,
        reconnectStrategy: (retries) => {
          if (retries > 10) {
            console.log('Too many retries on redis. Connection terminated');
            return new Error('Too many retries');
          }
          return Math.min(retries * 100, 3000);
        }
      }
    };
  }

  // Initialize Redis connection
  async initialize() {
    try {
      this.client = redis.createClient(this.connectionOptions);
      
      // Event listeners
      this.client.on('connect', () => {
        console.log('Redis client connecting...');
      });

      this.client.on('ready', () => {
        this.isConnected = true;
        console.log('Redis client connected and ready');
      });

      this.client.on('error', (err) => {
        this.isConnected = false;
        console.error('Redis Client Error:', err);
      });

      this.client.on('end', () => {
        this.isConnected = false;
        console.log('Redis client disconnected');
      });

      this.client.on('reconnecting', () => {
        console.log('Redis client reconnecting...');
      });

      await this.client.connect();
      return this.client;
    } catch (error) {
      console.error('Failed to initialize Redis:', error);
      throw error;
    }
  }

  // Basic operations
  async set(key, value, expiration = 3600) {
    if (!this.isConnected) {
      console.warn('Redis not connected, skipping set operation');
      return false;
    }

    try {
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : value;
      await this.client.set(key, stringValue, { EX: expiration });
      return true;
    } catch (error) {
      console.error('Redis set error:', error);
      return false;
    }
  }

  async get(key) {
    if (!this.isConnected) {
      console.warn('Redis not connected, skipping get operation');
      return null;
    }

    try {
      const value = await this.client.get(key);
      if (!value) return null;

      // Try to parse as JSON, return as string if it fails
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      console.error('Redis get error:', error);
      return null;
    }
  }

  async del(key) {
    if (!this.isConnected) {
      console.warn('Redis not connected, skipping delete operation');
      return false;
    }

    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Redis delete error:', error);
      return false;
    }
  }

  async exists(key) {
    if (!this.isConnected) {
      console.warn('Redis not connected, skipping exists check');
      return false;
    }

    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Redis exists error:', error);
      return false;
    }
  }

  // Hash operations
  async hset(key, field, value) {
    if (!this.isConnected) return false;

    try {
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : value;
      await this.client.hSet(key, field, stringValue);
      return true;
    } catch (error) {
      console.error('Redis hset error:', error);
      return false;
    }
  }

  async hget(key, field) {
    if (!this.isConnected) return null;

    try {
      const value = await this.client.hGet(key, field);
      if (!value) return null;

      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      console.error('Redis hget error:', error);
      return null;
    }
  }

  async hgetall(key) {
    if (!this.isConnected) return null;

    try {
      const result = await this.client.hGetAll(key);
      if (!result || Object.keys(result).length === 0) return null;

      // Parse JSON values
      const parsedResult = {};
      for (const [field, value] of Object.entries(result)) {
        try {
          parsedResult[field] = JSON.parse(value);
        } catch {
          parsedResult[field] = value;
        }
      }

      return parsedResult;
    } catch (error) {
      console.error('Redis hgetall error:', error);
      return null;
    }
  }

  // Set operations
  async sadd(key, ...members) {
    if (!this.isConnected) return false;

    try {
      await this.client.sAdd(key, members);
      return true;
    } catch (error) {
      console.error('Redis sadd error:', error);
      return false;
    }
  }

  async smembers(key) {
    if (!this.isConnected) return null;

    try {
      return await this.client.sMembers(key);
    } catch (error) {
      console.error('Redis smembers error:', error);
      return null;
    }
  }

  async sismember(key, member) {
    if (!this.isConnected) return false;

    try {
      return await this.client.sIsMember(key, member);
    } catch (error) {
      console.error('Redis sismember error:', error);
      return false;
    }
  }

  // List operations
  async lpush(key, ...values) {
    if (!this.isConnected) return false;

    try {
      const stringValues = values.map(v => 
        typeof v === 'object' ? JSON.stringify(v) : v
      );
      await this.client.lPush(key, stringValues);
      return true;
    } catch (error) {
      console.error('Redis lpush error:', error);
      return false;
    }
  }

  async lrange(key, start = 0, stop = -1) {
    if (!this.isConnected) return null;

    try {
      const values = await this.client.lRange(key, start, stop);
      return values.map(v => {
        try {
          return JSON.parse(v);
        } catch {
          return v;
        }
      });
    } catch (error) {
      console.error('Redis lrange error:', error);
      return null;
    }
  }

  // Expiration operations
  async expire(key, seconds) {
    if (!this.isConnected) return false;

    try {
      await this.client.expire(key, seconds);
      return true;
    } catch (error) {
      console.error('Redis expire error:', error);
      return false;
    }
  }

  async ttl(key) {
    if (!this.isConnected) return -2;

    try {
      return await this.client.ttl(key);
    } catch (error) {
      console.error('Redis ttl error:', error);
      return -2;
    }
  }

  // Pattern matching
  async keys(pattern) {
    if (!this.isConnected) return [];

    try {
      return await this.client.keys(pattern);
    } catch (error) {
      console.error('Redis keys error:', error);
      return [];
    }
  }

  // Batch operations
  async mget(keys) {
    if (!this.isConnected) return [];

    try {
      const values = await this.client.mGet(keys);
      return values.map(v => {
        if (!v) return null;
        try {
          return JSON.parse(v);
        } catch {
          return v;
        }
      });
    } catch (error) {
      console.error('Redis mget error:', error);
      return [];
    }
  }

  async mset(keyValuePairs) {
    if (!this.isConnected) return false;

    try {
      const formattedPairs = {};
      for (const [key, value] of Object.entries(keyValuePairs)) {
        formattedPairs[key] = typeof value === 'object' ? JSON.stringify(value) : value;
      }
      await this.client.mSet(formattedPairs);
      return true;
    } catch (error) {
      console.error('Redis mset error:', error);
      return false;
    }
  }

  // Cache management utilities
  async flushPattern(pattern) {
    if (!this.isConnected) return false;

    try {
      const keys = await this.keys(pattern);
      if (keys.length > 0) {
        await this.client.del(keys);
        console.log(`Flushed ${keys.length} keys matching pattern: ${pattern}`);
      }
      return true;
    } catch (error) {
      console.error('Redis flush pattern error:', error);
      return false;
    }
  }

  async flushAll() {
    if (!this.isConnected) return false;

    try {
      await this.client.flushAll();
      console.log('Redis cache flushed completely');
      return true;
    } catch (error) {
      console.error('Redis flush all error:', error);
      return false;
    }
  }

  // Health check
  async healthCheck() {
    if (!this.isConnected) {
      return {
        status: 'disconnected',
        message: 'Redis client is not connected'
      };
    }

    try {
      await this.client.ping();
      return {
        status: 'connected',
        message: 'Redis is responding normally'
      };
    } catch (error) {
      return {
        status: 'error',
        message: `Redis health check failed: ${error.message}`
      };
    }
  }

  // Get Redis info
  async getInfo() {
    if (!this.isConnected) {
      return { error: 'Redis not connected' };
    }

    try {
      const info = await this.client.info();
      return this.parseRedisInfo(info);
    } catch (error) {
      console.error('Redis info error:', error);
      return { error: error.message };
    }
  }

  parseRedisInfo(infoString) {
    const lines = infoString.split('\r\n');
    const info = {};
    
    for (const line of lines) {
      if (line && !line.startsWith('#')) {
        const [key, value] = line.split(':');
        if (key && value) {
          info[key] = value;
        }
      }
    }
    
    return info;
  }

  // Close connection
  async close() {
    if (this.client) {
      await this.client.quit();
      this.isConnected = false;
      console.log('Redis connection closed');
    }
  }
}

// Create singleton instance
const redisConfig = new RedisConfig();

// Predefined cache keys for the application
const CACHE_KEYS = {
  PROPERTIES: {
    FEATURED: 'properties:featured',
    RECENT: 'properties:recent',
    SEARCH: (query) => `properties:search:${Buffer.from(JSON.stringify(query)).toString('base64')}`,
    BY_ID: (id) => `property:${id}`,
    USER: (userId) => `user:properties:${userId}`
  },
  USERS: {
    BY_ID: (id) => `user:${id}`,
    PROFILE: (id) => `user:profile:${id}`,
    SESSION: (id) => `user:session:${id}`
  },
  AGENTS: {
    FEATURED: 'agents:featured',
    BY_ID: (id) => `agent:${id}`,
    REVIEWS: (id) => `agent:reviews:${id}`
  },
  SYSTEM: {
    CONFIG: 'system:config',
    STATS: 'system:stats',
    RATES: 'system:exchange_rates'
  }
};

module.exports = { redisConfig, CACHE_KEYS };