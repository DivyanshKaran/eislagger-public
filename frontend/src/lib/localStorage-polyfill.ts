// Polyfill for localStorage during SSR
if (typeof window === "undefined") {
  // Create a mock localStorage for server-side rendering
  const mockStorage: Storage = {
    getItem: (_key: string) => null,
    setItem: (_key: string, _value: string) => {},
    removeItem: (_key: string) => {},
    clear: () => {},
    key: (_index: number) => null,
    length: 0,
  };

  // @ts-ignore - Polyfill for SSR
  global.localStorage = mockStorage;
  // @ts-ignore - Polyfill for SSR
  global.sessionStorage = mockStorage;
  // Don't create a partial window object - it breaks SSR
  // The proper check is to always use typeof window !== "undefined"
}

export {};
