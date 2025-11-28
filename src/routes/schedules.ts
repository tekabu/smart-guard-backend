import express from 'express';
import { Schedule } from '../models/Schedule';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { validateBody, createScheduleSchema, updateScheduleSchema } from '../middleware/validation';
import { handleError, sendSuccess, sendNotFound } from '../utils/errorHandler';

const router = express.Router();

// GET /api/schedules - Get all schedules (protected)
router.get('/', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const { day, faculty_id, subject_id } = req.query;
    
    const filters: any = {};
    if (day) filters.day = { $regex: `^${day as string}$`, $options: 'i' };
    if (faculty_id) filters.faculty_id = faculty_id;
    if (subject_id) filters.subject_id = subject_id;

    const schedules = await Schedule.find(filters).sort({ day: 1, start_time: 1 });
    return sendSuccess(res, schedules);
  } catch (error) {
    return handleError(res, error, 'Get schedules');
  }
});

// GET /api/schedules/:id - Get schedule by ID (protected)
router.get('/:id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    // Validate ObjectId format
    if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
      return sendNotFound(res, 'Schedule');
    }

    const schedule = await Schedule.findById(req.params.id);

    if (!schedule) {
      return sendNotFound(res, 'Schedule');
    }

    return sendSuccess(res, schedule);
  } catch (error) {
    return handleError(res, error, 'Get schedule');
  }
});

// POST /api/schedules - Create new schedule (admin/faculty only)
router.post(
  '/',
  authenticateToken,
  requireRole(['faculty', 'admin']),
  validateBody(createScheduleSchema),
  async (req: AuthRequest, res: express.Response) => {
    try {
      const { subject_id, faculty_id, room_id, day, start_time, end_time } = req.body;

      // Check for schedule conflicts: same faculty, same day, overlapping time
      const existingFacultySchedules = await Schedule.find({
        faculty_id,
        day: { $regex: `^${day}$`, $options: 'i' }
      });

      const newStart = new Date(`1970-01-01T${start_time}`);
      const newEnd = new Date(`1970-01-01T${end_time}`);

      for (const existing of existingFacultySchedules) {
        const existingStart = new Date(`1970-01-01T${existing.start_time}`);
        const existingEnd = new Date(`1970-01-01T${existing.end_time}`);

        // Check if time ranges overlap
        if (
          (newStart < existingEnd && newEnd > existingStart) ||
          (newStart.getTime() === existingStart.getTime() && newEnd.getTime() === existingEnd.getTime())
        ) {
          return res.status(400).json({
            success: false,
            message: 'Schedule conflict: faculty already has a class during this time',
            code: 'SCHEDULE_CONFLICT',
          });
        }
      }

      // Also check for room conflicts: same room, same day, overlapping time
      const existingRoomSchedules = await Schedule.find({
        room_id,
        day: { $regex: `^${day}$`, $options: 'i' }
      });

      for (const existing of existingRoomSchedules) {
        const existingStart = new Date(`1970-01-01T${existing.start_time}`);
        const existingEnd = new Date(`1970-01-01T${existing.end_time}`);

        // Check if time ranges overlap
        if (
          (newStart < existingEnd && newEnd > existingStart) ||
          (newStart.getTime() === existingStart.getTime() && newEnd.getTime() === existingEnd.getTime())
        ) {
          return res.status(400).json({
            success: false,
            message: 'Room conflict: room is already booked for another class during this time',
            code: 'ROOM_CONFLICT',
          });
        }
      }

      const newSchedule = new Schedule({ subject_id, faculty_id, room_id, day, start_time, end_time });
      await newSchedule.save();

      return sendSuccess(res, newSchedule, 'Schedule created successfully', 201);
    } catch (error: any) {
      return handleError(res, error, 'Create schedule');
    }
  }
);

