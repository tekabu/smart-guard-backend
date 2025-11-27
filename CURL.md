# SmartGuard API Documentation

## Base URL
```
http://localhost:3001
```

## Authentication
- JWT token required for protected endpoints
- Include token in Authorization header: `Bearer <token>`

---

## Health Check

### GET /api/health
Check if the server is running.

**Response:**
```json
{
  "status": "OK",
  "message": "SmartGuard Backend is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**CURL:**
```bash
curl -X GET http://localhost:3001/api/health
```

---

## Authentication

### POST /api/auth/login
Login with student_id or faculty_id and password.

**Request Body:**
```json
{
  "login_id": "string",
  "password": "string"
}
```

**Response (Success):**
```json
{
  "success": true,
  "message": "Login successful",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student",
    "student_id": "2021001",
    "department": "Computer Science"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (Error - User Not Found):**
```json
{
  "success": false,
  "message": "User not found"
}
```

**Response (Error - Invalid Password):**
```json
{
  "success": false,
  "message": "Invalid password"
}
```

**Response (Error - Missing Fields):**
```json
{
  "success": false,
  "message": "Login ID and password are required"
}
```

---

## Login Examples

### Student Login
**CURL:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "login_id": "2021001",
    "password": "student123"
  }'
```

### Faculty Login
**CURL:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "login_id": "FAC001",
    "password": "faculty456"
  }'
```

### Login with Invalid Credentials
**CURL:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "login_id": "invalid_id",
    "password": "wrongpassword"
  }'
```

### Login with Missing Fields
**CURL:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "login_id": "2021001"
  }'
```

---

## User Schema

### User Model Structure
```typescript
interface User {
  _id: ObjectId;
  student_id?: string;      // Required for students
  faculty_id?: string;      // Required for faculty
  name: string;             // User's full name
  email: string;            // Unique email address
  password: string;         // Hashed password
  role: 'student' | 'faculty' | 'admin';
  department?: string;      // Optional department
  createdAt: Date;
  updatedAt: Date;
}
```

### Login Logic Flow
1. **First Attempt**: Search user by `student_id`
   - If found → validate password → return result
2. **Second Attempt**: Search user by `faculty_id`
   - If found → validate password → return result
3. **No User Found**: Return "User not found" error

---

## Error Codes

| Status Code | Meaning |
|-------------|---------|
| 200 | Success |
| 400 | Bad Request (missing fields) |
| 401 | Unauthorized (invalid password) |
| 404 | Not Found (user not found) |
| 500 | Internal Server Error |

---

## Testing with Postman

### Import Collection
```json
{
  "info": {
    "name": "SmartGuard API",
    "description": "SmartGuard Backend API Collection"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/api/health"
      }
    },
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/api/auth/login",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"login_id\": \"2021001\",\n  \"password\": \"student123\"\n}"
        }
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3001"
    }
  ]
}
```

---

## Development Notes

### Environment Variables
```env
PORT=3001
MONGODB_URI=mongodb://smartguard:smartguard@172.17.38.182:27017/smartguard
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

### Database Connection
- MongoDB database: `smartguard`
- Collection: `users`
- Indexed fields: `student_id`, `faculty_id`, `email`

### Security Features
- Password hashing with bcrypt (12 salt rounds)
- JWT token expiration: 24 hours
- Input validation and sanitization
- CORS enabled for cross-origin requests