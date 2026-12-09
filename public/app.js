const $ = id => document.getElementById(id);
let token = '';
let poller = null;
$('year').textContent = new Date().getFullYear();

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}
function showError(id, message) { $(id).textContent = message || ''; }
async function loadNodes() {
  const data = await api('/api/nodes');
  $('node').replaceChildren(...data.nodes.map(node => {
    const option = document.createElement('option');
    option.value = node.id;
    option.textContent = `${node.name} · ${node.region}`;
    return option;
  }));
}
async function refresh() {
  const s = await api('/api/session');
  $('status').textContent = s.status.replaceAll('_', ' ');
  $('pair-output').textContent = s.pairingCode || (s.status === 'connected' ? 'WhatsApp connected successfully.' : 'Waiting for pairing details…');
  $('qr').classList.toggle('hidden', !s.qr);
  if (s.qr) $('qr').src = s.qr;
  $('session-note').textContent = s.error || (s.status === 'connected' ? 'Your session is active on this server.' : 'Open WhatsApp → Linked devices → Link a device, then enter the pairing code or scan the QR.');
}
$('login-btn').addEventListener('click', async () => {
  showError('login-error', '');
  token = $('token').value.trim();
  try {
    await api('/api/login', { method: 'POST', body: JSON.stringify({ token }) });
    $('login-panel').classList.add('hidden');
    $('dashboard').classList.remove('hidden');
    await loadNodes();
    await refresh();
    poller = setInterval(() => refresh().catch(() => {}), 2500);
  } catch (error) { showError('login-error', error.message); token = ''; }
});
$('pair-btn').addEventListener('click', async () => {
  showError('app-error', '');
  try {
    await api('/api/session/pair', { method: 'POST', body: JSON.stringify({ phone: $('phone').value, nodeId: $('node').value }) });
    await refresh();
  } catch (error) { showError('app-error', error.message); }
});
$('disconnect-btn').addEventListener('click', async () => {
  try { await api('/api/session', { method: 'DELETE' }); await refresh(); }
  catch (error) { showError('app-error', error.message); }
});
$('logout-btn').addEventListener('click', () => {
  clearInterval(poller); token = ''; $('token').value = '';
  $('dashboard').classList.add('hidden'); $('login-panel').classList.remove('hidden');
});
