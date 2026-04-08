const socketRoutes = require('./socket.route')
const userRoutes = require('./user.route')
const authRoutes = require('./auth.route')

const routes = async (app, controllers, middlewares) => {
  const { usersController, authController } = await controllers
  const { ErrorHandler, AuthChecker, RoleChecker } = middlewares

  app.use(ErrorHandler)

  app.use('/auth', await authRoutes(authController))
  app.use('/user', await userRoutes(usersController, AuthChecker))

  app.use('*', (req, res) => {
    res.status(404).json({ message: 'Route not found' })
  })

  return app
}

const socket = async (socket, io, controllers) => {
  const { socketController } = await controllers

  await socketRoutes(socket, io, socketController)
}

module.exports = { routes, socket }
