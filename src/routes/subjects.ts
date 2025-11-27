import express from 'express';
import { Subject } from '../models/Subject';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody, createSubjectSchema, updateSubjectSchema } from '../middleware/validation';
import { handleError, sendSuccess, sendNotFound } from '../utils/errorHandler';

const router = express.Router();

// GET /api/subjects - Get all subjects (protected)
router.get('/', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const subjects = await Subject.find().sort({ subject: 1 });
    return sendSuccess(res, subjects);
  } catch (error) {
    return handleError(res, error, 'Get subjects');
  }
});

// GET /api/subjects/:id - Get subject by ID (protected)
router.get('/:id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const subject = await Subject.findById(req.params.id);

    if (!subject) {
      return sendNotFound(res, 'Subject');
    }

    return sendSuccess(res, subject);
  } catch (error) {
    return handleError(res, error, 'Get subject');
  }
});

// POST /api/subjects - Create new subject (admin/faculty only)
router.post(
  '/',
  authenticateToken,
  requireRole(['faculty', 'admin']),
  validateBody(createSubjectSchema),
  async (req: AuthRequest, res: express.Response) => {
    try {
      const { subject } = req.body;

      const existingSubject = await Subject.findOne({ subject });
      if (existingSubject) {
        return res.status(400).json({
          success: false,
          message: 'Subject already exists',
          code: 'DUPLICATE_SUBJECT',
        });
      }

      const newSubject = new Subject({ subject });
      await newSubject.save();

      return sendSuccess(res, newSubject, 'Subject created successfully', 201);
    } catch (error: any) {
      return handleError(res, error, 'Create subject');
    }
  }
);

// PUT /api/subjects/:id - Update subject (admin/faculty only)
router.put(
  '/:id',
  authenticateToken,
  requireRole(['faculty', 'admin']),
  validateBody(updateSubjectSchema),
  async (req: AuthRequest, res: express.Response) => {
    try {
      const { subject } = req.body;

      const subjectToUpdate = await Subject.findById(req.params.id);
      if (!subjectToUpdate) {
        return sendNotFound(res, 'Subject');
      }

      // Only check for duplicate if the subject name is actually being changed
      if (subject !== subjectToUpdate.subject) {
        const existingSubject = await Subject.findOne({ subject, _id: { $ne: req.params.id } });
        if (existingSubject) {
          return res.status(400).json({
            success: false,
            message: 'Subject with this name already exists',
            code: 'DUPLICATE_SUBJECT',
          });
        }
      }
      const updatedSubject = await Subject.findByIdAndUpdate(
        req.params.id,
        { subject, updated_at: new Date() },
        { new: true, runValidators: true }
      );

      if (!updatedSubject) {
        return sendNotFound(res, 'Subject');
      }

      return sendSuccess(res, updatedSubject, 'Subject updated successfully');
    } catch (error: any) {
      return handleError(res, error, 'Update subject');
    }
  }
);

// DELETE /api/subjects/:id - Delete subject (admin only)
router.delete(
  '/:id',
  authenticateToken,
  requireRole(['admin']),
  async (req: AuthRequest, res: express.Response) => {
    try {
      const deletedSubject = await Subject.findByIdAndDelete(req.params.id);

      if (!deletedSubject) {
        return sendNotFound(res, 'Subject');
      }

      return sendSuccess(res, {}, 'Subject deleted successfully');
    } catch (error: any) {
      return handleError(res, error, 'Delete subject');
    }
  }
);

export default router;
