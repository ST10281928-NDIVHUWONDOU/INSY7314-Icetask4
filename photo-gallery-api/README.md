# Photo Gallery API

A backend REST API for a photo-storing application, built with the MERN stack
(minus the front-end): **Node.js, Express, MongoDB/Mongoose**, with **JWT**
authentication and **Cloudinary** for image storage.

## Features

- User signup/login with hashed passwords and JWT-based auth
- Authenticated users can view/update their own profile
- Admin console: list users, promote/demote, delete accounts
- Photo gallery: upload/update/delete photos with images stored on Cloudinary
- Ownership + role-based access control on every protected route

## Tech stack

- Node.js / Express
- MongoDB / Mongoose
- jsonwebtoken (JWT)
- bcryptjs (password hashing)
- multer (multipart form parsing, in-memory storage)
- cloudinary (image hosting)

## Project structure

```
├── app.js                  # Express app (middleware + route mounting)
├── server.js               # Entry point: connects DB, starts server
├── config/
│   └── db.js                # Mongoose connection
├── models/
│   ├── User.js               # User schema (hashing, role enum)
│   └── Photo.js              # Photo schema
├── middleware/
│   ├── auth.js                # protect / adminOnly
│   ├── upload.js               # multer memory storage config
│   └── errorHandler.js         # centralized error formatting
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   └── photoController.js
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   └── photoRoutes.js
├── utils/
│   └── cloudinary.js          # upload/delete helpers for Cloudinary
└── postman/
    ├── Photo-Gallery-API.postman_collection.json
    └── Photo-Gallery-API.postman_environment.json
```

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a `.env` file** (copy `.env.example`) and fill in your own values:

   ```bash
   cp .env.example .env
   ```

   ```
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/photo-gallery
   JWT_SECRET=some_long_random_string
   JWT_EXPIRES_IN=1d
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

   Get your Cloudinary credentials from your [Cloudinary dashboard](https://cloudinary.com/console).

3. **Run MongoDB** locally, or point `MONGO_URI` at an Atlas cluster.

4. **Start the server**

   ```bash
   npm run dev   # with nodemon
   # or
   npm start
   ```

   The API will be available at `http://localhost:5000`.

## Creating the first admin

New accounts always sign up with the `user` role — there's intentionally no
public route to create an admin directly (otherwise anyone could self-promote).
To bootstrap your first administrator, either:

- Sign up normally, then flip that user's `role` field to `"admin"` directly
  in MongoDB (e.g. via `mongosh` or MongoDB Compass), **or**
- Have an existing admin call `PUT /api/users/:userId/promote`.

## API Reference

All protected routes require an `Authorization: Bearer <token>` header.

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register a new user (default role: `user`) |
| POST | `/api/auth/login` | Public | Log in, returns a JWT |
| GET | `/api/users/me` | Authenticated | Get your own profile |
| PUT | `/api/users/me` | Authenticated | Update your username/email |
| GET | `/api/users` | Admin | List all users |
| DELETE | `/api/users/:userId` | Admin | Delete a user |
| PUT | `/api/users/:userId/promote` | Admin | Promote user → admin |
| PUT | `/api/users/:userId/demote` | Admin | Demote admin → user |
| GET | `/api/photos` | Authenticated | View the gallery |
| GET | `/api/photos/all` | Admin | View all photos (admin) |
| POST | `/api/photos` | Authenticated | Upload a photo (`multipart/form-data`: `image`, `title`, `description`) |
| PUT | `/api/photos/:photoId` | Owner or Admin | Update title/description/image |
| DELETE | `/api/photos/:photoId` | Owner or Admin | Delete a photo |

### Example: signup

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"username":"Sam","email":"sam@example.com","password":"P@ssword123"}'
```

### Example: upload a photo

```bash
curl -X POST http://localhost:5000/api/photos \
  -H "Authorization: Bearer <token>" \
  -F "title=Mountain View" \
  -F "description=A photograph taken during a hike." \
  -F "image=@/path/to/photo.jpg"
```

## Postman tests

A full Postman collection covering every route (including auth failure cases,
ownership/role checks, and Cloudinary upload verification) is included in
`postman/`:

- `Photo-Gallery-API.postman_collection.json`
- `Photo-Gallery-API.postman_environment.json`

To run them:

1. Import both files into Postman.
2. Select the "Photo Gallery API - Local" environment.
3. On the **"POST /photos (upload)"** request, attach a real image file to the
   `image` form field (Postman can't ship a binary file inside a JSON export,
   so this one field needs to be set manually the first time you run the
   collection in your workspace).
4. Run the collection with the **Collection Runner** (or Newman):

   ```bash
   npx newman run postman/Photo-Gallery-API.postman_collection.json \
     -e postman/Photo-Gallery-API.postman_environment.json
   ```

Note: the "admin" requests are written to tolerate a `403` on a fresh database,
since a brand-new signup is never an admin by default (see "Creating the first
admin" above). Promote your test admin account once, then re-run the
collection for full `200` coverage on the admin routes.

## Submitting this assignment

1. Create a new repository on GitHub.
2. Push this project to it:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: Photo Gallery API"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```

3. Make sure `postman/` (with the exported collection and environment) is
   committed — it already is in this project.
4. Double-check `.env` is **not** committed (it's covered by `.gitignore`).
5. Submit the repository link.
