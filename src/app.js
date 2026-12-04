import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { seedDeliveries } from './data/seedDeliveries.js';
import { createDeliveryRepository } from './repositories/deliveryRepository.js';
import { createDeliveryService } from './services/deliveryService.js';
import { createDeliveryController } from './controllers/deliveryController.js';
import { sendJson } from './http/responses.js';
import { AppError } from './errors.js';

const PUBLIC_DIR = fileURLToPath(new URL('../public/', import.meta.url));

const STATIC_FILES = {
  '/': { file: 'index.html', contentType: 'text/html; charset=utf-8' },
  '/index.html': { file: 'index.html', contentType: 'text/html; charset=utf-8' },
  '/app.js': { file: 'app.js', contentType: 'text/javascript; charset=utf-8' },
  '/styles.css': { file: 'styles.css', contentType: 'text/css; charset=utf-8' },
};

const CANCEL_ROUTE = /^\/api\/deliveries\/([^/]+)\/cancel$/;

async function serveStatic(res, { file, contentType }) {
  const content = await readFile(path.join(PUBLIC_DIR, file));
  res.writeHead(200, { 'Content-Type': contentType, 'Content-Length': content.length });
  res.end(content);
}

function handleError(res, error) {
  if (error instanceof AppError) {
    sendJson(res, error.statusCode, { error: error.message });
    return;
  }
  console.error(error);
  sendJson(res, 500, { error: 'Internal server error' });
}

// Builds a fresh server with its own in-memory data. Tests call this to get an isolated instance.
export function createApp({ deliveries = seedDeliveries } = {}) {
  const repository = createDeliveryRepository(deliveries);
  const service = createDeliveryService(repository);
  const controller = createDeliveryController(service);

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');

      if (req.method === 'GET' && url.pathname === '/api/deliveries') {
        controller.list(req, res, url);
        return;
      }

      const cancelMatch = url.pathname.match(CANCEL_ROUTE);
      if (req.method === 'POST' && cancelMatch) {
        controller.cancel(req, res, cancelMatch[1]);
        return;
      }

      const staticFile = STATIC_FILES[url.pathname];
      if (req.method === 'GET' && staticFile) {
        await serveStatic(res, staticFile);
        return;
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (error) {
      handleError(res, error);
    }
  });
}
