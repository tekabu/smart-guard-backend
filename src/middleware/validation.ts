import { Request, Response, NextFunction } from 'express';

// Generic validation function
export const validateBody = (schema: Record<string, any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const errors: string[] = [];

    for (const [field, rules] of Object.entries(schema)) {
      const value = req.body[field];

      // Required field validation
      if (rules.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field} is required`);
        continue;
      }

      // Skip further validation if field is not required and not provided
      if (!rules.required && (value === undefined || value === null || value === '')) {
        continue;
      }

      // Type validation
      if (rules.type && typeof value !== rules.type) {
        errors.push(`${field} must be of type ${rules.type}`);
      }

      // String length validation
      if (rules.minLength && value.length < rules.minLength) {
        errors.push(`${field} must be at least ${rules.minLength} characters long`);
      }

      if (rules.maxLength && value.length > rules.maxLength) {
        errors.push(`${field} must be at most ${rules.maxLength} characters long`);
      }

      // Number range validation
      if (rules.min !== undefined && value < rules.min) {
        errors.push(`${field} must be at least ${rules.min}`);
      }

      if (rules.max !== undefined && value > rules.max) {
        errors.push(`${field} must be at most ${rules.max}`);
      }

      // Pattern validation
      if (rules.pattern && !rules.pattern.test(value)) {
        errors.push(`${field} has invalid format`);
      }

      // Custom validation
      if (rules.validate && !rules.validate(value)) {
        errors.push(rules.message || `${field} is invalid`);
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    next();
  };
};

// Validation schemas
export const loginSchema = {
  login_id: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  password: {
    required: true,
    type: 'string',
    minLength: 6,
    maxLength: 100
  }
};

export const deviceSchema = {
  device_id: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 50
  },
  name: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  door_open_time_secs: {
    required: false,
    type: 'number',
    min: 1,
    max: 60
  }
};

export const deviceUpdateSchema = {
  name: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  door_open_time_secs: {
    required: false,
    type: 'number',
    min: 1,
    max: 60
  }
};

export const roomSchema = {
  room_number: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 20
  },
  device_id: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 50
  }
};

export const roomUpdateSchema = {
  room_number: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 20
  },
  device_id: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 50
  }
};

// User validation schemas
export const createUserSchema = {
  role: {
    required: true,
    type: 'string',
    validate: (value: string) => ['student', 'faculty', 'admin'].includes(value),
    message: 'role must be either student, faculty, or admin'
  },
  card_id: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 50
  },
  name: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  password: {
    required: true,
    type: 'string',
    minLength: 6,
    maxLength: 100
  },
  email: {
    required: false,
    type: 'string',
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'email must be a valid email address'
  },
  // Student fields
  student_id: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 50
  },
  course: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  year_level: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 20
  },
  // Faculty fields
  faculty_id: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 50
  },
  department: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 100
  }
};

export const updateUserSchema = {
  name: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  email: {
    required: false,
    type: 'string',
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'email must be a valid email address'
  },
  active: {
    required: false,
    type: 'boolean'
  },
  password: {
    required: false,
    type: 'string',
    minLength: 6,
    maxLength: 100
  },
  // Student fields
  course: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  year_level: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 20
  },
  // Faculty fields
  department: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  clearance: {
    required: false,
    type: 'boolean'
  }
};

export const createSubjectSchema = {
  subject: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 100,
  },
};

export const updateSubjectSchema = {
  subject: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 100,
  },
};

export const createScheduleSchema = {
  subject_id: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 50,
  },
  faculty_id: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 50,
  },
  room_id: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 50,
  },
  day: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 10,
    validate: (value: string) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].includes(value),
    message: 'day must be one of: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday, Mon, Tue, Wed, Thu, Fri, Sat, Sun'
  },
  start_time: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 10,
  },
  end_time: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 10,
  },
};

export const updateScheduleSchema = {
  subject_id: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 50,
  },
  faculty_id: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 50,
  },
  room_id: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 50,
  },
  day: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 10,
    validate: (value: string) => ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].includes(value),
    message: 'day must be one of: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday, Mon, Tue, Wed, Thu, Fri, Sat, Sun'
  },
  start_time: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 10,
  },
  end_time: {
    required: false,
    type: 'string',
    minLength: 1,
    maxLength: 10,
  },
};
