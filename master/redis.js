// redisClient.js
const Redis = require('ioredis');
const config = require('../config'); // adjust path as needed

module.exports = new Redis({
  host: '127.0.0.1',
  port: 6379,
  password: '',
  family: 4
});
