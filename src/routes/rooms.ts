import express from 'express';
import { Room } from '../models/Room';
import { Device } from '../models/Device';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { authenticateDevice, DeviceAuthRequest } from '../middleware/deviceAuth';
import { validateBody, roomSchema, roomUpdateSchema } from '../middleware/validation';
import { handleError, sendSuccess, sendNotFound } from '../utils/errorHandler';

const router = express.Router();

// GET /api/rooms - Get all rooms (with device details, protected)
router.get('/', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    // Use aggregation to avoid N+1 query problem
    const roomsWithDevices = await Room.aggregate([
      {
        $lookup: {
          from: 'devices',
          localField: 'device_id',
          foreignField: 'device_id',
          as: 'device'
        }
      },
      {
        $unwind: {
          path: '$device',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          _id: 1,
          room_number: 1,
          device_id: 1,
          last_opened_at: 1,
          created_at: 1,
          updated_at: 1,
          device: {
            _id: '$device._id',
            device_id: '$device.device_id',
            name: '$device.name',
            last_seen_at: '$device.last_seen_at'
          }
        }
      },
      {
        $sort: { room_number: 1 }
      }
    ]);

    return sendSuccess(res, roomsWithDevices);
  } catch (error) {
    return handleError(res, error, 'Get rooms');
  }
});

// GET /api/rooms/:id - Get room by ID (protected)
router.get('/:id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return sendNotFound(res, 'Room');
    }

    // Get device details
    const device = await Device.findOne({ device_id: room.device_id });

    return sendSuccess(res, {
      ...room.toObject(),
      device: device ? {
        _id: device._id,
        device_id: device.device_id,
        name: device.name,
        last_seen_at: device.last_seen_at
      } : null
    });
  } catch (error) {
    return handleError(res, error, 'Get room');
  }
});

// GET /api/rooms/room-number/:room_number - Get room by room_number (protected)
router.get('/room-number/:room_number', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const room = await Room.findOne({ room_number: req.params.room_number });

    if (!room) {
      return sendNotFound(res, 'Room');
    }

    // Get device details
    const device = await Device.findOne({ device_id: room.device_id });

    return sendSuccess(res, {
      ...room.toObject(),
      device: device ? {
        _id: device._id,
        device_id: device.device_id,
        name: device.name,
        last_seen_at: device.last_seen_at
      } : null
    });
  } catch (error) {
    return handleError(res, error, 'Get room by room_number');
  }
});

// POST /api/rooms - Create new room (admin/faculty only)
router.post('/', authenticateToken, requireRole(['faculty', 'admin']), validateBody(roomSchema), async (req: AuthRequest, res: express.Response) => {
  try {
    const { room_number, device_id } = req.body;

    // Check if room_number already exists
    const existingRoom = await Room.findOne({ room_number });
    if (existingRoom) {
      return res.status(400).json({
        success: false,
        message: 'Room with this room_number already exists',
        code: 'DUPLICATE_ROOM'
      });
    }

    // Check if device exists
    const device = await Device.findOne({ device_id });
    if (!device) {
      return res.status(400).json({
        success: false,
        message: 'Device with this device_id does not exist',
        code: 'DEVICE_NOT_FOUND'
      });
    }

    const room = new Room({
      room_number,
      device_id
    });

    await room.save();

    return sendSuccess(res, {
      ...room.toObject(),
      device: {
        _id: device._id,
        device_id: device.device_id,
        name: device.name,
        last_seen_at: device.last_seen_at
      }
    }, 'Room created successfully', 201);
  } catch (error: any) {
    return handleError(res, error, 'Create room');
  }
});

// PUT /api/rooms/:id - Update room (admin/faculty only)
router.put('/:id', authenticateToken, requireRole(['faculty', 'admin']), validateBody(roomUpdateSchema), async (req: AuthRequest, res: express.Response) => {
  try {
    const { room_number, device_id } = req.body;

    // If device_id is being updated, check if device exists
    if (device_id) {
      const device = await Device.findOne({ device_id });
      if (!device) {
        return res.status(400).json({
          success: false,
          message: 'Device with this device_id does not exist',
          code: 'DEVICE_NOT_FOUND'
        });
      }
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      {
        room_number,
        device_id,
        updated_at: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!room) {
      return sendNotFound(res, 'Room');
    }

    // Get updated device details
    const device = await Device.findOne({ device_id: room.device_id });

    return sendSuccess(res, {
      ...room.toObject(),
      device: device ? {
        _id: device._id,
        device_id: device.device_id,
        name: device.name,
        last_seen_at: device.last_seen_at
      } : null
    }, 'Room updated successfully');
  } catch (error: any) {
    return handleError(res, error, 'Update room');
  }
});

// DELETE /api/rooms/:id - Delete room (admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req: AuthRequest, res: express.Response) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return sendNotFound(res, 'Room');
    }

    return sendSuccess(res, room, 'Room deleted successfully');
  } catch (error) {
    return handleError(res, error, 'Delete room');
  }
});

// PATCH /api/rooms/:id/open - Update last_opened_at (for door access, requires device auth)
router.patch('/:id/open', authenticateDevice, async (req: DeviceAuthRequest, res: express.Response) => {
  try {
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { last_opened_at: new Date() },
      { new: true }
    );

    if (!room) {
      return sendNotFound(res, 'Room');
    }

    return sendSuccess(res, {
      room_number: room.room_number,
      last_opened_at: room.last_opened_at
    }, 'Room access logged');
  } catch (error) {
    return handleError(res, error, 'Room open');
  }
});

export default router;