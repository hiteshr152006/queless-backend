# QueueLess Backend API

Complete Node.js + Express + MongoDB backend for the QueueLess queue management system.

## Project Structure

```
backend/
├── models/              # Mongoose schemas
│   ├── User.js
│   ├── Business.js
│   └── Queue.js
├── controllers/         # Route controllers
│   ├── authController.js
│   ├── businessController.js
│   ├── queueController.js
│   ├── operatorController.js
│   └── adminController.js
├── routes/              # Express routes
│   ├── authRoutes.js
│   ├── businessRoutes.js
│   ├── queueRoutes.js
│   ├── operatorRoutes.js
│   └── adminRoutes.js
├── middleware/          # Express middleware
│   ├── auth.js          # JWT protection & authorization
│   └── errorHandler.js
├── config/
│   └── database.js      # MongoDB connection
├── .env                 # Environment variables (local)
├── .env.example         # Environment template
├── server.js            # Main entry point
└── package.json
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update with your values:

```bash
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/queueless?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key_here
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

**Getting MongoDB URI:**
- Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster
- Get your connection string
- Replace `username:password` with your credentials

**JWT Secret:**
- Generate a strong random string (e.g., using `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)

### 3. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:5000`

Health check: `http://localhost:5000/api/health`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile (requires token)

### Businesses

- `GET /api/businesses` - Get all active businesses
- `GET /api/businesses/:id` - Get specific business

### Queue Management

- `POST /api/queue/join` - Join a queue
- `GET /api/queue/my-active` - Get user's active queue
- `GET /api/queue/status/:queueId` - Get queue status
- `DELETE /api/queue/cancel/:queueId` - Cancel queue entry
- `GET /api/queue/history` - Get user's queue history

### Operator Dashboard

- `GET /api/operator/queue/:businessId` - Get business queue status
- `PUT /api/operator/call-next/:businessId` - Call next customer
- `PUT /api/operator/complete/:queueId` - Mark service as complete

### Admin Dashboard

- `GET /api/admin/analytics` - Get system analytics
- `GET /api/admin/businesses` - Get all businesses
- `POST /api/admin/business/create` - Create new business
- `PUT /api/admin/business/update/:id` - Update business
- `DELETE /api/admin/business/delete/:id` - Delete business
- `GET /api/admin/users` - Get all users

## Authentication

All protected endpoints require:

```
Authorization: Bearer <token>
```

Tokens are provided in the login/register response and expire in 30 days.

## Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "..."
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

## Frontend Integration

Your React frontend should configure the API base URL:

```javascript
// .env
VITE_API_URL=http://localhost:5000
```

Example API call:
```javascript
const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({ email, password })
});
```

## Database Models

### User
- name: string (required)
- email: string (required, unique)
- password: string (required, hashed)
- role: enum ['user', 'operator', 'admin']
- businessId: ObjectId (reference to Business)
- createdAt, updatedAt: timestamps

### Business
- name: string (required)
- type: string (required)
- location: string (required)
- avgServiceTime: number (in minutes, default: 5)
- operatorCount: number (default: 1)
- isActive: boolean (default: true)
- createdAt, updatedAt: timestamps

### Queue
- businessId: ObjectId (reference to Business)
- userId: ObjectId (reference to User)
- tokenNumber: number
- status: enum ['waiting', 'serving', 'completed', 'cancelled']
- joinedAt, startedAt, completedAt: timestamps

## Key Features

✓ JWT authentication with 30-day expiration
✓ Role-based access control (user, operator, admin)
✓ Queue management with token system
✓ Automatic wait time estimation
✓ Business analytics
✓ CORS enabled for frontend
✓ Error handling middleware
✓ MongoDB indexes for performance

## Troubleshooting

**Port already in use:**
```bash
# Change PORT in .env or kill process on port 5000
```

**MongoDB connection failed:**
- Check MONGO_URI in .env
- Ensure IP is whitelisted in MongoDB Atlas
- Verify database credentials

**CORS errors:**
- Check that FRONTEND_URL in .env matches frontend origin
- Frontend should be running on http://localhost:5173

**Token expired:**
- Users need to login again to get new token
- Token expiration: 30 days

## Development Tips

- Use Postman or Thunder Client to test APIs
- Check MongoDB Atlas dashboard for data
- Server logs show all requests in development
- Use `npm run dev` for auto-restart on file changes

## License

ISC
