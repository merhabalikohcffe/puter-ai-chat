const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 10000;
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
const MAX_BODY_BYTES = 8 * 1024 * 1024;
const IP_WINDOW_MS = 10 * 60 * 1000;
const IP_MAX_REQUESTS = 30;
const DAILY_MAX_REQUESTS = 1000;
const ipHits = new Map();
let dayKey = new Date().toISOString().slice(0, 10);
let dailyCount = 0;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.txt': 'text/plain; charset=utf-8'
};

function send(res, status, value, headers = {}) {
  const body = typeof value === 'string' ? value : JSON.stringify(value);
  res.writeHead(status, { 'Content-Type': typeof value === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(body);
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  return (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : req.socket.remoteAddress) || 'unknown';
}

function rateLimit(ip) {
  const now = Date.now();
  const hits = (ipHits.get(ip) || []).filter((time) => now - time < IP_WINDOW_MS);
  if (hits.length >= IP_MAX_REQUESTS) return false;
  hits.push(now);
  ipHits.set(ip, hits);
  // Bound memory if many distinct source addresses appear.
  if (ipHits.size > 5000) {
    for (const [key, times] of ipHits) {
      if (!times.length || now - times[times.length - 1] > IP_WINDOW_MS) ipHits.delete(key);
    }
  }
  return true;
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw Object.assign(new Error('İstek çok büyük. En fazla 8 MB gönderilebilir.'), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw Object.assign(new Error('İstek JSON biçiminde değil.'), { status: 400 }); }
}

async function handleGemini(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Bu uç nokta yalnızca POST kabul eder.' }, { Allow: 'POST' });
  const origin = req.headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.host) return send(res, 403, { error: 'Yalnızca aynı siteden gelen istekler kabul edilir.' });
    } catch { return send(res, 403, { error: 'Origin başlığı geçersiz.' }); }
  }
  const ip = clientIp(req);
  if (!rateLimit(ip)) return send(res, 429, { error: 'Çok fazla AI isteği gönderildi. 10 dakika sonra yeniden dene.' }, { 'Retry-After': '600' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return send(res, 503, { error: 'Sunucu yöneticisi Gemini anahtarını Render ortam değişkenine eklememiş.' });
  if (dayKey !== new Date().toISOString().slice(0, 10)) { dayKey = new Date().toISOString().slice(0, 10); dailyCount = 0; }
  if (dailyCount >= DAILY_MAX_REQUESTS) return send(res, 429, { error: 'Sitenin günlük AI kullanım sınırına ulaşıldı. Yarın yeniden dene.' });

  let payload;
  try { payload = await readJson(req); }
  catch (error) { return send(res, error.status || 400, { error: error.message }); }
  if (!payload || !Array.isArray(payload.contents) || payload.contents.length === 0) return send(res, 400, { error: 'Geçerli Gemini içerik mesajı bulunamadı.' });
  if (payload.contents.length > 100) return send(res, 400, { error: 'Tek istekte en fazla 100 mesaj gönderilebilir.' });
  dailyCount++;
  payload.generationConfig = { ...(payload.generationConfig || {}), maxOutputTokens: Math.min(8192, Math.max(1, Number(payload.generationConfig?.maxOutputTokens) || 8192)) };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 90000);
  try {
    const upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
    const response = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const message = response?.error?.message || `Gemini API hatası (${upstream.status}).`;
      return send(res, upstream.status === 429 ? 429 : 502, { error: message });
    }
    return send(res, 200, response);
  } catch (error) {
    const message = error.name === 'AbortError' ? 'Gemini yanıtı zaman aşımına uğradı. Tekrar dene.' : 'Gemini hizmetine ulaşılamadı.';
    return send(res, 502, { error: message });
  } finally { clearTimeout(timeout); }
}

function serveStatic(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { return send(res, 400, 'Bad Request'); }
  if (pathname === '/') pathname = '/index.html';
  const segments = pathname.split('/').filter(Boolean);
  if (segments.some((part) => part.startsWith('.') || part === 'node_modules') || ['server.js', 'package.json', 'package-lock.json', 'README.md', 'LICENSE'].includes(segments.at(-1))) return send(res, 404, 'Not Found');
  const filePath = path.resolve(ROOT, `.${pathname}`);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== path.join(ROOT, 'index.html')) return send(res, 403, 'Forbidden');
  fs.stat(filePath, (error, stat) => {
    if (error || !stat.isFile()) return send(res, 404, 'Not Found');
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': path.extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=300' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname === '/healthz') return send(res, 200, { ok: true });
  if (pathname === '/api/status' && req.method === 'GET') return send(res, 200, { configured: Boolean(process.env.GEMINI_API_KEY) });
  if (pathname === '/api/generate') return void handleGemini(req, res);
  return serveStatic(req, res);
});
server.listen(PORT, '0.0.0.0', () => console.log(`AI Studio listening on ${PORT}`));
