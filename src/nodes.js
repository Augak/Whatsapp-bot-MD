const nodeId = process.env.NODE_ID || 'local-01';
const nodeLabel = process.env.NODE_LABEL || 'Local server';

const nodes = [{
  id: nodeId,
  name: nodeLabel,
  region: 'East Africa',
  mode: 'local',
  available: true,
  note: 'This installation’s active bot node'
}];

function listNodes() {
  return nodes.map(({ id, name, region, available, note }) => ({ id, name, region, available, note }));
}
function getNode(id) {
  return nodes.find(n => n.id === id && n.available);
}
module.exports = { listNodes, getNode };
