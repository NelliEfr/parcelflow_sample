const tableBody = document.querySelector('#deliveries-body');
const emptyState = document.querySelector('#empty-state');
const message = document.querySelector('#message');

function showMessage(text, type = 'info') {
  message.textContent = text;
  message.className = `message message--${type}`;
  message.hidden = false;
}

function updateEmptyState() {
  emptyState.hidden = tableBody.children.length > 0;
}

function createCell(text) {
  const cell = document.createElement('td');
  cell.textContent = text;
  return cell;
}

function createRow(delivery) {
  const row = document.createElement('tr');
  row.dataset.id = delivery.id;

  const statusCell = createCell(delivery.status);
  statusCell.classList.add('status', `status--${delivery.status}`);

  const actionCell = document.createElement('td');
  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.textContent = 'Cancel';
  cancelButton.addEventListener('click', () => cancelDelivery(delivery.id, row, cancelButton));
  actionCell.append(cancelButton);

  row.append(
    createCell(delivery.id),
    createCell(delivery.recipient),
    createCell(delivery.address),
    statusCell,
    actionCell,
  );
  return row;
}

async function loadActiveDeliveries() {
  try {
    const response = await fetch('/api/deliveries?status=active');
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }
    const deliveries = await response.json();
    tableBody.replaceChildren(...deliveries.map(createRow));
    updateEmptyState();
  } catch (error) {
    showMessage(`Failed to load deliveries: ${error.message}`, 'error');
  }
}

async function cancelDelivery(id, row, button) {
  button.disabled = true;
  try {
    const response = await fetch(`/api/deliveries/${encodeURIComponent(id)}/cancel`, { method: 'POST' });
    const body = await response.json();
    if (!response.ok) {
      throw new Error(body.error || `Server responded with ${response.status}`);
    }
    // The cancelled delivery is no longer active, so remove it from the list.
    row.remove();
    updateEmptyState();
    showMessage(`Delivery ${id} has been cancelled.`, 'success');
  } catch (error) {
    button.disabled = false;
    showMessage(`Failed to cancel delivery ${id}: ${error.message}`, 'error');
  }
}

loadActiveDeliveries();
