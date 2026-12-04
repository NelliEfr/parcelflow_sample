import { DELIVERY_STATUSES, DeliveryStatus } from '../domain/deliveryStatus.js';
import { ConflictError, NotFoundError, ValidationError } from '../errors.js';

export function createDeliveryService(deliveryRepository) {
  return {
    listDeliveries({ status } = {}) {
      if (status !== undefined && !DELIVERY_STATUSES.includes(status)) {
        throw new ValidationError(
          `Unknown status "${status}". Allowed values: ${DELIVERY_STATUSES.join(', ')}`,
        );
      }

      return deliveryRepository.findAll();
    },

    cancelDelivery(id) {
      const delivery = deliveryRepository.findById(id);
      if (!delivery) {
        throw new NotFoundError(`Delivery ${id} not found`);
      }
      if (delivery.status !== DeliveryStatus.ACTIVE) {
        throw new ConflictError(
          `Delivery ${id} cannot be cancelled because its status is "${delivery.status}"`,
        );
      }

      return deliveryRepository.updateStatus(id, DeliveryStatus.CANCELLED);
    },
  };
}
