import express from 'express';
import { User } from '../models/User';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody, createUserSchema, updateUserSchema } from '../middleware/validation';
import { handleError, sendSuccess, sendNotFound } from '../utils/errorHandler';

const router = express.Router();

// GET /api/users - Get all users with optional filtering (protected)
router.get('/', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const { role, active, search, page = '1', limit = '50' } = req.query;

    // Build query
    const query: any = {};

    // Filter by role
    if (role && (role === 'student' || role === 'faculty')) {
      query.role = role;
    }

    // Filter by active status
    if (active !== undefined) {
      query.active = active === 'true';
    }

    // Search by name, student_id, faculty_id, or email
    if (search && typeof search === 'string') {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { student_id: { $regex: search, $options: 'i' } },
        { faculty_id: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { card_id: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    // Get total count for pagination
    const totalCount = await User.countDocuments(query);

    // Fetch users (exclude password from results)
    const users = await User.find(query)
      .select('-password')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      data: users,
      count: users.length,
      pagination: {
        total: totalCount,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(totalCount / limitNum)
      }
    });
  } catch (error) {
    return handleError(res, error, 'Get users');
  }
});

// GET /api/users/:id - Get user by ID (protected)
router.get('/:id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return sendNotFound(res, 'User');
    }

    return sendSuccess(res, user);
  } catch (error) {
    return handleError(res, error, 'Get user');
  }
});

// GET /api/users/card/:card_id - Get user by card_id (protected)
router.get('/card/:card_id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const user = await User.findOne({ card_id: req.params.card_id }).select('-password');

    if (!user) {
      return sendNotFound(res, 'User');
    }

    return sendSuccess(res, user);
  } catch (error) {
    return handleError(res, error, 'Get user by card_id');
  }
});

// GET /api/users/student/:student_id - Get student by student_id (protected)
router.get('/student/:student_id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const user = await User.findOne({
      student_id: req.params.student_id,
      role: 'student'
    }).select('-password');

    if (!user) {
      return sendNotFound(res, 'Student');
    }

    return sendSuccess(res, user);
  } catch (error) {
    return handleError(res, error, 'Get student by student_id');
  }
});

// GET /api/users/faculty/:faculty_id - Get faculty by faculty_id (protected)
router.get('/faculty/:faculty_id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const user = await User.findOne({
      faculty_id: req.params.faculty_id,
      role: 'faculty'
    }).select('-password');

    if (!user) {
      return sendNotFound(res, 'Faculty');
    }

    return sendSuccess(res, user);
  } catch (error) {
    return handleError(res, error, 'Get faculty by faculty_id');
  }
});

// POST /api/users - Create new user (admin/faculty only)
router.post('/', authenticateToken, requireRole(['faculty', 'admin']), validateBody(createUserSchema), async (req: AuthRequest, res: express.Response) => {
  try {
    const { role, card_id, name, password, email, student_id, course, year_level, faculty_id, department } = req.body;

    // Check if card_id already exists
    const existingCardUser = await User.findOne({ card_id });
    if (existingCardUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this card_id already exists',
        code: 'DUPLICATE_CARD_ID'
      });
    }

    // Check if email already exists (if provided)
    if (email) {
      const existingEmailUser = await User.findOne({ email });
      if (existingEmailUser) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists',
          code: 'DUPLICATE_EMAIL'
        });
      }
    }

    // Check if student_id already exists (if provided and role is student)
    if (role === 'student' && student_id) {
      const existingStudent = await User.findOne({ student_id });
      if (existingStudent) {
        return res.status(400).json({
          success: false,
          message: 'Student with this student_id already exists',
          code: 'DUPLICATE_STUDENT_ID'
        });
      }
    }

    // Check if faculty_id already exists (if provided and role is faculty or admin)
    if ((role === 'faculty' || role === 'admin') && faculty_id) {
      const existingFaculty = await User.findOne({ faculty_id });
      if (existingFaculty) {
        return res.status(400).json({
          success: false,
          message: 'User with this faculty_id already exists',
          code: 'DUPLICATE_FACULTY_ID'
        });
      }
    }

    // Validate required fields based on role
    if ((role === 'faculty' || role === 'admin') && !department) {
      return res.status(400).json({
        success: false,
        message: 'department is required for faculty and admin users',
        code: 'VALIDATION_ERROR'
      });
    }

    // Create user object
    const userData: any = {
      role,
      card_id,
      name,
      password,
      active: true
    };

    // Add optional fields
    if (email) userData.email = email;

    // Add role-specific fields
    if (role === 'student') {
      if (student_id) userData.student_id = student_id;
      if (course) userData.course = course;
      if (year_level) userData.year_level = year_level;
    } else if (role === 'faculty' || role === 'admin') {  // Allow admin users to have faculty_id
      userData.department = department;
      if (faculty_id) userData.faculty_id = faculty_id;
    }

    const user = new User(userData);
    await user.save();

    // Return user without password
    const userResponse = user.toObject();
    delete userResponse.password;

    return sendSuccess(res, userResponse, 'User created successfully', 201);
  } catch (error: any) {
    return handleError(res, error, 'Create user');
  }
});

