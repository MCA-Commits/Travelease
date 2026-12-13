import http from 'node:http';
import { handleApiRequest } from './app.js';
import { getDb } from './db.js';

const PORT = Number(process.env.PORT || 5000);

// Initialize SQLite database and seed initial data on startup
await getDb();

const server = http.createServer((req, res) => {
  if (req.url && req.url.startsWith('/api')) {
    handleApiRequest(req, res);
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ service: 'TravelEase API Server', status: 'running' }));
});

server.listen(PORT, () => {
  console.log(`TravelEase API listening on http://localhost:${PORT}`);
});
