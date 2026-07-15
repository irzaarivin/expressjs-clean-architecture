# AI Agent Development Guide

Panduan ini wajib diikuti oleh AI Agent saat mengembangkan project ini. Project ini memakai gaya Clean Architecture sederhana dengan dependency injection manual lewat `src/container.js`. Jangan menambahkan fitur dengan langsung menaruh semua logic di route atau controller.

Aturan paling penting: setiap perubahan wajib mengikuti struktur project yang sudah ada, pola sintaks yang sudah ada, alur dependency yang sudah ada, dan lokasi file yang sudah ada. AI Agent tidak boleh mengubah struktur besar project, memindahkan layer, mengganti pola module, atau memperkenalkan gaya sintaks baru hanya karena dianggap lebih rapi.

Sebelum menulis kode baru, baca dulu file existing pada layer yang sama dan tiru polanya. Contoh: jika membuat use case baru, lihat pola di `src/app/usecases/*/*.js`; jika membuat route baru, lihat pola di `src/interface/routes/*.route.js`; jika membuat controller baru, lihat pola di `src/interface/controllers/*.controller.js`; jika membuat repository baru, lihat pola di `src/domain/repositories/*.repository.js`.

## Prinsip Utama

- Ikuti struktur layer yang sudah ada: `interface` -> `app/usecases` -> `domain/repositories` -> `domain/models`.
- Gunakan CommonJS (`require`, `module.exports`), bukan ESM (`import/export`).
- Gunakan factory async seperti pola existing: `module.exports = async (...) => { ... }`.
- Controller hanya bertugas membaca request dan mengirim response.
- Business logic, validasi, dan orkestrasi data harus berada di use case.
- Query database hanya boleh berada di repository.
- Model Sequelize berada di `src/domain/models`, tetapi jangan akses model langsung dari controller/usecase.
- Semua dependency utama harus di-inject lewat `src/container.js`.
- Gunakan `helpers.response` untuk format response HTTP.
- Gunakan `Joi` untuk validasi input request.
- Jangan membuat struktur folder baru tanpa alasan kuat. Ikuti pola module yang sudah ada.
- Jangan mengubah arsitektur, urutan dependency, nama folder utama, atau cara wiring dependency yang sudah ada.
- Jangan mencampur tanggung jawab antar-layer. Setiap layer harus mengikuti pola sintaks dan tanggung jawab layer tersebut.

## Aturan Wajib Per Layer

Setiap layer punya pola sintaks sendiri. AI Agent wajib melihat dan meniru file existing pada layer tersebut sebelum membuat file baru.

### Use Case

Lokasi:

```text
src/app/usecases/<module>/*.js
src/app/usecases/<module>/index.js
```

Pola yang wajib diikuti:

- Satu file use case mewakili satu aksi bisnis.
- File use case mengekspor satu function async dengan pola `module.exports = async (...) => { ... }`.
- Dependency masuk dari binder `index.js`, bukan dibuat sendiri di dalam use case.
- Validasi request dilakukan di use case dengan `Joi`.
- Use case mengambil repository dari object `repositories`.
- Use case mengambil response helper dari `helpers.response`.
- Use case tidak menerima `req` atau `res`.
- Use case tidak melakukan query Sequelize langsung.
- Use case HTTP mengembalikan object response dari `helpers.response`.

Contoh referensi pola:

- `src/app/usecases/auth/register.js`
- `src/app/usecases/auth/login.js`
- `src/app/usecases/user/delete.js`
- `src/app/usecases/user/update.js`
- `src/app/usecases/user/index.js`

### Controller

Lokasi:

```text
src/interface/controllers/*.controller.js
```

Pola yang wajib diikuti:

- Controller menerima use case yang sudah di-inject.
- Controller membaca data dari `req.params`, `req.query`, `req.body`, atau `req.file`.
- Controller memanggil use case.
- Controller mengirim response dengan `res.status(result.statusCode).json(result.data)`.
- Controller memakai `try/catch` dan meneruskan error ke `next(err)`.
- Controller tidak berisi validasi Joi, business logic, hashing password, atau query database.

