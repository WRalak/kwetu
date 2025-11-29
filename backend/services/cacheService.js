const redis = require('redis');

class CacheService {
  constructor() {
    this.client = redis.createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379'
    });
    
    this.client.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });
    
    this.client.connect();
  }

  async set(key, value, expiration = 3600) {
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', expiration);
    } catch (error) {
      console.error('Redis set error:', error);
    }
  }

  async get(key) {
    try {
      const data = await this.client.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Redis get error:', error);
      return null;
    }
  }

  async del(key) {
    try {
      await this.client.del(key);
    } catch (error) {
      console.error('Redis delete error:', error);
    }
  }

  async cacheProperties(query, properties) {
    const key = `properties:${Buffer.from(JSON.stringify(query)).toString('base64')}`;
    await this.set(key, properties, 1800);
  }

  async getCachedProperties(query) {
    const key = `properties:${Buffer.from(JSON.stringify(query)).toString('base64')}`;
    return await this.get(key);
  }

  async cacheUserProfile(userId, profile) {
    const key = `user:${userId}`;
    await this.set(key, profile, 1800);
  }

  async getCachedUserProfile(userId) {
    const key = `user:${userId}`;
    return await this.get(key);
  }

  async cacheAgentProfile(agentId, profile) {
    const key = `agent:${agentId}`;
    await this.set(key, profile, 1800);
  }

  async getCachedAgentProfile(agentId) {
    const key = `agent:${agentId}`;
    return await this.get(key);
  }

  async invalidateUserCaches(userId) {
    await this.del(`user:${userId}`);
    const pattern = `properties:*`;
    const keys = await this.client.keys(pattern);
    if (keys.length > 0) {
      await this.client.del(keys);
    }
  }

  async flushPattern(pattern) {
    const keys = await this.client.keys(pattern);
    if (keys.length > 0) {
      await this.client.del(keys);
    }
  }

  async quit() {
    await this.client.quit();
  }
}

module.exports = new CacheService();