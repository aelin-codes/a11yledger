import http from 'node:http';
import { createApp } from './src/app.js';

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '127.0.0.1';
const { handler, store } = createApp();
const server = http.createServer((req, res) => { handler(req, res).catch(err => { console.error(err); try { res.writeHead(500); res.end('Internal error'); } catch {} }); });

server.listen(port, host, () => {
  console.log(`A11yLedger running at http://${host === '0.0.0.0' ? 'localhost' : host}:${port}`);
  console.log(`Demo workspace: http://localhost:${port}/app`);
});

function shutdown() { server.close(() => { store.close(); process.exit(0); }); setTimeout(() => process.exit(0), 1500).unref(); }
process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
