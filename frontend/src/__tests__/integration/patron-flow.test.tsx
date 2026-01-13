import { dataService } from '@/services/DataService';

describe('Patron integration flow - flavors and emails normalization', () => {
  const originalFetch = global.fetch as any;

  beforeEach(() => {
    global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.includes('/flavors') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, flavors: { data: [{ id: 'F1', name: 'Vanilla', price: 100, category: 'vanilla', ingredients: [], allergens: [], nutritionalInfo: {}, images: [], rating: 5, reviewCount: 0, isAvailable: true, stock: 10, tags: [] }] } }), { status: 200 });
      }
      if (url.endsWith('/emails') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, emails: { data: [{ id: 'E1', folder: 'inbox', subject: 'Hello', senderId: 'U1', receiverId: 'U2', content: 'Hi', tags: [], unread: true, starred: false, important: false, priority: 'low' }] } }), { status: 200 });
      }
      if (url.includes('/emails/') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, email: { id: 'E1', folder: 'inbox', subject: 'Hello', senderId: 'U1', receiverId: 'U2', content: 'Hi', tags: [], unread: true, starred: false, important: false, priority: 'low' } }), { status: 200 });
      }
      return new Response(JSON.stringify({ success: true, data: null }), { status: 200 });
    }) as any;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('normalizes flavors and emails payloads', async () => {
    const flavors = await dataService.flavor.getFlavors({ page: 1, limit: 10 });
    expect(flavors.success).toBe(true);
    expect(flavors.data).toBeTruthy();
    const emails = await dataService.email.getEmails({ page: 1, limit: 10 });
    expect(emails.success).toBe(true);
    expect(emails.data).toBeTruthy();
    const email = await dataService.email.getEmail('E1');
    expect(email.data).toBeTruthy();
  });
});


