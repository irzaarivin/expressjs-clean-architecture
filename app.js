(async () => {

    // DECLARE EXPRESSJS
    const config = require('./src/infrastructure/config/config')
    const client = require('prom-client');
    const express = require('express')
    const session = require('express-session')
    const app = express()
    const bodyParser = require('body-parser')
    const http = require('http')
    const server = http.createServer(app)
    const cors = require('cors')
    const port = config.port || 3000
    const { initSocket, listenToSocketEvents, emitSocketEvent } = require("./src/app/utils/socket")


    // ======================================================================== //
    // ======================================================================== //


    // PROMETEHUS CONFIG
    client.collectDefaultMetrics({ timeout: 5000 });
    const httpRequestCounter = new client.Counter({
        name: 'http_requests_total',
        help: 'Total number of HTTP requests',
        labelNames: ['method', 'route', 'status']
    });


    // ======================================================================== //
    // ======================================================================== //


    // SERVER CONFIG
    app.use(session({ secret: config.secret, resave: true, saveUninitialized: true }))
    app.use(cors({ origin: config.origin }))
    app.use(bodyParser.json())
    app.use(bodyParser.urlencoded({ extended: true }))
    app.use(express.json());


    // ======================================================================== //
    // ======================================================================== //


    // DATABASE CONFIG
    const { sequelize, Sequelize, Model, DataTypes, mongoose, redis } = require('./src/infrastructure/databases/index')

    // SOURCE FILE CONFIG
    const { model, repository, usecase, controller, middlewares, helpers, routes, socket } = require('./src/container')

    // MODELS
    const models = await model({ Sequelize, sequelize, Model, DataTypes, mongoose })

    // REPOSITORIES
    const repositories = await repository(models)

    // USECASES
    const usecases = await usecase({ repositories, helpers, emitSocketEvent, redis })

    // CONTROLLERS
    const controllers = await controller(usecases)


    // ======================================================================== //
    // ======================================================================== //


    // INIT WEBSOCKET
    initSocket(server);
    listenToSocketEvents(socket, controllers, middlewares);


    // ======================================================================== //
    // ======================================================================== //


    // RUNNING SERVER
    await routes(app, controllers, middlewares)

    server.listen(port, () => {
        console.log('Server is running on port', port)
    })

})()
