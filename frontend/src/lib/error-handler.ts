/**
 * Secure error handling utilities
 * Prevents sensitive information disclosure in production
 */

export interface SafeError {
  message: string;
  code?: string;
  statusCode?: number;
}

/**
 * Error codes for user-facing messages
 */
export const ErrorCodes = {
  AUTHENTICATION_FAILED: 'AUTH_001',
  AUTHORIZATION_FAILED: 'AUTH_002',
  VALIDATION_ERROR: 'VAL_001',
  RATE_LIMITED: 'RATE_001',
  NETWORK_ERROR: 'NET_001',
  SERVER_ERROR: 'SRV_001',
  NOT_FOUND: 'NOT_001',
  UNKNOWN_ERROR: 'UNK_001',
} as const;

/**
 * User-friendly error messages
 */
const ErrorMessages: Record<string, string> = {
  [ErrorCodes.AUTHENTICATION_FAILED]: 'Authentication failed. Please check your credentials and try again.',
  [ErrorCodes.AUTHORIZATION_FAILED]: 'You do not have permission to perform this action.',
  [ErrorCodes.VALIDATION_ERROR]: 'The provided data is invalid. Please check your input.',
  [ErrorCodes.RATE_LIMITED]: 'Too many requests. Please try again later.',
  [ErrorCodes.NETWORK_ERROR]: 'Unable to connect to the server. Please check your internet connection.',
  [ErrorCodes.SERVER_ERROR]: 'An error occurred while processing your request. Please try again later.',
  [ErrorCodes.NOT_FOUND]: 'The requested resource was not found.',
  [ErrorCodes.UNKNOWN_ERROR]: 'An unexpected error occurred. Please try again.',
};

/**
 * Sanitize error for production environment
 * Removes stack traces, internal paths, and sensitive details
 */
export function sanitizeError(error: unknown, includeDetails = false): SafeError {
  const isDevelopment = process.env.NODE_ENV === 'development';

  // Network errors
  if (error instanceof TypeError && (error.message.includes('fetch') || error.message.includes('network'))) {
    return {
      message: ErrorMessages[ErrorCodes.NETWORK_ERROR],
      code: ErrorCodes.NETWORK_ERROR,
    };
  }

  // Standard Error object
  if (error instanceof Error) {
    // Check for known error patterns
    if (error.message.toLowerCase().includes('unauthorized') || error.message.toLowerCase().includes('401')) {
      return {
        message: ErrorMessages[ErrorCodes.AUTHENTICATION_FAILED],
        code: ErrorCodes.AUTHENTICATION_FAILED,
        statusCode: 401,
      };
    }

    if (error.message.toLowerCase().includes('forbidden') || error.message.toLowerCase().includes('403')) {
      return {
        message: ErrorMessages[ErrorCodes.AUTHORIZATION_FAILED],
        code: ErrorCodes.AUTHORIZATION_FAILED,
        statusCode: 403,
      };
    }

    if (error.message.toLowerCase().includes('not found') || error.message.toLowerCase().includes('404')) {
      return {
        message: ErrorMessages[ErrorCodes.NOT_FOUND],
        code: ErrorCodes.NOT_FOUND,
        statusCode: 404,
      };
    }

    if (error.message.toLowerCase().includes('rate limit')) {
      return {
        message: ErrorMessages[ErrorCodes.RATE_LIMITED],
        code: ErrorCodes.RATE_LIMITED,
        statusCode: 429,
      };
    }

    // In development, show actual error message for debugging
    // In production, use generic message
    return {
      message: isDevelopment && includeDetails ? error.message : ErrorMessages[ErrorCodes.UNKNOWN_ERROR],
      code: ErrorCodes.UNKNOWN_ERROR,
    };
  }

  // String errors
  if (typeof error === 'string') {
    // Don't expose raw strings in production
    return {
      message: isDevelopment && includeDetails ? error : ErrorMessages[ErrorCodes.UNKNOWN_ERROR],
      code: ErrorCodes.UNKNOWN_ERROR,
    };
  }

  // Unknown error type
  return {
    message: ErrorMessages[ErrorCodes.UNKNOWN_ERROR],
    code: ErrorCodes.UNKNOWN_ERROR,
  };
}

/**
 * Log error securely (development only)
 */
export function logError(error: unknown, context?: string): void {
  if (process.env.NODE_ENV === 'development') {
    console.error(`[${context || 'Error'}]:`, error);
  }
  // In production, this would send to error tracking service (Sentry, etc.)
}

/**
 * Handle API error response
 */
export function handleApiError(error: unknown, context?: string): SafeError {
  logError(error, context);
  return sanitizeError(error, false);
}

/**
 * Format error for user display
 */
export function formatErrorMessage(error: SafeError): string {
  return error.message;
}

/**
 * Check if error is a specific type
 */
export function isAuthError(error: SafeError): boolean {
  return error.code === ErrorCodes.AUTHENTICATION_FAILED || error.code === ErrorCodes.AUTHORIZATION_FAILED;
}

export function isNetworkError(error: SafeError): boolean {
  return error.code === ErrorCodes.NETWORK_ERROR;
}

export function isRateLimitError(error: SafeError): boolean {
  return error.code === ErrorCodes.RATE_LIMITED;
}
