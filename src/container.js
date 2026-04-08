// container.js

const { routes, socket } = require('./interface/routes/index')

// ======================================================================== //

const middlewares = {
    ErrorHandler: require('./interface/middlewares/ErrorHandler'),
    AuthChecker: require('./interface/middlewares/AuthChecker'),
    RoleChecker: require('./interface/middlewares/RoleChecker'),
    SocketChecker: require('./interface/middlewares/SocketAuth')
}

const helpers = {
    email: require('./app/helpers/email'),
    response: require('./app/helpers/response'),
    minio: require('./app/helpers/minio')
}

// ======================================================================== //

const model = async ({ Sequelize, sequelize, Model, DataTypes, mongoose }) => {
    const User = require('./domain/models/User')

    return {
        User: await User({ Sequelize, sequelize, Model, DataTypes }),
    }
}

// ======================================================================== //

const repository = async (models) => {
    const userRepositories = require('./infrastructure/repositories/user.repository')

    return {
        userRepositories: await userRepositories(models),
    }
}

// ======================================================================== //

const handler = async ({ repositories, helpers, emitSocketEvent, redis }) => {
    const users = require('./app/usecases/user/index')
    const socket = require('./app/usecases/socket/index')
    const auth = require('./app/usecases/auth/index')

    return {
        user: await users(repositories, helpers, emitSocketEvent),
        socket: await socket(repositories, helpers, emitSocketEvent),
        auth: await auth(repositories, helpers, emitSocketEvent),
    }
}

// ======================================================================== //

const controller = async (handlers) => {
    const usersController = require('./interface/controllers/user.controller')
    const socketController = require('./interface/controllers/socket.controller')
    const authController = require('./interface/controllers/auth.controller')

    return {
        usersController: await usersController(await handlers.user),
        socketController: await socketController(await handlers),
        authController: await authController(await handlers.auth),
    }
}

// ======================================================================== //

module.exports = { model, repository, handler, controller, middlewares, helpers, routes, socket }