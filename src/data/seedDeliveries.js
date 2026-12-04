import { DeliveryStatus } from '../domain/deliveryStatus.js';

// Initial in-memory data. The server resets to this state on every restart.
export const seedDeliveries = Object.freeze([
  { id: 'PF-1001', recipient: 'Anna Smirnova', address: 'Moscow, Tverskaya St. 12', status: DeliveryStatus.ACTIVE },
  { id: 'PF-1002', recipient: 'Ivan Petrov', address: 'Saint Petersburg, Nevsky Ave. 45', status: DeliveryStatus.ACTIVE },
  { id: 'PF-1003', recipient: 'Olga Kuznetsova', address: 'Kazan, Bauman St. 7', status: DeliveryStatus.DELIVERED },
  { id: 'PF-1004', recipient: 'Dmitry Volkov', address: 'Novosibirsk, Lenin St. 3', status: DeliveryStatus.ACTIVE },
  { id: 'PF-1005', recipient: 'Elena Sokolova', address: 'Yekaterinburg, Malysheva St. 21', status: DeliveryStatus.CANCELLED },
  { id: 'PF-1006', recipient: 'Sergey Morozov', address: 'Sochi, Kurortny Ave. 50', status: DeliveryStatus.DELIVERED },
]);
