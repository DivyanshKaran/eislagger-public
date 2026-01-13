// Google Analytics 4 integration
declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

// Initialize GA4
export const initGA = (measurementId: string) => {
  if (typeof window === "undefined") return;

  // Load gtag script
  const script1 = document.createElement("script");
  script1.async = true;
  script1.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script1);

  // Initialize dataLayer and gtag
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer.push(args);
  };

  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    page_path: window.location.pathname,
  });
};

// Track page view
export const pageview = (url: string) => {
  if (typeof window === "undefined" || !window.gtag || !GA_MEASUREMENT_ID) {
    return;
  }

  window.gtag("config", GA_MEASUREMENT_ID, {
    page_path: url,
  });
};

// Track custom event
export const event = ({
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
  if (typeof window === "undefined" || !window.gtag || !GA_MEASUREMENT_ID) {
    return;
  }

  window.gtag("event", action, {
    event_category: category,
    event_label: label,
    value: value,
  });
};

// Common event helpers
export const trackSignup = () => {
  event({
    action: "sign_up",
    category: "engagement",
    label: "user_signup",
  });
};

export const trackLogin = () => {
  event({
    action: "login",
    category: "engagement",
    label: "user_login",
  });
};

export const trackButtonClick = (buttonName: string) => {
  event({
    action: "click",
    category: "button",
    label: buttonName,
  });
};

export const trackFormSubmission = (formName: string) => {
  event({
    action: "form_submit",
    category: "form",
    label: formName,
  });
};

export const trackSearch = (searchTerm: string) => {
  event({
    action: "search",
    category: "engagement",
    label: searchTerm,
  });
};

export const trackPurchase = (value: number, transactionId?: string) => {
  if (typeof window === "undefined" || !window.gtag || !GA_MEASUREMENT_ID) {
    return;
  }

  window.gtag("event", "purchase", {
    transaction_id: transactionId,
    value: value,
    currency: "EUR",
  });
};

export const trackViewItem = (itemName: string, itemId?: string) => {
  if (typeof window === "undefined" || !window.gtag || !GA_MEASUREMENT_ID) {
    return;
  }

  window.gtag("event", "view_item", {
    item_name: itemName,
    item_id: itemId,
  });
};

export const trackAddToCart = (itemName: string, value: number) => {
  if (typeof window === "undefined" || !window.gtag || !GA_MEASUREMENT_ID) {
    return;
  }

  window.gtag("event", "add_to_cart", {
    item_name: itemName,
    value: value,
    currency: "EUR",
  });
};

export { GA_MEASUREMENT_ID };

