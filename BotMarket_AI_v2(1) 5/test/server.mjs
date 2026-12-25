// Local dev/test server: runs the built Worker with an in-memory SQLite D1 shim and a mock AI.
import http from 'node:http';
import worker from '../worker.js';
import { makeEnv } from './helpers.mjs';
export function start(port = 0) {
  const env = makeEnv();
  env.AI.run = async (model, { messages }) => { env.AI.calls.push({ model, messages }); const last = messages.at(-1).content; return { response: /[\u0600-\u06FF]/.test(last) ? 'رد تجريبي على: ' + last : 'Mock reply to: ' + last }; };
  const server = http.createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    const url = `http://${req.headers.host}${req.url}`;
    const headers = new Headers(); for (const [k, v] of Object.entries(req.headers)) headers.set(k, Array.isArray(v) ? v.join(',') : v); headers.set('cf-connecting-ip', '127.0.0.1');
    const r = await worker.fetch(new Request(url, { method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) }), env);
    const out = {}; r.headers.forEach((v, k) => { out[k] = v; }); const sc = r.headers.get('set-cookie'); if (sc) out['set-cookie'] = sc;
    res.writeHead(r.status, out); res.end(Buffer.from(await r.arrayBuffer()));
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve({ server, env, port: server.address().port })));
}
if (process.argv[1].endsWith('server.mjs')) start(8787).then(({ port }) => console.log('http://127.0.0.1:' + port));
