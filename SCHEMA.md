# SmartGuard Database Schema Documentation

## User Schema

### Required Fields
- **`role`** (String): User's role - either 'student' or 'faculty'
  - Enum: ['student', 'faculty']
  - Indexed: Yes
- **`card_id`** (String): Unique card identifier
  - Unique: Yes
  - Indexed: Yes
- **`name`** (String): Full name of the user
  - Trimmed: Yes
- **`active`** (Boolean): Whether the user account is active
  - Default: true
  - Indexed: Yes
- **`created_at`** (Date): Timestamp of account creation
  - Default: Date.now
- **`updated_at`** (Date): Timestamp of last update
  - Default: Date.now

### Conditionally Required Fields
- **`password`** (String): User's password (hashed)
  - Required: Only when role is 'student' or 'faculty'

### Student-Only Optional Fields
- **`student_id`** (String): student identifier
  - Unique: Yes (sparse index)
- **`course`** (String): Student's course of study
  - Trimmed: Yes
- **`year_level`** (String): Academic year level
  - Trimmed: Yes
- **`access_count`** (Number): Number of access attempts
  - Default: 0
- **`attendance_rate`** (Number): Attendance percentage
  - Default: 0
  - Min: 0, Max: 100

### Faculty-Only Optional Fields
- **`faculty_id`** (String): Faculty identifier
  - Unique: Yes (sparse index)
  - Indexed: Yes
- **`department`** (String): Faculty's department
  - Required: Only when role is 'faculty'
  - Trimmed: Yes
- **`clearance`** (Boolean): Whether faculty has clearance
  - Default: false

### Shared Optional Fields
- **`email`** (String): User's email address
  - Unique: Yes (sparse index)
  - Lowercase: Yes
  - Trimmed: Yes
- **`last_access`** (Date): Timestamp of last access
- **`fingerprints`** (Map): Fingerprint data
  - Type: Map with Boolean values
  - Default: new Map()
  - Validator: Validates key format (alphanumeric with underscores) and value type (boolean)

### Indexes
- **`role`** (single field, ascending)
- **`card_id`** (single field, ascending, unique)
- **`active`** (single field, ascending)
- **`student_id`** (sparse, single field, ascending, unique)
- **`faculty_id`** (sparse, single field, ascending, unique)
- **`email`** (sparse, single field, ascending, unique)
- **`updated_at`** (single field, ascending)

---

## Device Schema

### Required Fields
- **`device_id`** (String): Unique identifier for the device
  - Unique: Yes
  - Trimmed: Yes
  - Indexed: Yes
- **`name`** (String): Device name/label
  - Trimmed: Yes
- **`last_seen_at`** (Date): Last communication timestamp
  - Default: Date.now
- **`created_at`** (Date): Device creation timestamp
  - Default: Date.now
- **`updated_at`** (Date): Last update timestamp
  - Default: Date.now

### Optional Fields
- **`door_open_time_secs`** (Number): Duration door remains open (in seconds)
  - Min: 1
  - Max: 300

### Indexes
- **`device_id`** (single field, ascending, unique)
- **`updated_at`** (single field, ascending)

---

## Room Schema

### Required Fields
- **`room_number`** (String): Room identifier
  - Unique: Yes
  - Trimmed: Yes
  - Indexed: Yes
- **`device_id`** (String): Associated device identifier
  - Indexed: Yes
- **`created_at`** (Date): Room creation timestamp
  - Default: Date.now
- **`updated_at`** (Date): Last update timestamp
  - Default: Date.now

### Optional Fields
- **`last_opened_at`** (Date): Timestamp of last door opening

### Indexes
- **`room_number`** (single field, ascending, unique)
- **`device_id`** (single field, ascending)
- **`updated_at`** (single field, ascending)

---

## Schema Validation Notes

### Password Requirements
- Passwords for both students and faculty are required based on role
- Passwords are automatically hashed using bcrypt with 12 rounds
- Password comparison is done using bcrypt's compare function

### Unique Constraints
- Each user must have a unique `card_id`
- Students can have unique `student_id` (optional)
- Faculty can have unique `faculty_id` (optional)
- Users can have unique `email` (optional)
- Each device must have a unique `device_id`
- Each room must have a unique `room_number`

### Indexed Fields for Performance
- Frequently queried fields have indexes applied
- Sparse indexes used where appropriate for optional fields
- Unique indexes prevent duplicate entries