Contoh referensi pola:

- `src/interface/controllers/user.controller.js`
- `src/interface/controllers/auth.controller.js`
- `src/interface/controllers/socket.controller.js`

### Route

Lokasi:

```text
src/interface/routes/*.route.js
src/interface/routes/index.js
```

Pola yang wajib diikuti:

- Route memakai `express.Router()` untuk HTTP route.
- Route hanya menghubungkan URL, middleware, dan controller method.
- Route tidak berisi business logic.
- Protected route memakai `AuthChecker`.
- Role based route memakai `RoleChecker(...)`.
- Route module baru harus didaftarkan di `src/interface/routes/index.js`.

Contoh referensi pola:

- `src/interface/routes/auth.route.js`
- `src/interface/routes/user.route.js`
- `src/interface/routes/socket.route.js`
- `src/interface/routes/index.js`

### Repository

Lokasi:

```text
src/domain/repositories/*.repository.js
```

Pola yang wajib diikuti:

- Repository mengekspor factory async: `module.exports = async ({ ModelName }) => { return { ... } }`.
- Repository adalah satu-satunya layer yang boleh memanggil model Sequelize untuk query data.
- Repository method memakai `try/catch` untuk operasi database.
- Repository tidak memakai `helpers.response`.
- Repository tidak menerima `req` atau `res`.
- Repository tidak menghasilkan HTTP status code.

Contoh referensi pola:

- `src/domain/repositories/user.repository.js`

### Model

Lokasi:

```text
src/domain/models/*.js
```

Pola yang wajib diikuti:

- Model memakai Sequelize `Model.init`.
- Model mengekspor factory async.
- Nama model, `tableName`, enum, dan `timestamps` harus konsisten dengan migration.
- Model tidak berisi business logic request/response.

Contoh referensi pola:

- `src/domain/models/User.js`

### Container

Lokasi:

```text
src/container.js
```

Pola yang wajib diikuti:

- Semua model, repository, use case, dan controller baru harus di-wire di `container.js`.
- Jangan membuat dependency manual di route/controller/usecase.
- Urutan wiring wajib tetap: `model` -> `repository` -> `usecase` -> `controller` -> `routes`.
- Jika menambahkan module baru, update bagian `model`, `repository`, `usecase`, dan `controller` sesuai kebutuhan.

## Struktur Project

```text
app.js
src/
  container.js
  domain/
    models/
    repositories/
  app/
    usecases/
    helpers/
    utils/
  infrastructure/
    config/
    databases/
    migrations/
    seeders/
  interface/
    controllers/
    middlewares/
    routes/
```

### `app.js`

`app.js` adalah bootstrap aplikasi. File ini:

- Membuat Express app dan HTTP server.
- Mengaktifkan middleware global.
- Load database dari `src/infrastructure/databases/index.js`.
- Load dependency builder dari `src/container.js`.
- Membuat models, repositories, usecases, controllers.
- Menginisialisasi Socket.IO.
- Register route HTTP.
- Menjalankan server.

Jangan menaruh business logic di `app.js`.

### `src/container.js`

Ini adalah composition root project. Semua model, repository, usecase, controller, middleware, helper, dan route dirangkai di sini.

Jika menambahkan module baru, update `container.js` pada bagian yang sesuai:

- `model` untuk model/domain Sequelize baru.
- `repository` untuk repository baru di `src/domain/repositories`.
- `usecase` untuk kumpulan use case baru.
- `controller` untuk controller baru.
- `middlewares` jika menambahkan middleware baru.
- `helpers` jika menambahkan helper reusable baru.

## Alur HTTP Request

```text
Route
  -> Controller
  -> Use case
  -> Repository
  -> Sequelize Model / Database
  -> Repository
  -> Use case
  -> Controller
  -> HTTP response
```

