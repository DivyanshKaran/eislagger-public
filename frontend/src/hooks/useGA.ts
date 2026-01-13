import { useCallback } from "react";
import * as gtag from "@/lib/analytics";

export function useGA() {
  const trackEvent = useCallback(
    ({
      action,
      category,
      label,
      value,
    }: {
      action: string;
      category?: string;
      label?: string;
      value?: number;
    }) => {
      gtag.event({ action, category, label, value });
    },
    []
  );

  const trackSignup = useCallback(() => {
    gtag.trackSignup();
  }, []);

  const trackLogin = useCallback(() => {
    gtag.trackLogin();
  }, []);

  const trackButtonClick = useCallback((buttonName: string) => {
    gtag.trackButtonClick(buttonName);
  }, []);

  const trackFormSubmission = useCallback((formName: string) => {
    gtag.trackFormSubmission(formName);
  }, []);

  const trackSearch = useCallback((searchTerm: string) => {
    gtag.trackSearch(searchTerm);
  }, []);

  const trackPurchase = useCallback(
    (value: number, transactionId?: string) => {
      gtag.trackPurchase(value, transactionId);
    },
    []
  );

  const trackViewItem = useCallback((itemName: string, itemId?: string) => {
    gtag.trackViewItem(itemName, itemId);
  }, []);

  const trackAddToCart = useCallback((itemName: string, value: number) => {
    gtag.trackAddToCart(itemName, value);
  }, []);

  return {
    trackEvent,
    trackSignup,
    trackLogin,
    trackButtonClick,
    trackFormSubmission,
    trackSearch,
    trackPurchase,
    trackViewItem,
    trackAddToCart,
  };
}

