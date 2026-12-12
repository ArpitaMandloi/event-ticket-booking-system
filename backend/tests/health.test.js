const request = require('supertest');
const app = require('../src/app');

describe('GET /api/health', () => {
  it('should return 200 OK with service health status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'ok',
        service: 'Eventify API',
        timestamp: expect.any(String),
      })
    );
  });

  it('should return 404 JSON error for unknown routes', async () => {
    const response = await request(app).get('/api/non-existent-route');

    expect(response.statusCode).toBe(404);
    expect(response.body).toEqual(
      expect.objectContaining({
        status: 'error',
        message: expect.stringContaining('Route not found'),
      })
    );
  });
});