Contoh pola existing:

- Route user: `src/interface/routes/user.route.js`
- Controller user: `src/interface/controllers/user.controller.js`
- Use case user: `src/app/usecases/user/*.js`
- Use case binder: `src/app/usecases/user/index.js`
- Repository user: `src/domain/repositories/user.repository.js`
- Model user: `src/domain/models/User.js`

## Aturan Menambahkan Endpoint HTTP Baru

Saat menambahkan endpoint baru pada module existing, lakukan urutan ini:

1. Buat file use case di `src/app/usecases/<module>/<action>.js`.
2. Export dan bind use case di `src/app/usecases/<module>/index.js`.
3. Tambahkan method controller di `src/interface/controllers/<module>.controller.js`.
4. Tambahkan route di `src/interface/routes/<module>.route.js`.
5. Jika perlu operasi database baru, tambahkan method repository di `src/domain/repositories/<module>.repository.js`.
6. Jika perlu response HTTP, return object dari `helpers.response`.

Jangan langsung query database di controller. Jangan langsung memanggil Sequelize model di use case.

### Template Use Case

```js
const Joi = require('joi')

const validate = (data) => {
    const schema = Joi.object({
        id: Joi.number().required().messages({
            'number.base': 'id harus berupa angka.',
            'any.required': 'id diperlukan dan tidak boleh kosong.'
        })
    })

    const { error } = schema.validate(data, { abortEarly: false })
    return error
}

module.exports = async (repositories, helpers, payload) => {
    const { response } = helpers
    const { someRepositoryMethod } = repositories.userRepositories

    const validation = validate(payload)
    if (validation) return response.invalidData(validation.message)

    const data = await someRepositoryMethod(payload)
    if (!data) return response.notFound('Data tidak ditemukan')

    return response.success(data)
}
```

### Template Bind Use Case

Di `src/app/usecases/<module>/index.js`:

```js
const actionName = require('./action-name')

const moduleName = async (repositories, helpers, emitSocketEvent) => {
    return {
        actionName: await actionName.bind(null, repositories, helpers),
    }
}

module.exports = moduleName
```

Jika use case perlu emit Socket.IO event, bind `emitSocketEvent`:

```js
actionName: await actionName.bind(null, repositories, helpers, emitSocketEvent)
```

### Template Controller Method

```js
const actionName = async (req, res, next) => {
    try {
        const result = await usecaseName(req.body)
        res.status(result.statusCode).json(result.data)
    } catch (err) {
        next(err)
    }
}
```

Controller harus memakai `try/catch` dan meneruskan error ke `next(err)`.

### Template Route

```js
module.exports = async (controller, AuthChecker) => {
    routes.use(AuthChecker)

    routes.get('/', controller.get)
    routes.post('/', controller.create)

    return routes
}
```

Gunakan middleware sesuai kebutuhan:

- Public route: tidak perlu `AuthChecker`.
- Protected route: gunakan `AuthChecker`.
- Role based route: gunakan `RoleChecker(...)` setelah `AuthChecker`.

## Aturan Menambahkan Module Baru

Misalnya ingin menambahkan module `course`, ikuti struktur ini:

```text
src/domain/models/Course.js
src/domain/repositories/course.repository.js
src/app/usecases/course/index.js
src/app/usecases/course/get.js
src/app/usecases/course/create.js
src/interface/controllers/course.controller.js
src/interface/routes/course.route.js
src/infrastructure/migrations/<timestamp>-create-courses.js
```

Lalu update:

- `src/container.js`
- `src/interface/routes/index.js`

Urutan dependency di `container.js` harus tetap:

```text
model -> repository -> usecase -> controller -> routes
```

Contoh penambahan di `container.js`:

```js
const Course = require('./domain/models/Course')

return {
    User: await User({ Sequelize, sequelize, Model, DataTypes }),
    Course: await Course({ Sequelize, sequelize, Model, DataTypes }),
}
```

