const jwt = require('jsonwebtoken')
const SECRET = require('../../infrastructure/config/config').secret
const ISS = require('../../infrastructure/config/config').iss

const generateToken = (payload) => {
  return jwt.sign({ ...payload, iss: ISS }, SECRET, { expiresIn: '5h', algorithm: 'HS256' })
}

const verifyToken = (token) => {
  return jwt.verify(token, SECRET)
}

module.exports = { generateToken, verifyToken }
