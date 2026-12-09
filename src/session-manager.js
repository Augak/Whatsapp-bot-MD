const path = require('node:path');
const fs = require('node:fs');
const pino = require('pino');
const makeWASocket = require('@whiskeysockets/baileys').default;
const { useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const QRCode = require('qrcode');
const store = require('./store');

const active = new Map();
const logger = pino({ level: process.env.LOG_LEVEL || 'warn' });

function normalizePhone(value) {
  const phone = String(value || '').replace(/[^\d]/g, '');
  if (phone.length < 8 || phone.length > 15) throw new Error('Enter a valid international phone number with country code.');
  return phone;
}

async function startPairing(userId, rawPhone, nodeId) {
  const phone = normalizePhone(rawPhone);
  await stopSession(userId);
  const authDir = path.join(store.dataDir, 'sessions', userId);
  fs.mkdirSync(authDir, { recursive: true });

  const { state, saveCreds } = await useMultiFileAuthState(authDir);
  const entry = { sock: null, qr: null, pairingCode: null, status: 'connecting', phone, nodeId };
  active.set(userId, entry);
  store.updateSession(userId, { phone, node_id: nodeId, status: 'connecting' });

  const sock = makeWASocket({
    auth: state,
    logger,
    printQRInTerminal: false,
    browser: ['KASTINE-MD', 'Chrome', '1.0.0'],
    markOnlineOnConnect: false,
    syncFullHistory: false
  });
  entry.sock = sock;

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', async update => {
    if (update.qr) {
      entry.qr = await QRCode.toDataURL(update.qr);
      entry.status = 'awaiting_scan';
      store.updateSession(userId, { status: entry.status });
    }
    if (update.connection === 'open') {
      entry.status = 'connected';
      entry.qr = null;
      entry.pairingCode = null;
      store.updateSession(userId, { status: 'connected' });
    }
    if (update.connection === 'close') {
      const code = update.lastDisconnect?.error?.output?.statusCode;
      entry.status = code === DisconnectReason.loggedOut ? 'logged_out' : 'disconnected';
      store.updateSession(userId, { status: entry.status });
      active.delete(userId);
    }
  });

  setTimeout(async () => {
    try {
      if (active.get(userId) !== entry || state.creds.registered) return;
      entry.pairingCode = await sock.requestPairingCode(phone);
      entry.status = 'awaiting_code';
      store.updateSession(userId, { status: entry.status });
    } catch (error) {
      entry.error = 'Pairing code could not be generated. Check the number and retry.';
      entry.status = 'error';
      store.updateSession(userId, { status: 'error' });
    }
  }, 1800);

  return { status: entry.status };
}

async function stopSession(userId) {
  const entry = active.get(userId);
  if (entry?.sock) {
    try { entry.sock.end(undefined); } catch {}
  }
  active.delete(userId);
  const previous = store.getSession(userId);
  if (previous) store.updateSession(userId, { status: 'disconnected' });
  return { status: 'disconnected' };
}

function getStatus(userId) {
  const saved = store.getSession(userId);
  const entry = active.get(userId);
  return {
    phone: saved?.phone || null,
    nodeId: saved?.node_id || null,
    status: entry?.status || saved?.status || 'disconnected',
    qr: entry?.qr || null,
    pairingCode: entry?.pairingCode || null,
    error: entry?.error || null
  };
}

module.exports = { startPairing, stopSession, getStatus };
