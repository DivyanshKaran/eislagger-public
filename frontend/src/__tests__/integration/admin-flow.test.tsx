import { dataService } from '@/services/DataService';

describe('Admin integration flow - search/upload normalization', () => {
  const originalFetch = global.fetch as any;

  beforeEach(() => {
    global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/search') && init?.method === 'GET') {
        return new Response(JSON.stringify({ success: true, results: [{ type: 'user', id: 'U1', title: 'Jane' }] }), { status: 200 });
      }
      if (url.endsWith('/upload') && init?.method === 'POST') {
        return new Response(JSON.stringify({ success: true, file: { id: 'F1', url: 'https://example/file', filename: 'a.png', size: 1, type: 'image/png' } }), { status: 201 });
      }
      return new Response(JSON.stringify({ success: true, data: null }), { status: 200 });
    }) as any;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('normalizes search results and upload response', async () => {
    const results = await dataService.search.globalSearch({ query: 'jane' });
    expect(Array.isArray(results.data)).toBe(true);
    const blobFile = new File([new Blob(['x'])], 'a.png', { type: 'image/png' });
    const upload = await dataService.file.uploadFile({ file: blobFile, category: 'document' });
    expect(upload.data).toBeTruthy();
  });
});


