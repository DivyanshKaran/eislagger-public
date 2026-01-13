"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { generateCSRFToken } from "./security";
import { getCookie, setCookie } from "./cookies";

interface CSRFContextType {
  csrfToken: string | null;
  getCSRFToken: () => string | null;
  refreshCSRFToken: () => void;
}

const CSRFContext = createContext<CSRFContextType | undefined>(undefined);

export function useCSRF() {
  const context = useContext(CSRFContext);
  if (context === undefined) {
    throw new Error("useCSRF must be used within a CSRFProvider");
  }
  return context;
}

interface CSRFProviderProps {
  children: React.ReactNode;
}

export function CSRFProvider({ children }: CSRFProviderProps) {
  const [csrfToken, setCSRFToken] = useState<string | null>(null);

  // Initialize or retrieve CSRF token
  useEffect(() => {
    initializeCSRFToken();
  }, []);

  const initializeCSRFToken = () => {
    // Check if CSRF token already exists in cookies
    let token = getCookie('csrf_token');

    // If not, generate a new one
    if (!token) {
      token = generateCSRFToken();
      setCookie('csrf_token', token, {
        path: '/',
        maxAge: 60 * 60 * 24, // 24 hours
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict', // CSRF tokens should use strict same-site policy
      });
    }

    setCSRFToken(token);
  };

  const getCSRFToken = (): string | null => {
    return csrfToken || getCookie('csrf_token');
  };

  const refreshCSRFToken = () => {
    const token = generateCSRFToken();
    setCookie('csrf_token', token, {
      path: '/',
      maxAge: 60 * 60 * 24, // 24 hours
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
    });
    setCSRFToken(token);
  };

  const value: CSRFContextType = {
    csrfToken,
    getCSRFToken,
    refreshCSRFToken,
  };

  return <CSRFContext.Provider value={value}>{children}</CSRFContext.Provider>;
}