// PUT /api/users/:id - Update user (admin/faculty only)
router.put('/:id', authenticateToken, requireRole(['faculty', 'admin']), validateBody(updateUserSchema), async (req: AuthRequest, res: express.Response) => {
  try {
    const { name, email, active, password, course, year_level, department, clearance } = req.body;

    // Find the user first to check role
    const existingUser = await User.findById(req.params.id);
    if (!existingUser) {
      return sendNotFound(res, 'User');
    }

    // Check if email is being updated and if it already exists
    if (email && email !== existingUser.email) {
      const emailExists = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: 'User with this email already exists',
          code: 'DUPLICATE_EMAIL'
        });
      }
    }

    // Build update object
    const updateData: any = {
      updated_at: new Date()
    };

    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (active !== undefined) updateData.active = active;
    if (password !== undefined) updateData.password = password;

    // Update role-specific fields
    if (existingUser.role === 'student') {
      if (course !== undefined) updateData.course = course;
      if (year_level !== undefined) updateData.year_level = year_level;
    } else if (existingUser.role === 'faculty') {
      if (department !== undefined) updateData.department = department;
      if (clearance !== undefined) updateData.clearance = clearance;
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return sendNotFound(res, 'User');
    }

    return sendSuccess(res, user, 'User updated successfully');
  } catch (error) {
    return handleError(res, error, 'Update user');
  }
});

// PATCH /api/users/:id/activate - Activate user (admin/faculty only)
router.patch('/:id/activate', authenticateToken, requireRole(['faculty', 'admin']), async (req: AuthRequest, res: express.Response) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { active: true, updated_at: new Date() },
      { new: true }
    ).select('-password');

    if (!user) {
      return sendNotFound(res, 'User');
    }

    return sendSuccess(res, user, 'User activated successfully');
  } catch (error) {
    return handleError(res, error, 'Activate user');
  }
});

// PATCH /api/users/:id/deactivate - Deactivate user (admin/faculty only)
router.patch('/:id/deactivate', authenticateToken, requireRole(['faculty', 'admin']), async (req: AuthRequest, res: express.Response) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { active: false, updated_at: new Date() },
      { new: true }
    ).select('-password');

    if (!user) {
      return sendNotFound(res, 'User');
    }

    return sendSuccess(res, user, 'User deactivated successfully');
  } catch (error) {
    return handleError(res, error, 'Deactivate user');
  }
});

// DELETE /api/users/:id - Delete user (admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req: AuthRequest, res: express.Response) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id).select('-password');

    if (!user) {
      return sendNotFound(res, 'User');
    }

    return sendSuccess(res, user, 'User deleted successfully');
  } catch (error) {
    return handleError(res, error, 'Delete user');
  }
});

export default router;
