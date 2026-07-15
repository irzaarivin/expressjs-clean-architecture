# Repository Guidelines

## Project Structure & Module Organization

This is a Node.js Express app using a simple Clean Architecture flow. `app.js` bootstraps the server, middleware, database, dependency container, routes, and Socket.IO. `src/container.js` wires dependencies in order: model -> repository -> use case -> controller -> route.

Domain models live in `src/domain/models`, Sequelize repositories in `src/domain/repositories`, and business actions in `src/app/usecases/<module>`. Shared helpers and utilities are in `src/app/helpers` and `src/app/utils`. HTTP controllers and routes are in `src/interface/controllers` and `src/interface/routes`. Infrastructure config, database adapters, migrations, and seeders are in `src/infrastructure`. There is no dedicated test or asset directory currently.

## Build, Test, and Development Commands

- `npm install`: install dependencies from `package-lock.json`.
- `npm run dev`: run the API with `nodemon app --host 0.0.0.0`.
- `npm run migrate`: apply Sequelize migrations.
- `npm run seed`: run all configured seeders.
- `npm run migrate:fresh`: undo all migrations, then migrate again.
- `npm run migrate:fresh:seed`: reset the schema and seed data.
- `npm test`: currently starts the app with the Node inspector; it is not a unit test runner.

## Coding Style & Naming Conventions

Use CommonJS (`require`, `module.exports`), `async/await`, four-space indentation, and omit semicolons unless matching nearby code. Keep controllers thin: read request data, call a use case, and return `res.status(result.statusCode).json(result.data)`. Put validation and orchestration in use cases with Joi and `helpers.response`. Query Sequelize only from repositories. Use kebab-case for use case files, such as `get-by-id.js`, and camelCase for methods. Wire new dependencies through `src/container.js`.

## Testing Guidelines

No formal testing framework or coverage target is configured. For behavior changes, document manual verification steps and run the relevant migration or dev commands. If adding tests, keep them near the module or in a future `test/` directory, and name files after the behavior under test.

## Commit & Pull Request Guidelines

Git history uses short imperative, Title Case summaries such as `Add Dependency Environment`. Keep commits focused and describe the user-facing or architectural change. Pull requests should include purpose, changed routes or use cases, database migration notes, manual test results, and screenshots only for UI-visible changes.

## Security & Configuration

Use environment-based configuration through `src/infrastructure/config/config.js`; never hardcode secrets. Protected routes must use `AuthChecker`, and role-gated routes must add `RoleChecker(...)`.


# IMPORTANT THINGS WHEN DEVELOP IN THIS PROJECT

## Arsitektur

Dilarang mengubah arsitektur yang telah di terapkan.
Jangan lupakan file src/container.js sebagai Dependency Injection terhadap seluruh layer.
Dilarang mengubah sintaks yang sudah ditetapkan sebagai bagian dari arsitektur.

# HOW TO MAKE...

## MODEL :

- Buatlah model di dalam folder src/domain/models/.
- Struktur model harus mengikuti file src/domain/models/User.js sebagai contohnya.
- Setiap model yang telah dibuat harus diinject ke dalam file src/container.js (pelajari variable model dan alurnya).

## REPOSITORY :

- Buatlah file repository di dalam folder src/domain/repositories/.
- Struktur repository harus mengikuti file src/domain/repositories/user.repository.js sebagai contohnya.
- Setiap repository yang telah dibuat harus diinject ke dalam file src/container.js di bawah variable model (pelajari variable repository dan alurnya).
- Seluruh model yang telah diinject ke variable model akan dimasukan ke variable repository sebagai parameter (file src/container.js).

## USECASE ;

- Buatlah usecase di dalam folder src/app/usecases/{folder_nama_modulenya}/{nama_usecasenya}.
- Struktur usecase harus mengikuti file src/app/usecases/user/update.js sebagai contohnya.
- Setiap folder module di dalam folder src/app/usecases/ harus memiliki satu file index.js sebagai entry point seluruh usecase di dalamnya, pelajari file src/app/usecases/user/index.js sebagai contohnya.
- Setiap usecase yang telah dibuat, harus dimasukkan ke dalam file index.js di dalam folder yang sama.
- Setiap file index.js di dalam folder module di dalam src/app/usecases/ harus di inject ke dalam file src/container.js di bawah variable repository (pelajari variable usecase dan alurnya).
- Seluruh file repository yang telah diinject ke dalam variable repository akan dimasukan ke variable usecase sebagai parameter (file src/container.js).

## CONTROLLER :

- Buatlah controller di dalam folder src/interface/controllers.
- Struktur controller harus mengikuti file src/interface/controllers/user.controller.js sebagai contohnya.
- Setiap controller yang telah dibuat harus diinject ke dalam file src/container.js di bawah variable usecase (pelajari variable controller dan alurnya).
- Seluruh usecase yang telah diinject ke dalam variable usecase akan dimasukan ke variable controller sebagai parameter (file src/container.js).

## ROUTE :

- Buatlah routing di dalam folder src/interface/routes/.
- Struktur routing harus mengikuti file src/interface/routes/user.route.js sebagai contohnya.
- Setiap routing yang telah dibuat harus diinject ke dalam file index.js di dalam folder yang sama sebagai endpoint url yang berbeda pada variable routes (pelajari file src/interface/routes/index.js dan alurnya).

## MIDDLEWARE :

- Buatlah middleware didalam file di dalam folder src/interface/middlewares/.
- Struktur middleware harus mengikuti file src/interface/middlewares/AuthChecker.js sebagai contohnya.
- Masukkan file middleware ke dalam file src/container.js di variable middlewares (pelajari file container.js dan alurnya).

## HELPER :

- Buatlah helper didalam file di dalam folder src/app/helpers/.
- Struktur helper harus mengikuti file src/app/helpers/minio.js sebagai contohnya.
- Masukkan file helper ke dalam file src/container.js di variable helpers (pelajari file container.js dan alurnya).

## COMPLETE BUSINESS LOGIC :

- Buatlah terlebih dahulu modelnya jika belum ada (ikuti aturan diatas).
- Masukkan model ke dalam file container.js.
- Buatlah file repository untuk model yang telah dibuat (ikuti aturan diatas).
- Masukkan repository ke dalam file container.js kemudian inject variable model sebagai parameter.
- Buatlah file usecase untuk business logic yang dibutuhkan (ikuti aturan diatas).
- Masukkan index.js di setiap module usecase ke dalam file container.js kemudian inject variable repository sebagai parameter.
- Buatlah file controller untuk module usecase tersebut (ikuti aturan diatas).
- Masukkan file controller ke dalam file src/container.js  kemudian inject variable usecase sebagai parameter.
- Buatlan routing untuk endpoint yang dibutuhkan untuk module tersebut (ikuti aturan diatas).
- Inisiasi variable controller yang telah diinject di dalam file src/interface/routes/index.js (ikuti contoh yang sudah ada).

