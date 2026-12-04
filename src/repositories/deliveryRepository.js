// In-memory storage for deliveries. Returns copies so callers cannot mutate the store directly.
export function createDeliveryRepository(initialDeliveries = []) {
  const deliveries = new Map(initialDeliveries.map((delivery) => [delivery.id, { ...delivery }]));

  return {
    findAll() {
      return [...deliveries.values()].map((delivery) => ({ ...delivery }));
    },

    findByStatus(status) {
      return this.findAll().filter((delivery) => delivery.status === status);
    },

    findById(id) {
      const delivery = deliveries.get(id);
      return delivery ? { ...delivery } : null;
    },

    updateStatus(id, status) {
      const delivery = deliveries.get(id);
      if (!delivery) {
        return null;
      }
      delivery.status = status;
      return { ...delivery };
    },
  };
}
