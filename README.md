# CipherStudio Backend

Backend API for CipherStudio React IDE using Node.js, Express, and MongoDB.

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Variables

Create a `.env` file in the backend directory with the following variables:

```env
# MongoDB Connection String (Atlas or local)
MONGODB_URI=mongodb://localhost:27017/cipherstudio
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/cipherstudio

# JWT Secret Key (use a strong random string in production)
JWT_SECRET=your-secret-jwt-key-here-change-this-in-production

# JWT Expiration Time
JWT_EXPIRES_IN=7d

# Server Port
PORT=8080

# CORS Origin (frontend URL)
CORS_ORIGIN=http://localhost:5173

# Node Environment
NODE_ENV=development
```

### 3. MongoDB Setup

#### Option A: Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/cipherstudio`

#### Option B: MongoDB Atlas (Recommended)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Create a database user
4. Whitelist your IP address (or use `0.0.0.0/0` for development)
5. Copy the connection string and update `MONGODB_URI` in `.env`

Example Atlas connection string:
```
mongodb+srv://username:password@cluster.mongodb.net/cipherstudio?retryWrites=true&w=majority
```

### 4. Run the Server

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will start on `http://localhost:8080` (or next available port)

### 5. Verify Installation

Check if the server is running:
```bash
curl http://localhost:8080/health
```

Expected response:
```json
{ "status": "ok" }
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── projectController.js # Project CRUD operations
│   │   └── fileController.js    # File/folder operations
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT authentication
│   │   ├── errorMiddleware.js  # Error handling
│   │   └── validateObjectId.js # MongoDB ID validation
│   ├── models/
│   │   ├── User.js             # User schema
│   │   ├── Project.js          # Project schema
│   │   └── File.js             # File/folder schema
│   ├── routes/
│   │   ├── authRoutes.js       # Auth endpoints
│   │   ├── projectRoutes.js    # Project endpoints
│   │   └── fileRoutes.js       # File endpoints
│   └── utils/
│       ├── fileUtils.js        # File helper functions
│       └── responses.js        # Response utilities
├── server.js                   # Express app entry point
└── package.json
```

## 📡 API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

### Projects

- `GET /api/projects` - Get all user's projects
- `POST /api/projects` - Create a new project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Files

- `GET /api/projects/:projectId/files` - List all files in a project
- `POST /api/projects/:projectId/files` - Create a file/folder
- `PUT /api/files/:fileId` - Update file content or rename
- `DELETE /api/files/:fileId` - Delete file/folder

## 🗄️ Database Schema

### Users Collection

```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed, required),
  createdAt: Date
}
```

### Projects Collection

```javascript
{
  name: String (required),
  userId: ObjectId (ref: User, required),
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Files Collection

```javascript
{
  projectId: ObjectId (ref: Project, required),
  parentId: ObjectId (ref: File, optional),
  name: String (required),
  type: 'file' | 'folder' (required),
  content: String (for files),
  path: String (required, unique per project),
  createdAt: Date
}
```

## 🔧 Troubleshooting

### Port Already in Use

The server automatically tries the next available port (8080, 8081, 8082, etc.)

### MongoDB Connection Error

1. Check if MongoDB is running
2. Verify connection string in `.env`
3. Check network connectivity (for Atlas)
4. Verify IP whitelist in Atlas dashboard

### CORS Issues

Update `CORS_ORIGIN` in `.env` to match your frontend URL.

## 📝 Notes

- Uses JWT for authentication
- Password hashing with bcrypt (10 rounds)
- Helmet for security headers
- CORS enabled for frontend communication
- Automatic port selection if 8080 is occupied



