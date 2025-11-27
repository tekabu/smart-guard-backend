import { Response } from 'express';

export interface ApiError {
  success: false;
  message: string;
  errors?: string[];
  code?: string;
}

export interface ApiSuccess<T = any> {
  success: true;
  message?: string;
  data?: T;
  count?: number;
}

// Standardized error response handler
export const handleError = (res: Response, error: any, context: string = 'Operation'): void => {
  console.error(`${context} error:`, error);

  // Handle MongoDB duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'field';
    res.status(400).json({
      success: false,
      message: `A record with this ${field} already exists`,
      code: 'DUPLICATE_KEY'
    } as ApiError);
    return;
  }

  // Handle MongoDB validation error
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors || {}).map((err: any) => err.message);
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
      code: 'VALIDATION_ERROR'
    } as ApiError);
    return;
  }

  // Handle MongoDB CastError (invalid ObjectId)
  if (error.name === 'CastError') {
    res.status(400).json({
      success: false,
      message: 'Invalid ID format',
      code: 'INVALID_ID'
    } as ApiError);
    return;
  }

  // Handle JWT errors
  if (error.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid token',
      code: 'INVALID_TOKEN'
    } as ApiError);
    return;
  }

  if (error.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Token expired',
      code: 'TOKEN_EXPIRED'
    } as ApiError);
    return;
  }

  // Default internal server error
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    code: 'INTERNAL_ERROR'
  } as ApiError);
};

// Standardized success response
export const sendSuccess = <T = any>(
  res: Response,
  data?: T,
  message?: string,
  statusCode: number = 200
): void => {
  const response: ApiSuccess<T> = {
    success: true
  };

  if (message) {
    response.message = message;
  }

  if (data !== undefined) {
    if (Array.isArray(data)) {
      response.data = data;
      response.count = data.length;
    } else {
      response.data = data;
    }
  }

  res.status(statusCode).json(response);
};

// Standardized not found response
export const sendNotFound = (res: Response, resource: string = 'Resource'): void => {
  res.status(404).json({
    success: false,
    message: `${resource} not found`,
    code: 'NOT_FOUND'
  } as ApiError);
};

// Standardized validation error response
export const sendValidationError = (res: Response, errors: string[]): void => {
  res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors,
    code: 'VALIDATION_ERROR'
  } as ApiError);
};

// Standardized unauthorized response
export const sendUnauthorized = (res: Response, message: string = 'Unauthorized'): void => {
  res.status(401).json({
    success: false,
    message,
    code: 'UNAUTHORIZED'
  } as ApiError);
};

// Standardized forbidden response
export const sendForbidden = (res: Response, message: string = 'Forbidden'): void => {
  res.status(403).json({
    success: false,
    message,
    code: 'FORBIDDEN'
  } as ApiError);
};