```js
const courseRepositories = require('./domain/repositories/course.repository')

return {
    userRepositories: await userRepositories(models),
    courseRepositories: await courseRepositories(models),
}
```

```js
const courses = require('./app/usecases/course/index')

return {
    user: await users(repositories, helpers, emitSocketEvent),
    socket: await socket(repositories, helpers, emitSocketEvent),
    auth: await auth(repositories, helpers, emitSocketEvent),
    course: await courses(repositories, helpers, emitSocketEvent),
}
```

```js
const courseController = require('./interface/controllers/course.controller')

return {
    usersController: await usersController(await usecases.user),
    socketController: await socketController(await usecases),
    authController: await authController(await usecases.auth),
    courseController: await courseController(await usecases.course),
}
```

## Aturan Repository

Repository berada di:

```text
src/domain/repositories/*.repository.js
```

Repository bertugas:

- Menerjemahkan kebutuhan use case menjadi query Sequelize.
- Mengakses model Sequelize.
- Mengembalikan data mentah/model instance ke use case.
- Menangani query filter, `findOne`, `findByPk`, `create`, `update`, `destroy`, `bulkCreate`.

Repository tidak boleh:

- Membaca `req` atau `res`.
- Menghasilkan HTTP status.
- Menggunakan `helpers.response`.
- Berisi business rule yang seharusnya ada di use case.

Pola repository:

```js
module.exports = async ({ SomeModel }) => {
    return {
        getOne: async (param) => {
            try {
                return await SomeModel.findOne({ where: param })
            } catch (error) {
                console.error(error)
                throw new Error(error)
            }
        },
    }
}
```

Catatan: walaupun folder bernama `domain/repositories`, repository di project ini masih berisi implementasi query Sequelize. Ikuti pola existing tersebut sampai ada refactor arsitektur yang eksplisit.

## Aturan Model dan Migration

Model Sequelize berada di:

```text
src/domain/models
```

Migration Sequelize berada di:

```text
src/infrastructure/migrations
```

Saat menambahkan atau mengubah tabel:

- Update model.
- Tambahkan migration.
- Pastikan field model dan migration konsisten.
- Gunakan `timestamps: true` jika memakai `createdAt` dan `updatedAt`.
- Untuk enum, samakan nilai enum antara model dan migration.

Jalankan migration dengan:

```bash
npm run migrate
```

## Aturan Response

Gunakan helper di `src/app/helpers/response.js`.

Format use case HTTP harus mengembalikan object:

```js
{
    statusCode: 200,
    data: {
        status: 'success',
        data: ...
    }
}
```

Gunakan helper berikut:

- `response.success(data, message)`
- `response.created(data, message)`
- `response.successNoContent(message)`
- `response.invalidData(error)`
- `response.unauthorized(message)`
- `response.forbidden(message)`
- `response.notFound(message)`
- `response.conflict(message)`
- `response.serverError(error)`

Controller kemudian mengirim:

```js
res.status(result.statusCode).json(result.data)
```

Jangan membuat format response baru kecuali seluruh project juga di-refactor.

## Aturan Validasi

- Gunakan `Joi`.
- Letakkan fungsi `validate` di dalam file use case jika validasinya spesifik untuk use case tersebut.
- Gunakan custom message bahasa Indonesia jika mengikuti pola existing.
- Return `response.invalidData(...)` saat validasi gagal.

Contoh:

```js
const validation = validate(payload)
if (validation) return response.invalidData(validation.message)
```

## Aturan Auth dan Role

- Login menghasilkan JWT lewat `src/app/utils/jwt.js`.
- HTTP protected route memakai `AuthChecker`.
- Role based route memakai `RoleChecker`.
- Jangan decode JWT manual di controller. Pakai `req.user` dari `AuthChecker`.
- Jangan menaruh secret atau credential hardcoded di fitur baru. Gunakan `src/infrastructure/config/config.js` dan `.env`.

