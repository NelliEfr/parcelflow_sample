import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

import { createApp } from '../src/app.js';
import { seedDeliveries } from '../src/data/seedDeliveries.js';

describe('ParcelFlow API', () => {
  let server;
  let baseUrl;

  // Every test gets a fresh server with its own copy of the seed data.
  beforeEach(async () => {
    server = createApp();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;
  });

  afterEach(async () => {
    await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  });

  const request = (path, options) => fetch(`${baseUrl}${path}`, options);
  const cancel = (id) => request(`/api/deliveries/${id}/cancel`, { method: 'POST' });

  describe('GET /api/deliveries', () => {
    it('returns all deliveries as JSON', async () => {
      const response = await request('/api/deliveries');

      assert.equal(response.status, 200);
      assert.match(response.headers.get('content-type'), /application\/json/);

      const deliveries = await response.json();
      assert.equal(deliveries.length, seedDeliveries.length);
      for (const delivery of deliveries) {
        assert.equal(typeof delivery.id, 'string');
        assert.equal(typeof delivery.recipient, 'string');
        assert.equal(typeof delivery.address, 'string');
        assert.ok(['active', 'delivered', 'cancelled'].includes(delivery.status));
      }
    });

    it('accepts status=active and includes every active delivery', async () => {
      const response = await request('/api/deliveries?status=active');

      assert.equal(response.status, 200);

      const ids = (await response.json()).map((delivery) => delivery.id);
      const activeIds = seedDeliveries
        .filter((delivery) => delivery.status === 'active')
        .map((delivery) => delivery.id);
      for (const id of activeIds) {
        assert.ok(ids.includes(id), `expected active delivery ${id} in the response`);
      }
    });

    it('responds with 400 for an unknown status', async () => {
      const response = await request('/api/deliveries?status=lost');

      assert.equal(response.status, 400);
      const body = await response.json();
      assert.match(body.error, /Unknown status "lost"/);
    });
  });

  describe('POST /api/deliveries/:id/cancel', () => {
    it('cancels an active delivery', async () => {
      const response = await cancel('PF-1001');

      assert.equal(response.status, 200);
      const delivery = await response.json();
      assert.equal(delivery.id, 'PF-1001');
      assert.equal(delivery.status, 'cancelled');
    });

    it('stores the new status of the cancelled delivery', async () => {
      await (await cancel('PF-1001')).json();

      const deliveries = await (await request('/api/deliveries')).json();
      const delivery = deliveries.find((item) => item.id === 'PF-1001');
      assert.equal(delivery.status, 'cancelled');
    });

    it('responds with 404 for an unknown delivery', async () => {
      const response = await cancel('PF-9999');

      assert.equal(response.status, 404);
      const body = await response.json();
      assert.match(body.error, /PF-9999 not found/);
    });

    it('responds with 409 for a delivery that is already delivered', async () => {
      const response = await cancel('PF-1003');

      assert.equal(response.status, 409);
      const body = await response.json();
      assert.match(body.error, /status is "delivered"/);
    });

    it('responds with 409 when the same delivery is cancelled twice', async () => {
      await (await cancel('PF-1002')).json();
      const response = await cancel('PF-1002');

      assert.equal(response.status, 409);
      await response.json();
    });
  });

  describe('web page', () => {
    it('serves the HTML page at /', async () => {
      const response = await request('/');

      assert.equal(response.status, 200);
      assert.match(response.headers.get('content-type'), /text\/html/);
      assert.match(await response.text(), /ParcelFlow/);
    });

    it('serves the frontend script', async () => {
      const response = await request('/app.js');

      assert.equal(response.status, 200);
      assert.match(response.headers.get('content-type'), /javascript/);
      await response.text();
    });
  });

  it('responds with 404 for an unknown route', async () => {
    const response = await request('/api/unknown');

    assert.equal(response.status, 404);
    await response.json();
  });
});
