import type { IncomingMessage, ServerResponse } from 'http';

type VercelRequest = IncomingMessage & {
  method?: string;
};

type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (payload: unknown) => void;
};

export default function handler(req: VercelRequest, res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const errPayload = { status: 'error', reason: 'Method not allowed. Use GET.' };
    if (typeof res.status === 'function' && typeof res.json === 'function') {
      res.status(405).json(errPayload);
      return;
    }
    res.statusCode = 405;
    res.end(JSON.stringify(errPayload));
    return;
  }

  const payload = {
    status: 'ok',
    service: 'typing-wallah',
    runtime: 'vercel-serverless',
    timestamp: new Date().toISOString()
  };

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (method === 'HEAD') {
    res.statusCode = 200;
    res.end();
    return;
  }

  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(200).json(payload);
    return;
  }
  res.statusCode = 200;
  res.end(JSON.stringify(payload));
}
