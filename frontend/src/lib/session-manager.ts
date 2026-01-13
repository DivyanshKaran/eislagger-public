/**
 * Session management with timeout and activity tracking
 */

import { tokenManager } from './api-client';
import { isTokenExpired } from './security';

// Configuration
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes of inactivity
const TOKEN_CHECK_INTERVAL = 60 * 1000; // Check token every minute
const WARNING_BEFORE_TIMEOUT = 5 * 60 * 1000; // Warn 5 minutes before timeout

interface SessionState {
  lastActivity: number;
  timeoutWarningShown: boolean;
}

let sessionState: SessionState = {
  lastActivity: Date.now(),
  timeoutWarningShown: false,
};

let tokenCheckInterval: NodeJS.Timeout | null = null;
let activityListeners: (() => void)[] = [];

/**
 * Update last activity timestamp
 */
function updateActivity(): void {
  sessionState.lastActivity = Date.now();
  sessionState.timeoutWarningShown = false;
}

/**
 * Check if session has timed out
 */
export function isSessionExpired(): boolean {
  const inactiveTime = Date.now() - sessionState.lastActivity;
  return inactiveTime > SESSION_TIMEOUT;
}

/**
 * Get time remaining until session timeout (in milliseconds)
 */
export function getTimeUntilTimeout(): number {
  const inactiveTime = Date.now() - sessionState.lastActivity;
  const remaining = SESSION_TIMEOUT - inactiveTime;
  return Math.max(0, remaining);
}

/**
 * Should show timeout warning
 */
export function shouldShowTimeoutWarning(): boolean {
  const timeRemaining = getTimeUntilTimeout();
  return timeRemaining > 0 && timeRemaining <= WARNING_BEFORE_TIMEOUT && !sessionState.timeoutWarningShown;
}

/**
 * Mark timeout warning as shown
 */
export function markWarningShown(): void {
  sessionState.timeoutWarningShown = true;
}

/**
 * Initialize session monitoring
 */
export function initializeSessionMonitoring(onTimeout: () => void, onWarning?: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  // Activity events to track
  const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];

  // Add activity listeners
  activityEvents.forEach((event) => {
    window.addEventListener(event, updateActivity, { passive: true });
  });

  // Check session status periodically
  const checkSession = () => {
    // Check if session has timed out
    if (isSessionExpired()) {
      cleanup();
      onTimeout();
      return;
    }

    // Check if should show warning
    if (onWarning && shouldShowTimeoutWarning()) {
      markWarningShown();
      onWarning();
    }

    // Check if token is expired
    const token = tokenManager.getToken();
    if (token && isTokenExpired(token)) {
      cleanup();
      onTimeout();
      return;
    }
  };

  // Start periodic check
  tokenCheckInterval = setInterval(checkSession, TOKEN_CHECK_INTERVAL);

  // Cleanup function
  const cleanup = () => {
    if (tokenCheckInterval) {
      clearInterval(tokenCheckInterval);
      tokenCheckInterval = null;
    }

    activityEvents.forEach((event) => {
      window.removeEventListener(event, updateActivity);
    });
  };

  return cleanup;
}

/**
 * Reset session timer (e.g., after user action)
 */
export function resetSessionTimer(): void {
  updateActivity();
}

/**
 * Get session info for debugging
 */
export function getSessionInfo(): {
  isExpired: boolean;
  timeRemaining: number;
  lastActivity: Date;
} {
  return {
    isExpired: isSessionExpired(),
    timeRemaining: getTimeUntilTimeout(),
    lastActivity: new Date(sessionState.lastActivity),
  };
}
