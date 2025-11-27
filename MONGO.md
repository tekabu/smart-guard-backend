# MONGO.md

## Final MongoDB Database Structure for SmartGuard

This document defines the complete MongoDB database schema, collection relationships, and query patterns for the SmartGuard IoT access control system.

---

## Table of Contents

1. [Database Overview](#database-overview)
2. [Collection Schemas](#collection-schemas)
3. [Relationships & References](#relationships--references)
4. [Indexing Strategy](#indexing-strategy)
5. [Query Patterns](#query-patterns)
6. [Mongoose Models](#mongoose-models)
7. [Data Validation Rules](#data-validation-rules)

---

## Database Overview

### Database Name: `smartguard`

### Total Collections: 7

| Collection | Purpose | Document Count (Est.) | Relationships |
|-----------|---------|----------------------|---------------|
| `users` | Students and faculty | 500-1000 | → subjects, sessions |
| `devices` | Door controllers/hardware | 5-10 | → access_logs, rooms |
| `rooms` | Physical rooms with devices | 50-100 | → devices |
| `sessions` | Class sessions with attendance | 1000s | → users, subjects |
| `access_logs` | Access attempts history | 10,000s+ | → users, devices |
| `subjects` | Course/subject definitions | 50-200 | None |
| `schedules` | Faculty schedules | 100s | → users (faculty), rooms |
| `audit_logs` | Admin action history | 1000s | → users (admin) |

### Storage Estimates
- **Total Documents**: ~15,000-50,000
- **Storage Size**: ~500 MB - 2 GB
- **Index Size**: ~100 MB

---

## Collection Schemas

### 1. `users` Collection

**Purpose**: Central user registry for students and faculty

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `role` | String | Yes | `"student"` or `"faculty"` |
| `card_id` | String | Yes | RFID UID (unique identifier) |
| `name` | String | Yes | Full name |
| `email` | String | No | Email address |
| `active` | Boolean | Yes | Account active status |
| `created_at` | Date | Yes | Account creation timestamp |
| `last_access` | Date | No | Last door access timestamp |
| **Student Fields** ||||
| `student_id` | String | Conditional | Student ID number (required if role=student) |
| `course` | String | Conditional | Course/program (required if role=student) |
| `year_level` | String | No | Year level |
| `fingerprints` | Object | No | Enrolled fingerprints {id: true} |
| `access_count` | Number | No | Total access count |
| `attendance_rate` | Number | No | Attendance percentage (0-100) |
| `enrolled_subjects` | Array[ObjectId] | No | References to subjects collection |
| **Faculty Fields** ||||
| `password_hash` | String | Conditional | Bcrypt hash (required if role=faculty) |
| `department` | String | Conditional | Department name (required if role=faculty) |
| `faculty_id` | String | Yes | Faculty identifier (RFID or custom ID) |
| `clearance` | Boolean | No | Clearance status |
| `updated_at` | Date | Yes | Last update timestamp |

**Relationships:**
- **→ subjects**: `enrolled_subjects[]` references `subjects._id`
- **← sessions**: Sessions reference `users.card_id` (faculty_id field)
- **← access_logs**: Access logs reference `users.card_id` (user_id field)

**Indexes:**
```javascript
db.users.createIndex({ card_id: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ student_id: 1 }, { unique: true, sparse: true });
db.users.createIndex({ faculty_id: 1 }, { unique: true, sparse: true });
db.users.createIndex({ email: 1 }, { unique: true, sparse: true });
db.users.createIndex({ active: 1 });
db.users.createIndex({ enrolled_subjects: 1 });
```

---

### 2. `devices` Collection

**Purpose**: Hardware door controllers and sensors

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `device_id` | String | Yes | Unique device identifier |
| `name` | String | Yes | Human-readable device name |
| `last_seen_at` | Date | Yes | Last heartbeat timestamp |
| `door_open_time_secs` | Number | No | Door auto-close duration (seconds) |
| `created_at` | Date | Yes | Document creation timestamp |
| `updated_at` | Date | Yes | Last update timestamp |

**Relationships:**
- **← access_logs**: Access logs reference `devices.device_id`
- **← rooms**: Rooms reference `devices.device_id`

**Indexes:**
```javascript
db.devices.createIndex({ device_id: 1 }, { unique: true });
```

---

### 3. `rooms` Collection

**Purpose**: Physical rooms with assigned devices

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `room_number` | String | Yes | Room identifier/number |
| `device_id` | String | Yes | Associated device identifier |
| `last_opened_at` | Date | No | Last time room door was opened |
| `created_at` | Date | Yes | Document creation timestamp |
| `updated_at` | Date | Yes | Last update timestamp |

**Relationships:**
- **→ devices**: `device_id` references `devices.device_id`
- **← schedules**: Schedules reference `rooms._id`

**Indexes:**
```javascript
db.rooms.createIndex({ room_number: 1 }, { unique: true });
db.rooms.createIndex({ device_id: 1 });
```

---

### 4. `sessions` Collection

**Purpose**: Class sessions with embedded attendance records

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `session_id` | String | Yes | Custom session identifier (for hardware) |
| `faculty_id` | String | Yes | Faculty RFID UID or faculty identifier |
| `faculty_name` | String | Yes | Faculty name (denormalized) |
| `subject_id` | ObjectId | Yes | Reference to subjects collection |
| `subject_code` | String | Yes | Subject code (denormalized) |
| `subject_name` | String | Yes | Subject name (denormalized) |
| `room` | String | Yes | Room location |
| `status` | String | Yes | `"Active"` or `"Ended"` |
| `started` | Date | Yes | Session start timestamp |
| `ended` | Date | No | Session end timestamp (null if active) |
| `otp` | String | No | 6-digit OTP for manual attendance |
| `otp_expiry` | Date | No | OTP expiration timestamp |
| `attendance` | Array[Object] | No | Embedded attendance records |
| `attendance[].card_id` | String | Yes | Student RFID UID |
| `attendance[].student_id` | String | Yes | Student ID number |
| `attendance[].student_name` | String | Yes | Student name |
| `attendance[].method` | String | Yes | `"RFID"`, `"Fingerprint"`, or `"OTP"` |
| `attendance[].time_in` | Number | Yes | Milliseconds since session start |
| `attendance[].absolute_time` | Date | Yes | Absolute timestamp |
| `attendance[].status` | String | Yes | `"present"` or `"late"` |
| `faculty_entries` | Array[Object] | No | Faculty entry logs during session |
| `faculty_entries[].card_id` | String | Yes | Faculty RFID UID |
| `faculty_entries[].timestamp` | Date | Yes | Entry timestamp |
| `faculty_entries[].door` | String | Yes | Door location |
| `attendance_count` | Number | Yes | Count of attendance records |
| `created_at` | Date | Yes | Document creation timestamp |
| `updated_at` | Date | Yes | Last update timestamp |

**Relationships:**
- **→ users**: `faculty_id` matches `users.card_id` or `users.faculty_id`
- **→ subjects**: `subject_id` references `subjects._id`
- **→ users**: `attendance[].card_id` matches `users.card_id`

**Indexes:**
```javascript
db.sessions.createIndex({ session_id: 1 }, { unique: true });
db.sessions.createIndex({ status: 1 });
db.sessions.createIndex({ faculty_id: 1 });
db.sessions.createIndex({ started: -1 });
db.sessions.createIndex({ status: 1, started: -1 });
db.sessions.createIndex({ "attendance.card_id": 1 });
db.sessions.createIndex({ subject_id: 1 });
```

**Design Decision: Embedded Attendance**
- ✅ **Pros**: Atomic updates, fast reads, natural document structure
- ❌ **Cons**: Document size limit (16MB)
- **Rationale**: Sessions typically have 50-100 students (~50KB-100KB per session)

---

### 5. `access_logs` Collection

**Purpose**: Complete history of all access attempts (granted/denied)

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `user_id` | ObjectId | No | Reference to users collection (null for unknown users) |
| `room_id` | ObjectId | Yes | Reference to rooms collection |
| `device_id` | String | Yes | Device identifier |
| `access_type` | String | Yes | `"RFID"` or `"Fingerprint"` |
| `session_id` | ObjectId | No | Reference to sessions collection (if attendance-related) |
| `created_at` | Date | Yes | Document creation timestamp |
| `updated_at` | Date | Yes | Last update timestamp |

**Relationships:**
- **→ users**: `user_id` references `users._id` (nullable)
- **→ rooms**: `room_id` references `rooms._id`
- **→ devices**: `device_id` matches `devices.device_id`
- **→ sessions**: `session_id` references `sessions._id` (optional)

**Indexes:**
```javascript
db.access_logs.createIndex({ created_at: -1 });
db.access_logs.createIndex({ user_id: 1 });
db.access_logs.createIndex({ room_id: 1 });
db.access_logs.createIndex({ device_id: 1 });
db.access_logs.createIndex({ session_id: 1 });
db.access_logs.createIndex({ access_type: 1 });
db.access_logs.createIndex({ created_at: 1 }, { expireAfterSeconds: 31536000 }); // 1 year TTL
```

**Data Retention:**
- TTL index: Auto-delete logs older than 1 year (configurable)

---

### 6. `subjects` Collection

**Purpose**: Course/subject definitions

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `code` | String | Yes | Unique subject code |
| `name` | String | Yes | Subject name |
| `active` | Boolean | Yes | Subject active status |
| `created_at` | Date | Yes | Document creation timestamp |
| `updated_at` | Date | Yes | Last update timestamp |

**Relationships:**
- **← sessions**: Sessions reference `subjects._id`
- **← users**: Students reference via `users.enrolled_subjects[]`

**Indexes:**
```javascript
db.subjects.createIndex({ code: 1 }, { unique: true });
db.subjects.createIndex({ active: 1 });
```

---

### 7. `schedules` Collection

**Purpose**: Faculty class schedules

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `faculty_id` | String | Yes | Faculty RFID UID or faculty identifier |
| `day_of_week` | String | Yes | Day of week |
| `start_time` | String | Yes | Start time (HH:MM format) |
| `end_time` | String | Yes | End time (HH:MM format) |
| `room_id` | ObjectId | Yes | Reference to rooms collection |
| `subject_id` | ObjectId | Yes | Reference to subjects collection |
| `active` | Boolean | Yes | Schedule active status |
| `created_at` | Date | Yes | Document creation timestamp |
| `updated_at` | Date | Yes | Last update timestamp |

**Day of Week Values:**
- `"Monday"`, `"Tuesday"`, `"Wednesday"`, `"Thursday"`, `"Friday"`, `"Saturday"`, `"Sunday"`

**Relationships:**
- **→ users**: `faculty_id` matches `users.card_id` or `users.faculty_id`
- **→ rooms**: `room_id` references `rooms._id`
- **→ subjects**: `subject_id` references `subjects._id`

**Indexes:**
```javascript
db.schedules.createIndex({ faculty_id: 1 });
db.schedules.createIndex({ day_of_week: 1 });
db.schedules.createIndex({ faculty_id: 1, day_of_week: 1 });
db.schedules.createIndex({ room_id: 1 });
db.schedules.createIndex({ subject_id: 1 });
db.schedules.createIndex({ active: 1 });
```

---

### 8. `audit_logs` Collection

**Purpose**: Complete audit trail of admin actions and system events

**Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `_id` | ObjectId | Auto | Primary key |
| `user_id` | ObjectId | Yes | Reference to users collection (admin) |
| `description` | String | Yes | Human-readable description of action |
| `created_at` | Date | Yes | Document creation timestamp |
| `updated_at` | Date | Yes | Last update timestamp |

**Relationships:**
- **→ users**: `user_id` references `users._id`

**Indexes:**
```javascript
db.audit_logs.createIndex({ user_id: 1 });
db.audit_logs.createIndex({ created_at: -1 });
```

---

## Relationships & References

### Relationship Types

#### 1. **One-to-Many (Referenced)**
Foreign key stored as ObjectId or string

```
rooms → devices (via device_id)
sessions → users (faculty via faculty_id)
sessions → subjects (via subject_id)
schedules → users (faculty via faculty_id)
schedules → rooms (via room_id)
schedules → subjects (via subject_id)
access_logs → users (via user_id)
access_logs → rooms (via room_id)
access_logs → devices (via device_id)
access_logs → sessions (via session_id)
audit_logs → users (via user_id)
```

#### 2. **Many-to-Many (Array References)**
Array of ObjectIds stored in documents

```
users.enrolled_subjects[] ↔ subjects._id
sessions.attendance[].card_id ↔ users.card_id
```

#### 3. **Embedded Documents**
Subdocuments within parent document

```
sessions.attendance[] (embedded attendance records)
sessions.faculty_entries[] (embedded entry logs)
users.fingerprints{} (embedded fingerprint data)
```

### Complete Relationship Diagram

```
users (students) ────> users.enrolled_subjects[] ────> subjects._id

users (faculty) ──────> sessions.faculty_id
                 └────> schedules.faculty_id

users._id ────────────> access_logs.user_id
                  └───> audit_logs.user_id

subjects ─────────────> sessions.subject_id
                 └────> schedules.subject_id

sessions.attendance[] -> users.card_id (embedded array)
sessions._id ─────────> access_logs.session_id

devices ──────────────> access_logs.device_id
                 └────> rooms.device_id

rooms._id ────────────> schedules.room_id
                  └───> access_logs.room_id

users.card_id ────────> sessions.attendance[].card_id
```

### Denormalization Strategy

**Denormalized Fields:**
1. **Names**: Store `user_name`, `faculty_name`, `student_name` alongside IDs
2. **RFID UIDs**: Store `card_id` and `faculty_id` for hardware queries
3. **Codes**: Store `subject_code`, `subject_name` alongside `subject_id`
4. **Counts**: Store `attendance_count` to avoid counting array length

**Trade-off:**
- ✅ Faster reads (no joins)
- ❌ Must update multiple places when data changes
- ❌ Risk of stale data

---

## Indexing Strategy

### Index Types

#### 1. **Single Field Indexes**
Fast equality queries, uniqueness enforcement

#### 2. **Compound Indexes**
Optimize multi-field queries, sort operations

#### 3. **TTL Indexes**
Automatic document expiration

#### 4. **Sparse Indexes**
Uniqueness only for documents with the field

#### 5. **Array Indexes**
Query within embedded arrays

### Complete Index List

```javascript
// === users ===
db.users.createIndex({ card_id: 1 }, { unique: true });
db.users.createIndex({ role: 1 });
db.users.createIndex({ student_id: 1 }, { unique: true, sparse: true });
db.users.createIndex({ faculty_id: 1 }, { unique: true, sparse: true });
db.users.createIndex({ email: 1 }, { unique: true, sparse: true });
db.users.createIndex({ active: 1 });
db.users.createIndex({ enrolled_subjects: 1 });

// === devices ===
db.devices.createIndex({ device_id: 1 }, { unique: true });

// === rooms ===
db.rooms.createIndex({ room_number: 1 }, { unique: true });
db.rooms.createIndex({ device_id: 1 });

// === sessions ===
db.sessions.createIndex({ session_id: 1 }, { unique: true });
db.sessions.createIndex({ status: 1 });
db.sessions.createIndex({ faculty_id: 1 });
db.sessions.createIndex({ started: -1 });
db.sessions.createIndex({ status: 1, started: -1 });
db.sessions.createIndex({ "attendance.card_id": 1 });
db.sessions.createIndex({ subject_id: 1 });

// === access_logs ===
db.access_logs.createIndex({ created_at: -1 });
db.access_logs.createIndex({ user_id: 1 });
db.access_logs.createIndex({ room_id: 1 });
db.access_logs.createIndex({ device_id: 1 });
db.access_logs.createIndex({ session_id: 1 });
db.access_logs.createIndex({ access_type: 1 });
db.access_logs.createIndex({ created_at: 1 }, { expireAfterSeconds: 31536000 });

// === subjects ===
db.subjects.createIndex({ code: 1 }, { unique: true });
db.subjects.createIndex({ active: 1 });

// === schedules ===
db.schedules.createIndex({ faculty_id: 1 });
db.schedules.createIndex({ day_of_week: 1 });
db.schedules.createIndex({ faculty_id: 1, day_of_week: 1 });
db.schedules.createIndex({ room_id: 1 });
db.schedules.createIndex({ subject_id: 1 });
db.schedules.createIndex({ active: 1 });

// === audit_logs ===
db.audit_logs.createIndex({ user_id: 1 });
db.audit_logs.createIndex({ created_at: -1 });
```

### Index Size Estimation
- **Total Indexes**: ~30 indexes
- **Estimated Size**: ~80-150 MB for 50,000 documents
- **RAM Usage**: Indexes should fit entirely in RAM for optimal performance

---

## Query Patterns

### 1. Hardware: Verify RFID Card

```javascript
const user = await db.collection('users').findOne({ card_id: rfid });
if (!user) return { error: "User not found" };

const blocked = await db.collection('blocked_users').findOne({
  user_id: rfid,
  blocked: true,
  $or: [
    { expires_at: null },
    { expires_at: { $gt: new Date() } }
  ]
});

if (blocked) return { error: "User blocked" };
return { allowed: true, name: user.name, role: user.role };
```

**Indexes Used**: `users.card_id`, `blocked_users.user_id`

---

### 2. Mark Session Attendance

```javascript
await db.collection('sessions').updateOne(
  { session_id: sessionId, status: "Active" },
  {
    $push: { attendance: {
      card_id: cardId,
      student_id: studentId,
      student_name: studentName,
      method: "RFID",
      time_in: Date.now() - sessionStartTime,
      absolute_time: new Date(),
      status: "present"
    }},
    $inc: { attendance_count: 1 },
    $set: { updated_at: new Date() }
  }
);
```

**Indexes Used**: `sessions.session_id`, `sessions.status`

---

### 3. Get Active Sessions

```javascript
const activeSessions = await db.collection('sessions')
  .find({ status: "Active" })
  .sort({ started: -1 })
  .toArray();
```

**Indexes Used**: `sessions.status`, `sessions.started`

---

### 4. Get Student Attendance History

```javascript
const attendanceHistory = await db.collection('sessions').aggregate([
  { $match: { "attendance.card_id": cardId } },
  { $unwind: "$attendance" },
  { $match: { "attendance.card_id": cardId } },
  {
    $project: {
      session_id: 1,
      subject_name: 1,
      started: 1,
      attendance: 1
    }
  },
  { $sort: { started: -1 } }
]).toArray();
```

**Indexes Used**: `sessions.attendance.card_id`

---

### 5. Get Recent Access Logs

```javascript
const recentLogs = await db.collection('access_logs')
  .find({})
  .sort({ timestamp: -1 })
  .limit(50)
  .toArray();
```

**Indexes Used**: `access_logs.timestamp`

---

### 6. Get Faculty Schedule for Today

```javascript
const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });

const schedule = await db.collection('schedules')
  .find({
    faculty_id: facultyId,
    day_of_week: today,
    active: true
  })
  .sort({ start_time: 1 })
  .toArray();
```

**Indexes Used**: `schedules.faculty_id`, `schedules.day_of_week`

---

### 7. Get Room by Number

```javascript
const room = await db.collection('rooms')
  .findOne({ room_number: roomNumber });

if (room) {
  const device = await db.collection('devices')
    .findOne({ device_id: room.device_id });

  return { room, device };
}
```

**Indexes Used**: `rooms.room_number`, `devices.device_id`

---

## Mongoose Models

### User Model

```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  role: 'student' | 'faculty';
  card_id: string;
  name: string;
  email?: string;
  active: boolean;
  created_at: Date;
  last_access?: Date;

  // Student fields
  student_id?: string;
  course?: string;
  year_level?: string;
  fingerprints?: Record<string, boolean>;
  access_count?: number;
  attendance_rate?: number;
  enrolled_subjects?: mongoose.Types.ObjectId[];

  // Faculty fields
  password_hash?: string;
  department?: string;
  faculty_id?: string;
  clearance?: boolean;
}

const UserSchema: Schema = new Schema({
  role: { type: String, required: true, enum: ['student', 'faculty'] },
  card_id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  email: { type: String, sparse: true, unique: true },
  active: { type: Boolean, required: true, default: true },
  created_at: { type: Date, required: true, default: Date.now },
  last_access: { type: Date },

  student_id: { type: String, sparse: true, unique: true },
  course: { type: String },
  year_level: { type: String },
  fingerprints: { type: Schema.Types.Mixed },
  access_count: { type: Number, default: 0 },
  attendance_rate: { type: Number, default: 0 },
  enrolled_subjects: [{ type: Schema.Types.ObjectId, ref: 'Subject' }],

  password_hash: { type: String },
  department: { type: String },
  faculty_id: { type: String, sparse: true, unique: true },
  clearance: { type: Boolean }
});

UserSchema.index({ role: 1 });
UserSchema.index({ active: 1 });

export default mongoose.model<IUser>('User', UserSchema);
```

---

### Session Model

```typescript
import mongoose, { Schema, Document } from 'mongoose';

export interface ISession extends Document {
  session_id: string;
  faculty_id: string;
  faculty_name: string;
  subject_id: mongoose.Types.ObjectId;
  subject_code: string;
  subject_name: string;
  room: string;
  status: 'Active' | 'Ended';
  started: Date;
  ended?: Date;
  otp?: string;
  otp_expiry?: Date;
  attendance: Array<{
    card_id: string;
    student_id: string;
    student_name: string;
    method: 'RFID' | 'Fingerprint' | 'OTP';
    time_in: number;
    absolute_time: Date;
    status: 'present' | 'late';
  }>;
  faculty_entries: Array<{
    card_id: string;
    timestamp: Date;
    door: string;
  }>;
  attendance_count: number;
  created_at: Date;
  updated_at: Date;
}

const SessionSchema: Schema = new Schema({
  session_id: { type: String, required: true, unique: true, index: true },
  faculty_id: { type: String, required: true, index: true },
  faculty_name: { type: String, required: true },
  subject_id: { type: Schema.Types.ObjectId, ref: 'Subject', required: true, index: true },
  subject_code: { type: String, required: true },
  subject_name: { type: String, required: true },
  room: { type: String, required: true },
  status: { type: String, required: true, enum: ['Active', 'Ended'], index: true },
  started: { type: Date, required: true },
  ended: { type: Date },
  otp: { type: String },
  otp_expiry: { type: Date },
  attendance: [{
    card_id: String,
    student_id: String,
    student_name: String,
    method: { type: String, enum: ['RFID', 'Fingerprint', 'OTP'] },
    time_in: Number,
    absolute_time: Date,
    status: { type: String, enum: ['present', 'late'] }
  }],
  faculty_entries: [{
    card_id: String,
    timestamp: Date,
    door: String
  }],
  attendance_count: { type: Number, required: true, default: 0 },
  created_at: { type: Date, required: true, default: Date.now },
  updated_at: { type: Date, required: true, default: Date.now }
});

SessionSchema.index({ status: 1, started: -1 });
SessionSchema.index({ 'attendance.card_id': 1 });

SessionSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

export default mongoose.model<ISession>('Session', SessionSchema);
```

---

## Data Validation Rules

### Mongoose Schema Validation

```typescript
// User validation
{
  card_id: {
    type: String,
    required: true,
    unique: true,
    match: /^[A-F0-9]{8}$/,
    uppercase: true
  },
  email: {
    type: String,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    lowercase: true
  },
  student_id: {
    type: String,
    match: /^\d{9}$/
  }
}

// Session validation
{
  session_id: {
    type: String,
    required: true,
    match: /^SESSION_\d+$/
  },
  otp: {
    type: String,
    match: /^\d{6}$/
  }
}
```

### Application-Level Validation

```typescript
// Validate attendance time_in
if (attendanceRecord.time_in < 0) {
  throw new Error('Invalid time_in: cannot be negative');
}

// Validate OTP expiry
if (session.otp_expiry && session.otp_expiry < new Date()) {
  throw new Error('OTP expired');
}

// Validate session status
if (session.status === 'Ended' && !session.ended) {
  throw new Error('Ended session must have ended timestamp');
}
```

---

## Summary

### Key Design Principles

1. **Snake_case Naming**: All field names use snake_case convention
2. **Denormalization for Performance**: Store commonly accessed data alongside references
3. **Embedded Documents for 1-to-N**: Attendance embedded in sessions
4. **Referenced Documents for M-to-N**: Users and subjects use references
5. **Indexes for Common Queries**: 30+ indexes for fast queries
6. **TTL for Access Logs**: Auto-delete old access logs after 1 year
7. **Simplified Structure**: Removed singleton collections (enrollment, system_status) and security collections (emergency_unlocks, blocked_users, clearance)

### Performance Targets

- **Hardware Queries**: <10ms
- **Dashboard Queries**: <50ms
- **Reports**: <500ms
- **Real-time Updates**: <100ms
