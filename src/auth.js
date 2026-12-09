const crypto = require('node:crypto');
const store = require('./store');

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function requireUser(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token || token.length < 32) return res.status(401).json({ error: 'Valid bearer token required.' });
  const user = store.getUserByTokenHash(hashToken(token));
  if (!user) return res.status(401).json({ error: 'Invalid access token.' });
  req.user = user;
  next();
}

module.exports = { hashToken, requireUser };
