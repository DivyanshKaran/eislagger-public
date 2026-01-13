import { dataService } from '@/services/DataService';

describe('Manufacturer integration flow - flavors/suppliers/invoices', () => {
  const originalFetch = global.fetch as any;

  beforeEach(() => {
    global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.includes('/flavors') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, flavors: { data: [{ id: 'F1', name: 'Vanilla', price: 100, category: 'vanilla', ingredients: [], allergens: [], nutritionalInfo: {}, images: [], rating: 5, reviewCount: 0, isAvailable: true, stock: 10, tags: [] }] } }), { status: 200 });
      }
      if (url.endsWith('/suppliers') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, suppliers: [{ id: 'S1', name: 'Supplier' }] }), { status: 200 });
      }
      if (url.endsWith('/invoices') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, invoices: [{ id: 'I1', amount: 1000 }] }), { status: 200 });
      }
      return new Response(JSON.stringify({ success: true, data: null }), { status: 200 });
    }) as any;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('normalizes flavors, suppliers and invoices', async () => {
    const flavors = await dataService.flavor.getFlavors({ page: 1, limit: 10 });
    expect(flavors.success).toBe(true);
    expect(flavors.data).toBeTruthy();

    const suppliers = await dataService.inventory.getSuppliers();
    expect(Array.isArray(suppliers.data)).toBe(true);

    const invoices = await dataService.inventory.getInvoices();
    expect(Array.isArray(invoices.data)).toBe(true);
  });
});


