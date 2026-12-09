require('dotenv').config();
const express = require('express');
const path = require('node:path');
const { requireUser, hashToken } = require('./auth');
const store = require('./store');
const nodes = require('./nodes');
const sessions = require('./session-manager');

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'KASTINE-MD', version: '0.1.0' }));
app.post('/api/login', (req, res) => {
  const token = String(req.body?.token || '');
  const user = store.getUserByTokenHash(hashToken(token));
  if (!user) return res.status(401).json({ error: 'Access token not recognized.' });
  res.json({ user: { id: user.id, displayName: user.display_name } });
});

app.get('/api/nodes', requireUser, (_req, res) => res.json({ nodes: nodes.listNodes() }));
app.get('/api/session', requireUser, (req, res) => res.json(sessions.getStatus(req.user.id)));
app.post('/api/session/pair', requireUser, async (req, res) => {
  try {
    const { phone, nodeId } = req.body || {};
    const node = nodes.getNode(String(nodeId || ''));
    if (!node) return res.status(400).json({ error: 'Selected server is not available.' });
    const result = await sessions.startPairing(req.user.id, phone, node.id);
    res.status(202).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message || 'Unable to start pairing.' });
  }
});
app.delete('/api/session', requireUser, async (req, res) => {
  await sessions.stopSession(req.user.id);
  res.json({ status: 'disconnected' });
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found.' }));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));

const port = Number(process.env.PORT || 3000);
app.listen(port, process.env.HOST || '0.0.0.0', () => {
  console.log(`KASTINE-MD listening on port ${port}`);
});
