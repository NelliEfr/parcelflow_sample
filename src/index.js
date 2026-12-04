import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 3000;

const server = createApp();

server.listen(PORT, () => {
  console.log(`ParcelFlow is running at http://localhost:${PORT}`);
});
