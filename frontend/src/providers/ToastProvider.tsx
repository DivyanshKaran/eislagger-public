"use client";

import React from 'react';

type Toast = { id: number; message: string; type?: 'error' | 'success' };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  React.useEffect(() => {
    const onError = (e: Event) => {
      const detail = (e as CustomEvent).detail as { message?: string };
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message: detail?.message || 'An error occurred', type: 'error' }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
    };
    const onSuccess = (e: Event) => {
      const detail = (e as CustomEvent).detail as { message?: string };
      const id = Date.now();
      setToasts((prev) => [...prev, { id, message: detail?.message || 'Success', type: 'success' }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
    };
    window.addEventListener('app:error', onError as EventListener);
    window.addEventListener('app:success', onSuccess as EventListener);
    return () => {
      window.removeEventListener('app:error', onError as EventListener);
      window.removeEventListener('app:success', onSuccess as EventListener);
    };
  }, []);

  return (
    <>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`min-w-[240px] rounded-md border px-4 py-2 shadow ${
              t.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </>
  );
}


