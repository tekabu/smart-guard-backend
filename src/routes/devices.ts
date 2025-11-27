import express from 'express';
import { Device } from '../models/Device';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';
import { authenticateDevice, DeviceAuthRequest } from '../middleware/deviceAuth';
import { validateBody, deviceSchema, deviceUpdateSchema } from '../middleware/validation';
import { handleError, sendSuccess, sendNotFound } from '../utils/errorHandler';

const router = express.Router();

// GET /api/devices - Get all devices (protected)
router.get('/', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const devices = await Device.find().sort({ created_at: -1 });
    return sendSuccess(res, devices);
  } catch (error) {
    return handleError(res, error, 'Get devices');
  }
});

// GET /api/devices/:id - Get device by ID (protected)
router.get('/:id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const device = await Device.findById(req.params.id);

    if (!device) {
      return sendNotFound(res, 'Device');
    }

    return sendSuccess(res, device);
  } catch (error) {
    return handleError(res, error, 'Get device');
  }
});

// GET /api/devices/device-id/:device_id - Get device by device_id (protected)
router.get('/device-id/:device_id', authenticateToken, async (req: AuthRequest, res: express.Response) => {
  try {
    const device = await Device.findOne({ device_id: req.params.device_id });

    if (!device) {
      return sendNotFound(res, 'Device');
    }

    return sendSuccess(res, device);
  } catch (error) {
    return handleError(res, error, 'Get device by device_id');
  }
});

// POST /api/devices - Create new device (admin/faculty only)
router.post('/', authenticateToken, requireRole(['faculty', 'admin']), validateBody(deviceSchema), async (req: AuthRequest, res: express.Response) => {
  try {
    const { device_id, name, door_open_time_secs } = req.body;

    // Check if device_id already exists
    const existingDevice = await Device.findOne({ device_id });
    if (existingDevice) {
      return res.status(400).json({
        success: false,
        message: 'Device with this device_id already exists',
        code: 'DUPLICATE_DEVICE'
      });
    }

    const device = new Device({
      device_id,
      name,
      door_open_time_secs,
      last_seen_at: new Date()
    });

    await device.save();

    return sendSuccess(res, device, 'Device created successfully', 201);
  } catch (error: any) {
    return handleError(res, error, 'Create device');
  }
});

// PUT /api/devices/:id - Update device (admin/faculty only)
router.put('/:id', authenticateToken, requireRole(['faculty', 'admin']), validateBody(deviceUpdateSchema), async (req: AuthRequest, res: express.Response) => {
  try {
    const { name, door_open_time_secs } = req.body;

    const device = await Device.findByIdAndUpdate(
      req.params.id,
      {
        name,
        door_open_time_secs,
        updated_at: new Date()
      },
      { new: true, runValidators: true }
    );

    if (!device) {
      return sendNotFound(res, 'Device');
    }

    return sendSuccess(res, device, 'Device updated successfully');
  } catch (error) {
    return handleError(res, error, 'Update device');
  }
});

// DELETE /api/devices/:id - Delete device (admin only)
router.delete('/:id', authenticateToken, requireRole(['admin']), async (req: AuthRequest, res: express.Response) => {
  try {
    const device = await Device.findByIdAndDelete(req.params.id);

    if (!device) {
      return sendNotFound(res, 'Device');
    }

    return sendSuccess(res, device, 'Device deleted successfully');
  } catch (error) {
    return handleError(res, error, 'Delete device');
  }
});

// PATCH /api/devices/:id/heartbeat - Update last_seen_at (for device heartbeat, requires device auth)
router.patch('/:id/heartbeat', authenticateDevice, async (req: DeviceAuthRequest, res: express.Response) => {
  try {
    const device = await Device.findByIdAndUpdate(
      req.params.id,
      { last_seen_at: new Date() },
      { new: true }
    );

    if (!device) {
      return sendNotFound(res, 'Device');
    }

    return sendSuccess(res, {
      device_id: device.device_id,
      last_seen_at: device.last_seen_at
    }, 'Device heartbeat updated');
  } catch (error) {
    return handleError(res, error, 'Device heartbeat');
  }
});

export default router;