const config = require('../config/config')
const sql = require('./sql')
// const mongo = require('./mongo')
// const redisClient = require('./redis')

const { sequelize, Sequelize, Model, DataTypes } = sql(config)
// const mongoose = mongo(config)
// const redis = redisClient(config)

module.exports = {
  sequelize, 
  Sequelize, 
  Model, 
  DataTypes, 
  // mongoose, 
  // redis
}