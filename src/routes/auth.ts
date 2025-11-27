import express from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { authLimiter } from '../middleware/rateLimiter';
import { validateBody, loginSchema } from '../middleware/validation';
import { handleError, sendSuccess, sendUnauthorized, sendNotFound } from '../utils/errorHandler';

const router = express.Router();

interface LoginRequest {
  login_id: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    student_id?: string;
    faculty_id?: string;
    department?: string;
  };
  token?: string;
}

router.post('/login', authLimiter, validateBody(loginSchema), async (req: express.Request<{}, {}, LoginRequest>, res: express.Response<LoginResponse>) => {
  try {
    const { login_id, password } = req.body;

    let user = null;

    // First try to find by student_id
    user = await User.findOne({ student_id: login_id });

    if (user) {
      // Found student, verify password
      const isPasswordValid = await user.comparePassword(password);

      if (!isPasswordValid) {
        return sendUnauthorized(res, 'Invalid credentials');
      }
    } else {
      // Try to find by faculty_id
      user = await User.findOne({ faculty_id: login_id });

      if (user) {
        // Found faculty, verify password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
          return sendUnauthorized(res, 'Invalid credentials');
        }
      } else {
        // No user found with either student_id or faculty_id
        return sendUnauthorized(res, 'Invalid credentials');
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        email: user.email
      },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        student_id: user.student_id,
        faculty_id: user.faculty_id,
        department: user.department
      },
      token
    });

  } catch (error) {
    return handleError(res, error, 'Login');
  }
});

export default router;