// PUT /api/schedules/:id - Update schedule (admin/faculty only)
router.put(
  '/:id',
  authenticateToken,
  requireRole(['faculty', 'admin']),
  validateBody(updateScheduleSchema),
  async (req: AuthRequest, res: express.Response) => {
    try {
      // Validate ObjectId format
      if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
        return sendNotFound(res, 'Schedule');
      }

      const updates = req.body;

      const scheduleToUpdate = await Schedule.findById(req.params.id);
      if (!scheduleToUpdate) {
        return sendNotFound(res, 'Schedule');
      }

      // Check for schedule conflicts when day, time, or faculty_id is changing
      if (updates.day || updates.start_time || updates.end_time || updates.faculty_id) {
        const faculty_id = updates.faculty_id || scheduleToUpdate.faculty_id;
        const day = updates.day || scheduleToUpdate.day;
        const start_time = updates.start_time || scheduleToUpdate.start_time;
        const end_time = updates.end_time || scheduleToUpdate.end_time;

        const existingSchedules = await Schedule.find({
          _id: { $ne: req.params.id },
          faculty_id,
          day: { $regex: `^${day}$`, $options: 'i' }
        });

        const newStart = new Date(`1970-01-01T${start_time}`);
        const newEnd = new Date(`1970-01-01T${end_time}`);

        for (const existing of existingSchedules) {
          const existingStart = new Date(`1970-01-01T${existing.start_time}`);
          const existingEnd = new Date(`1970-01-01T${existing.end_time}`);

          // Check if time ranges overlap
          if (
            (newStart < existingEnd && newEnd > existingStart) ||
            (newStart.getTime() === existingStart.getTime() && newEnd.getTime() === existingEnd.getTime())
          ) {
            return res.status(400).json({
              success: false,
              message: 'Schedule conflict: faculty already has a class during this time',
              code: 'SCHEDULE_CONFLICT',
            });
          }
        }
      }

      // Check for room conflicts when day, time, or room_id is changing
      if (updates.day || updates.start_time || updates.end_time || updates.room_id) {
        const room_id = updates.room_id || scheduleToUpdate.room_id;
        const day = updates.day || scheduleToUpdate.day;
        const start_time = updates.start_time || scheduleToUpdate.start_time;
        const end_time = updates.end_time || scheduleToUpdate.end_time;

        const existingRoomSchedules = await Schedule.find({
          _id: { $ne: req.params.id },
          room_id,
          day: { $regex: `^${day}$`, $options: 'i' }
        });

        const newStart = new Date(`1970-01-01T${start_time}`);
        const newEnd = new Date(`1970-01-01T${end_time}`);

        for (const existing of existingRoomSchedules) {
          const existingStart = new Date(`1970-01-01T${existing.start_time}`);
          const existingEnd = new Date(`1970-01-01T${existing.end_time}`);

          // Check if time ranges overlap
          if (
            (newStart < existingEnd && newEnd > existingStart) ||
            (newStart.getTime() === existingStart.getTime() && newEnd.getTime() === existingEnd.getTime())
          ) {
            return res.status(400).json({
              success: false,
              message: 'Room conflict: room is already booked for another class during this time',
              code: 'ROOM_CONFLICT',
            });
          }
        }
      }

      const updatedSchedule = await Schedule.findByIdAndUpdate(
        req.params.id,
        { ...updates, updated_at: new Date() },
        { new: true, runValidators: true }
      );

      if (!updatedSchedule) {
        return sendNotFound(res, 'Schedule');
      }

      return sendSuccess(res, updatedSchedule, 'Schedule updated successfully');
    } catch (error: any) {
      return handleError(res, error, 'Update schedule');
    }
  }
);

// DELETE /api/schedules/:id - Delete schedule (admin only)
router.delete(
  '/:id',
  authenticateToken,
  requireRole(['admin']),
  async (req: AuthRequest, res: express.Response) => {
    try {
      // Validate ObjectId format
      if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
        return sendNotFound(res, 'Schedule');
      }

      const deletedSchedule = await Schedule.findByIdAndDelete(req.params.id);

      if (!deletedSchedule) {
        return sendNotFound(res, 'Schedule');
      }

      return sendSuccess(res, {}, 'Schedule deleted successfully');
    } catch (error: any) {
      return handleError(res, error, 'Delete schedule');
    }
  }
);

export default router;