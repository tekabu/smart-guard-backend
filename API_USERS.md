# Users API Documentation

Complete CRUD API for managing users (students and faculty) in the SmartGuard system.

## Table of Contents
- [Authentication](#authentication)
- [List Users](#list-users)
- [Get User by ID](#get-user-by-id)
- [Get User by Card ID](#get-user-by-card-id)
- [Get Student by Student ID](#get-student-by-student-id)
- [Get Faculty by Faculty ID](#get-faculty-by-faculty-id)
- [Create User](#create-user)
- [Update User](#update-user)
- [Activate User](#activate-user)
- [Deactivate User](#deactivate-user)
- [Delete User](#delete-user)

---

## Authentication

All endpoints require authentication via JWT token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Role Requirements:**
- **GET requests**: Any authenticated user
- **POST/PUT/PATCH requests**: Faculty or Admin only
- **DELETE requests**: Admin only

---

## List Users

Get a paginated list of users with optional filtering.

**Endpoint:** `GET /api/users`

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `role` | string | No | Filter by role (`student` or `faculty`) |
| `active` | boolean | No | Filter by active status (`true` or `false`) |
| `search` | string | No | Search in name, student_id, faculty_id, email, or card_id |
| `page` | number | No | Page number (default: 1) |
| `limit` | number | No | Items per page (default: 50) |

**Example Request:**
```bash
curl -X GET "http://localhost:3001/api/users?role=student&active=true&page=1&limit=20" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "role": "student",
      "card_id": "ABC12345",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "active": true,
      "student_id": "123456789",
      "course": "Computer Science",
      "year_level": "3",
      "access_count": 42,
      "attendance_rate": 85.5,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-15T00:00:00.000Z"
    }
  ],
  "count": 1,
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 20,
    "totalPages": 5
  }
}
```

**Notes:**
- Password field is excluded from response
- Results are sorted by `created_at` in descending order
- Search performs case-insensitive regex match across multiple fields

---

## Get User by ID

Get a single user by their MongoDB ObjectId.

**Endpoint:** `GET /api/users/:id`

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | MongoDB ObjectId of the user |

**Example Request:**
```bash
curl -X GET "http://localhost:3001/api/users/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "role": "student",
    "card_id": "ABC12345",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "active": true,
    "student_id": "123456789",
    "course": "Computer Science",
    "year_level": "3",
    "access_count": 42,
    "attendance_rate": 85.5,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-15T00:00:00.000Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "User not found",
  "code": "NOT_FOUND"
}
```

---

## Get User by Card ID

Get a user by their RFID card ID.

**Endpoint:** `GET /api/users/card/:card_id`

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `card_id` | string | RFID card identifier |

**Example Request:**
```bash
curl -X GET "http://localhost:3001/api/users/card/ABC12345" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response:** Same as Get User by ID

---

## Get Student by Student ID

Get a student by their student ID number.

**Endpoint:** `GET /api/users/student/:student_id`

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `student_id` | string | Student ID number |

**Example Request:**
```bash
curl -X GET "http://localhost:3001/api/users/student/123456789" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "role": "student",
    "card_id": "ABC12345",
    "name": "John Doe",
    "student_id": "123456789",
    "course": "Computer Science",
    "year_level": "3",
    "active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-15T00:00:00.000Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Student not found",
  "code": "NOT_FOUND"
}
```

---

## Get Faculty by Faculty ID

Get a faculty member by their faculty ID.

**Endpoint:** `GET /api/users/faculty/:faculty_id`

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `faculty_id` | string | Faculty ID |

**Example Request:**
```bash
curl -X GET "http://localhost:3001/api/users/faculty/FAC001" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "role": "faculty",
    "card_id": "DEF67890",
    "name": "Dr. Jane Smith",
    "faculty_id": "FAC001",
    "department": "Computer Science",
    "clearance": true,
    "active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-15T00:00:00.000Z"
  }
}
```

**Error Response (404 Not Found):**
```json
{
  "success": false,
  "message": "Faculty not found",
  "code": "NOT_FOUND"
}
```

---

## Create User

Create a new user (student or faculty).

**Endpoint:** `POST /api/users`

**Required Role:** Faculty or Admin

**Request Body:**

### For Students:
```json
{
  "role": "student",
  "card_id": "ABC12345",
  "name": "John Doe",
  "password": "securepassword123",
  "email": "john.doe@example.com",
  "student_id": "123456789",
  "course": "Computer Science",
  "year_level": "3"
}
```

### For Faculty:
```json
{
  "role": "faculty",
  "card_id": "DEF67890",
  "name": "Dr. Jane Smith",
  "password": "securepassword123",
  "email": "jane.smith@example.com",
  "faculty_id": "FAC001",
  "department": "Computer Science"
}
```

**Required Fields:**
| Field | Type | Description |
|-------|------|-------------|
| `role` | string | User role (`student` or `faculty`) |
| `card_id` | string | Unique RFID card identifier |
| `name` | string | Full name |
| `password` | string | Password (min 6 characters, will be hashed) |

**Conditionally Required:**
| Field | Type | Required When | Description |
|-------|------|---------------|-------------|
| `department` | string | role = 'faculty' | Faculty department |

**Optional Fields:**
| Field | Type | Applies To | Description |
|-------|------|------------|-------------|
| `email` | string | Both | Email address (must be unique) |
| `student_id` | string | Student | Student ID (must be unique) |
| `course` | string | Student | Course/program |
| `year_level` | string | Student | Academic year level |
| `faculty_id` | string | Faculty | Faculty ID (must be unique) |

**Example Request:**
```bash
curl -X POST "http://localhost:3001/api/users" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "student",
    "card_id": "ABC12345",
    "name": "John Doe",
    "password": "securepassword123",
    "email": "john.doe@example.com",
    "student_id": "123456789",
    "course": "Computer Science",
    "year_level": "3"
  }'
```

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "role": "student",
    "card_id": "ABC12345",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "active": true,
    "student_id": "123456789",
    "course": "Computer Science",
    "year_level": "3",
    "access_count": 0,
    "attendance_rate": 0,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Responses:**

**400 Bad Request - Duplicate Card ID:**
```json
{
  "success": false,
  "message": "User with this card_id already exists",
  "code": "DUPLICATE_CARD_ID"
}
```

**400 Bad Request - Duplicate Email:**
```json
{
  "success": false,
  "message": "User with this email already exists",
  "code": "DUPLICATE_EMAIL"
}
```

**400 Bad Request - Duplicate Student ID:**
```json
{
  "success": false,
  "message": "Student with this student_id already exists",
  "code": "DUPLICATE_STUDENT_ID"
}
```

**400 Bad Request - Validation Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "name is required",
    "password must be at least 6 characters long"
  ],
  "code": "VALIDATION_ERROR"
}
```

---

## Update User

Update an existing user's information.

**Endpoint:** `PUT /api/users/:id`

**Required Role:** Faculty or Admin

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | MongoDB ObjectId of the user |

**Request Body (all fields optional):**

### For Students:
```json
{
  "name": "John Updated Doe",
  "email": "john.updated@example.com",
  "active": true,
  "password": "newsecurepassword123",
  "course": "Software Engineering",
  "year_level": "4"
}
```

### For Faculty:
```json
{
  "name": "Dr. Jane Updated Smith",
  "email": "jane.updated@example.com",
  "active": true,
  "password": "newsecurepassword123",
  "department": "Information Technology",
  "clearance": true
}
```

**Updatable Fields:**
| Field | Type | Applies To | Description |
|-------|------|------------|-------------|
| `name` | string | Both | Full name |
| `email` | string | Both | Email address |
| `active` | boolean | Both | Active status |
| `password` | string | Both | New password (will be hashed) |
| `course` | string | Student | Course/program |
| `year_level` | string | Student | Academic year level |
| `department` | string | Faculty | Department |
| `clearance` | boolean | Faculty | Clearance status |

**Example Request:**
```bash
curl -X PUT "http://localhost:3001/api/users/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Updated Doe",
    "course": "Software Engineering"
  }'
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User updated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "role": "student",
    "card_id": "ABC12345",
    "name": "John Updated Doe",
    "email": "john.doe@example.com",
    "active": true,
    "student_id": "123456789",
    "course": "Software Engineering",
    "year_level": "3",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-15T12:00:00.000Z"
  }
}
```

**Notes:**
- Cannot update `role`, `card_id`, `student_id`, or `faculty_id` via this endpoint
- Password will be automatically hashed if provided
- `updated_at` timestamp is automatically set

---

## Activate User

Activate a deactivated user account.

**Endpoint:** `PATCH /api/users/:id/activate`

**Required Role:** Faculty or Admin

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | MongoDB ObjectId of the user |

**Example Request:**
```bash
curl -X PATCH "http://localhost:3001/api/users/507f1f77bcf86cd799439011/activate" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User activated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "role": "student",
    "card_id": "ABC12345",
    "name": "John Doe",
    "active": true,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-15T12:00:00.000Z"
  }
}
```

---

## Deactivate User

Deactivate a user account without deleting it.

**Endpoint:** `PATCH /api/users/:id/deactivate`

**Required Role:** Faculty or Admin

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | MongoDB ObjectId of the user |

**Example Request:**
```bash
curl -X PATCH "http://localhost:3001/api/users/507f1f77bcf86cd799439011/deactivate" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User deactivated successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "role": "student",
    "card_id": "ABC12345",
    "name": "John Doe",
    "active": false,
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-15T12:00:00.000Z"
  }
}
```

**Note:** Deactivated users cannot log in but their data is preserved.

---

## Delete User

Permanently delete a user from the system.

**Endpoint:** `DELETE /api/users/:id`

**Required Role:** Admin only

**URL Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | string | MongoDB ObjectId of the user |

**Example Request:**
```bash
curl -X DELETE "http://localhost:3001/api/users/507f1f77bcf86cd799439011" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "User deleted successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "role": "student",
    "card_id": "ABC12345",
    "name": "John Doe",
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-15T12:00:00.000Z"
  }
}
```

**Warning:** This action is irreversible. Consider using deactivate instead.

---

## Common Error Responses

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Access token required",
  "code": "UNAUTHORIZED"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Insufficient permissions",
  "code": "FORBIDDEN"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "User not found",
  "code": "NOT_FOUND"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "code": "INTERNAL_ERROR"
}
```

---

## Notes

1. **Password Security**: All passwords are automatically hashed using bcrypt with 12 salt rounds before storage.

2. **Response Filtering**: Password fields are always excluded from API responses.

3. **Unique Constraints**: The system enforces uniqueness on:
   - `card_id` (all users)
   - `email` (if provided)
   - `student_id` (students only)
   - `faculty_id` (faculty only)

4. **Role-Based Validation**: Fields are validated based on the user's role. For example, `department` is required for faculty but not applicable to students.

5. **Pagination**: The list endpoint supports pagination to handle large datasets efficiently. Default limit is 50 items per page.

6. **Search Functionality**: The search parameter performs case-insensitive pattern matching across multiple fields for flexible querying.

7. **Soft Delete**: Use the deactivate endpoint instead of delete to preserve user data while preventing login access.
