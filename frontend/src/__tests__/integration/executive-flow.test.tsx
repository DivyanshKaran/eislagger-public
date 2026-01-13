import { dataService } from '@/services/DataService';

describe('Executive integration flow - analytics endpoints normalization', () => {
  const originalFetch = global.fetch as any;

  beforeEach(() => {
    global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/analytics')) return new Response(JSON.stringify({ success: true, analytics: { period: 'month', metrics: {}, trends: [], breakdown: {} } }), { status: 200 });
      if (url.endsWith('/kpis')) return new Response(JSON.stringify({ success: true, kpis: [{ id: '1', title: 'Revenue', value: 100, change: 5, changeType: 'increase', unit: 'USD', category: 'Financial', priority: 'high', lastUpdated: new Date().toISOString() }] }), { status: 200 });
      if (url.endsWith('/charts')) return new Response(JSON.stringify({ success: true, trends: { labels: ['Jan'], datasets: [{ label: 'Revenue', data: [100] }] } }), { status: 200 });
      if (url.includes('/dashboard')) return new Response(JSON.stringify({ success: true, data: { kpis: [], charts: [], recentActivity: [], alerts: [] } }), { status: 200 });
      return new Response(JSON.stringify({ success: true, data: null }), { status: 200 });
    }) as any;
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('normalizes analytics, kpis, charts and dashboard', async () => {
    const analytics = await dataService.analytics.getAnalytics({ period: 'month' });
    expect(analytics.success).toBe(true);
    const kpis = await dataService.analytics.getKPIs({ period: 'month' });
    expect(Array.isArray(kpis.data)).toBe(true);
    const chart = await dataService.analytics.getChartData({ chartType: 'line', period: 'month', metrics: ['revenue'] });
    expect(chart.data).toBeTruthy();
    const dashboard = await dataService.analytics.getDashboardData({ role: 'executive' });
    expect(dashboard.data).toBeTruthy();
  });
});


