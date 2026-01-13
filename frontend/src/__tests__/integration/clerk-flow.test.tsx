import { dataService } from '@/services/DataService';

describe('Clerk integration flow - store endpoints normalization', () => {
  const originalFetch = global.fetch as any;

  beforeEach(() => {
    global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.includes('/shops/SHOP_1/inventory') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, inventory: [{ id: 'INV1', flavorId: 'F1', flavorName: 'Vanilla', category: 'vanilla', pricePerUnit: 100, quantity: 5 }] }), { status: 200 });
      }
      if (url.includes('/shops/SHOP_1/menu') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, menu: [{ id: 'M1', flavorId: 'F1', flavorName: 'Vanilla', category: 'vanilla', pricePerUnit: 100 }] }), { status: 200 });
      }
      if (url.includes('/shops/SHOP_1/analytics') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, metrics: { totalRevenue: 1000, transactionCount: 10, averageTransactionValue: 100 } }), { status: 200 });
      }
      if (url.includes('/shops/SHOP_1/pos-transactions') && init?.method === 'POST') {
        return new Response(JSON.stringify({ success: true, transaction: { id: 'TX1', transactionNumber: 'TXN-123' } }), { status: 201 });
      }
      return new Response(JSON.stringify({ success: true, data: null }), { status: 200 });
    }) as any;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('normalizes store inventory/menu/analytics and POS responses', async () => {
    const inv = await dataService.store.getStoreInventory('SHOP_1');
    expect(inv.success).toBe(true);
    expect(Array.isArray(inv.data)).toBe(true);

    const menu = await dataService.store.getStoreMenu('SHOP_1');
    expect(menu.success).toBe(true);
    expect(Array.isArray(menu.data)).toBe(true);

    const analytics = await dataService.store.getStoreAnalytics('SHOP_1');
    expect(analytics.success).toBe(true);
    expect(analytics.data).toBeTruthy();

    const pos = await dataService.store.createPosTransaction('SHOP_1', { items: [{ flavorId: 'F1', quantity: 1 }] });
    expect(pos.success).toBe(true);
    expect(pos.data.transactionNumber || pos.data.id).toBeTruthy();
  });
});


