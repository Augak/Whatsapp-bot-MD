require('dotenv').config();
const crypto = require('node:crypto');
const store = require('../src/store');
const { hashToken } = require('../src/auth');

const invite = process.env.INVITE_SECRET;
if (!invite || invite.length < 24) {
  console.error('Set INVITE_SECRET to a random value of at least 24 characters in .env first.');
  process.exit(1);
}
const supplied = process.argv[2];
const displayName = process.argv.slice(3).join(' ').trim() || 'KASTINE-MD user';
if (!supplied || supplied !== invite) {
  console.error('Usage: npm run user:create -- YOUR_INVITE_SECRET "Display Name"');
  process.exit(1);
}
const token = crypto.randomBytes(32).toString('base64url');
const id = crypto.randomUUID();
store.createUser({ id, displayName, tokenHash: hashToken(token) });
console.log('\nUser created. Copy this token now; it cannot be retrieved later:\n');
console.log(token);
console.log('\nKeep it private. Anyone holding it can control this WhatsApp session.\n');