Contoh route protected dengan role:

```js
routes.post(
    '/admin-only',
    AuthChecker,
    RoleChecker('administrator'),
    controller.adminAction
)
```

Jika router sudah menjalankan `routes.use(AuthChecker)`, cukup tambahkan `RoleChecker(...)` pada route spesifik.

## Aturan Socket.IO

Socket utility berada di:

```text
src/app/utils/socket.js
```

Socket route berada di:

```text
src/interface/routes/socket.route.js
```

Socket controller berada di:

```text
src/interface/controllers/socket.controller.js
```

Socket use case berada di:

```text
src/app/usecases/socket
```

atau di module terkait jika event-nya spesifik, seperti:

```text
src/app/usecases/user/update-from-socket.js
```

Alur socket:

```text
socket event
  -> socket.route.js
  -> socket.controller.js
  -> use case
  -> emitSocketEvent(...)
```

Jika use case perlu mengirim event balik, inject `emitSocketEvent` lewat binder `index.js`.

## Aturan Database

Database aktif saat ini:

- MySQL via Sequelize.

File terkait:

- `src/infrastructure/databases/sql.js`
- `src/infrastructure/databases/index.js`
- `src/infrastructure/config/config.js`

MongoDB dan Redis sudah tersedia sebagai adapter, tetapi saat ini masih belum aktif di `src/infrastructure/databases/index.js`. Jangan memakai `mongoose` atau `redis` di fitur baru sebelum mengaktifkan dan meng-inject-nya dengan benar dari database index dan container.

## Aturan File Upload / Import

Untuk upload file, ikuti pola di user route:

```js
const multer = require('multer')
const upload = multer({ dest: 'uploads/imports/users/' })
```

Parsing file dan validasi data harus berada di use case, bukan controller.

## Gaya Sintaks

Ikuti gaya kode existing:

- Indentasi 4 spasi pada banyak file project ini.
- Tidak perlu semicolon kecuali file existing di area itu sudah menggunakannya.
- Gunakan `const` secara default.
- Gunakan `async/await`.
- Gunakan `try/catch` pada controller dan repository.
- Nama file use case memakai kebab-case: `get-by-id.js`, `update-from-socket.js`.
- Nama method use case/controller memakai camelCase.
- Nama repository object existing memakai bentuk plural, contoh: `userRepositories`.

## Checklist Sebelum Selesai

Sebelum mengakhiri perubahan, pastikan:

- Route baru sudah terdaftar.
- Controller baru sudah memanggil use case, bukan repository/model langsung.
- Use case baru sudah di-bind di `src/app/usecases/<module>/index.js`.
- Module baru sudah di-inject di `src/container.js`.
- Repository baru sudah dibuat di `src/domain/repositories` dan di-inject di `src/container.js`.
- Model baru sudah dibuat dan di-inject di `src/container.js`.
- Migration tersedia jika ada perubahan schema.
- Response memakai `helpers.response`.
- Validasi input memakai `Joi`.
- Data sensitif seperti password tidak dikembalikan ke client.
- Tidak ada credential baru yang di-hardcode.
- Jalankan pengecekan yang relevan, minimal:

```bash
npm run migrate
npm run dev
```

Jika tidak bisa menjalankan command karena dependency database/service tidak tersedia, jelaskan alasannya.

## Larangan Penting

- Jangan query Sequelize langsung dari route, controller, atau use case.
- Jangan membuat controller yang berisi business logic panjang.
- Jangan membuat use case yang membaca `req` atau `res`.
- Jangan membuat repository yang mengembalikan format HTTP.
- Jangan bypass `src/container.js` untuk membuat dependency manual.
- Jangan mengganti arsitektur ke TypeScript, ESM, framework lain, atau ORM lain tanpa permintaan eksplisit.
- Jangan menghapus pola existing hanya untuk refactor kosmetik.
- Jangan mengubah file environment atau credential tanpa instruksi jelas.
