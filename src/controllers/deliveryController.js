import { sendJson } from '../http/responses.js';

export function createDeliveryController(deliveryService) {
  return {
    // GET /api/deliveries?status=<status>
    list(req, res, url) {
      const status = url.searchParams.get('status') || undefined;
      const deliveries = deliveryService.listDeliveries({ status });
      sendJson(res, 200, deliveries);
    },

    // POST /api/deliveries/:id/cancel
    cancel(req, res, id) {
      const delivery = deliveryService.cancelDelivery(id);
      sendJson(res, 200, delivery);
    },
  };
}
