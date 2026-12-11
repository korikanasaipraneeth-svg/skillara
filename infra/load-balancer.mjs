import http from 'node:http';
import net from 'node:net';

const LB_PORT = Number(process.env.LB_PORT) || 4000;
const BACKEND_TARGETS = (process.env.LB_BACKENDS || 'http://127.0.0.1:4001,http://127.0.0.1:4002')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean)
  .map((url) => {
    const parsed = new URL(url);
    return {
      url,
      host: parsed.hostname,
      port: Number(parsed.port) || 80,
      healthy: true,
      activeConnections: 0,
      totalRequests: 0,
      failures: 0,
      lastChecked: null,
    };
  });

const HEALTH_INTERVAL_MS = Number(process.env.LB_HEALTH_INTERVAL_MS) || 5000;
const REQUEST_TIMEOUT_MS = Number(process.env.LB_TIMEOUT_MS) || 30000;
const MAX_BODY_BYTES = Number(process.env.LB_MAX_BODY_BYTES) || 25 * 1024 * 1024;
const IDEMPOTENT_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const upstreamAgent = new http.Agent({
  keepAlive: true,
  maxSockets: 128,
  keepAliveMsecs: 15000,
});

function setSecurityHeaders(headers = {}) {
  return {
    ...headers,
    'x-content-type-options': headers['x-content-type-options'] || 'nosniff',
    'x-frame-options': headers['x-frame-options'] || 'SAMEORIGIN',
    'referrer-policy': headers['referrer-policy'] || 'strict-origin-when-cross-origin',
    'permissions-policy': headers['permissions-policy'] || 'camera=(), microphone=(), geolocation=()',
    'x-xss-protection': headers['x-xss-protection'] || '0',
  };
}

let rrIndex = 0;

function pickBackend() {
  const healthy = BACKEND_TARGETS.filter((b) => b.healthy);
  if (healthy.length === 0) return null;

  // Least-connections with round-robin tie-breaker
  healthy.sort((a, b) => a.activeConnections - b.activeConnections);
  const minConn = healthy[0].activeConnections;
  const candidates = healthy.filter((b) => b.activeConnections === minConn);
  const chosen = candidates[rrIndex % candidates.length];
  rrIndex = (rrIndex + 1) % 1_000_000;
  return chosen;
}

function checkBackendHealth(backend) {
  return new Promise((resolve) => {
    const req = http.request(
      {
        hostname: backend.host,
        port: backend.port,
        path: '/api/health',
        method: 'GET',
        timeout: 3000,
      },
      (res) => {
        res.resume();
        const ok = res.statusCode !== undefined && res.statusCode >= 200 && res.statusCode < 500;
        backend.healthy = ok;
        if (ok) backend.failures = 0;
        backend.lastChecked = new Date().toISOString();
        resolve(ok);
      }
    );

    req.on('error', () => {
      backend.failures += 1;
      backend.healthy = false;
      backend.lastChecked = new Date().toISOString();
      resolve(false);
    });

    req.on('timeout', () => {
      req.destroy();
      backend.failures += 1;
      backend.healthy = false;
      backend.lastChecked = new Date().toISOString();
      resolve(false);
    });

    req.end();
  });
}

async function runHealthChecks() {
  await Promise.all(BACKEND_TARGETS.map(checkBackendHealth));
}

const server = http.createServer((clientReq, clientRes) => {
  if (clientReq.url === '/lb/status') {
    clientRes.writeHead(200, { 'Content-Type': 'application/json' });
    clientRes.end(
      JSON.stringify({
        ok: BACKEND_TARGETS.some((b) => b.healthy),
        port: LB_PORT,
        algorithm: 'least_conn+round_robin',
        backends: BACKEND_TARGETS.map(({ url, healthy, activeConnections, totalRequests, failures, lastChecked }) => ({
          url,
          healthy,
          activeConnections,
          totalRequests,
          failures,
          lastChecked,
        })),
      })
    );
    return;
  }

  const backend = pickBackend();
  if (!backend) {
    clientRes.writeHead(503, { 'Content-Type': 'application/json' });
    clientRes.end(JSON.stringify({ error: 'Service Unavailable: No healthy backend instances' }));
    return;
  }

  const contentLength = Number(clientReq.headers['content-length'] || 0);
  if (contentLength > MAX_BODY_BYTES) {
    clientRes.writeHead(413, setSecurityHeaders({ 'Content-Type': 'application/json' }));
    clientRes.end(JSON.stringify({ error: 'Payload Too Large' }));
    return;
  }

  const clientIp = clientReq.socket.remoteAddress || '';
  const forwardedFor = clientIp;

  const headers = {
    ...clientReq.headers,
    'x-forwarded-for': forwardedFor,
    'x-real-ip': clientIp,
    'x-forwarded-proto': 'http',
  };

  function forwardToBackend(backend, allowRetry) {
    backend.activeConnections += 1;
    backend.totalRequests += 1;

    const proxyReq = http.request(
      {
        hostname: backend.host,
        port: backend.port,
        path: clientReq.url,
        method: clientReq.method,
        headers,
        agent: upstreamAgent,
        timeout: REQUEST_TIMEOUT_MS,
      },
      (proxyRes) => {
        const resHeaders = setSecurityHeaders({
          ...proxyRes.headers,
          'x-lb-upstream': `${backend.host}:${backend.port}`,
        });
        clientRes.writeHead(proxyRes.statusCode || 502, resHeaders);
        proxyRes.pipe(clientRes);
        proxyRes.on('end', () => {
          backend.activeConnections = Math.max(0, backend.activeConnections - 1);
        });
      }
    );

    proxyReq.on('error', () => {
      backend.activeConnections = Math.max(0, backend.activeConnections - 1);
      backend.failures += 1;
      if (backend.failures >= 2) backend.healthy = false;

      if (allowRetry && IDEMPOTENT_METHODS.has(clientReq.method || 'GET')) {
        const fallback = pickBackend();
        if (fallback && fallback !== backend) {
          forwardToBackend(fallback, false);
          return;
        }
      }

      if (!clientRes.headersSent) {
        clientRes.writeHead(502, setSecurityHeaders({ 'Content-Type': 'application/json' }));
        clientRes.end(JSON.stringify({ error: 'Bad Gateway' }));
      }
    });

    proxyReq.on('timeout', () => {
      proxyReq.destroy();
    });

    if (allowRetry || !IDEMPOTENT_METHODS.has(clientReq.method || 'GET')) {
      clientReq.pipe(proxyReq);
    } else {
      proxyReq.end();
    }
  }

  forwardToBackend(backend, true);
});

// Preserve WebSocket upgrades
server.on('upgrade', (req, socket, head) => {
  const backend = pickBackend();
  if (!backend) {
    socket.destroy();
    return;
  }

  const upstream = net.connect(backend.port, backend.host, () => {
    const reqHeaders = Object.entries(req.headers)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\r\n');
    upstream.write(`${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${reqHeaders}\r\n\r\n`);
    if (head.length > 0) upstream.write(head);
    socket.pipe(upstream);
    upstream.pipe(socket);
  });

  upstream.on('error', () => socket.destroy());
  socket.on('error', () => upstream.destroy());
});

runHealthChecks().then(() => {
  const timer = setInterval(runHealthChecks, HEALTH_INTERVAL_MS);
  timer.unref();

  server.listen(LB_PORT, () => {
    console.log(`Skillora Load Balancer listening on http://localhost:${LB_PORT}`);
    console.log(`Upstream targets: ${BACKEND_TARGETS.map((b) => b.url).join(', ')}`);
  });
});

function shutdown() {
  console.log('Shutting down load balancer...');
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
