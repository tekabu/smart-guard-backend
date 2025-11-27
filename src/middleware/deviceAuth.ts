import { Request, Response, NextFunction } from 'express';
import { Device } from '../models/Device';

interface DeviceAuthRequest extends Request {
  device?: {
    id: string;
    device_id: string;
  };
}

/**
 * Middleware to authenticate IoT devices using device_id in request body or headers
 * This allows devices to access specific endpoints like heartbeat and room access logging
 */
export const authenticateDevice = async (req: DeviceAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Device can send device_id in header or body
    const deviceId = req.headers['x-device-id'] as string || req.body.device_id;

    if (!deviceId) {
      res.status(401).json({
        success: false,
        message: 'Device authentication required - device_id missing',
        code: 'DEVICE_AUTH_REQUIRED'
      });
      return;
    }

    // Verify device exists in database
    const device = await Device.findOne({ device_id: deviceId });

    if (!device) {
      res.status(403).json({
        success: false,
        message: 'Invalid device credentials',
        code: 'INVALID_DEVICE'
      });
      return;
    }

    // Check if device has been seen recently (within 24 hours)
    const lastSeen = device.last_seen_at ? new Date(device.last_seen_at).getTime() : 0;
    const now = new Date().getTime();
    const hoursSinceLastSeen = (now - lastSeen) / (1000 * 60 * 60);

    // If device hasn't been seen in 24 hours, it might be suspicious
    // But we'll allow it and just log a warning
    if (hoursSinceLastSeen > 24) {
      console.warn(`Device ${deviceId} hasn't been seen in ${hoursSinceLastSeen.toFixed(1)} hours`);
    }

    // Attach device info to request
    req.device = {
      id: device._id.toString(),
      device_id: device.device_id
    };

    next();
  } catch (error) {
    console.error('Device authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during device authentication',
      code: 'AUTH_ERROR'
    });
  }
};

export { DeviceAuthRequest };
